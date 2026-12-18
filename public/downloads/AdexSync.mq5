//+------------------------------------------------------------------+
//|                                                    AdexSync.mq5  |
//|            Adex ONE — MT5 → goadex.com trade sync Expert Advisor |
//|                                                                  |
//|  Install:                                                        |
//|    1. Copy this file into your MT5 terminal's MQL5/Experts/      |
//|       folder (MT5 → File → Open Data Folder).                    |
//|    2. In MetaEditor: open, Compile (F7).                         |
//|    3. In MT5: drag AdexSync onto any chart.                      |
//|    4. In the dialog, under Inputs, paste your Adex Sync Token    |
//|       from goadex.com/accounts/mt5. OK.                          |
//|    5. In MT5 → Tools → Options → Expert Advisors, enable         |
//|       "Allow WebRequest for listed URL" and add:                 |
//|         https://www.goadex.com                                   |
//|       (use www — the bare domain redirects and MT5 won't follow) |
//|                                                                  |
//|  The EA then pushes your trading history (closed deals) to Adex. |
//|  It runs on timer, read-only. It never places or cancels orders. |
//+------------------------------------------------------------------+
#property strict
#property copyright "Adex ONE"
#property version   "1.00"

input string   SyncToken       = "";                        // Paste from www.goadex.com/accounts/mt5
input string   SyncEndpoint    = "https://www.goadex.com/api/mt5/sync";
input int      PollSeconds     = 60;                        // How often to send updates
input int      HistoryDays     = 365;                       // History window to sync on start

datetime g_lastSync = 0;

int OnInit()
  {
   if(StringLen(SyncToken) < 16)
     {
      Print("AdexSync: Missing SyncToken. Paste your token from goadex.com/accounts/mt5 in the EA inputs.");
      return(INIT_FAILED);
     }
   EventSetTimer(PollSeconds);
   SyncNow();
   return(INIT_SUCCEEDED);
  }

void OnDeinit(const int reason) { EventKillTimer(); }
void OnTimer() { SyncNow(); }

string EscapeJson(string s)
  {
   StringReplace(s, "\\", "\\\\");
   StringReplace(s, "\"", "\\\"");
   StringReplace(s, "\n", " ");
   StringReplace(s, "\r", " ");
   return s;
  }

string IsoUtc(datetime t)
  {
   MqlDateTime m; TimeToStruct(t, m);
   return StringFormat("%04d-%02d-%02dT%02d:%02d:%02dZ",
     m.year, m.mon, m.day, m.hour, m.min, m.sec);
  }

void SyncNow()
  {
   datetime from = (datetime)(TimeCurrent() - (datetime)HistoryDays * 86400);
   if(g_lastSync > 0) from = g_lastSync - 3600; // 1h overlap in case a deal just closed
   if(!HistorySelect(from, TimeCurrent())) { Print("AdexSync: HistorySelect failed"); return; }
   int total = HistoryDealsTotal();
   if(total <= 0) return;

   // Build deals[] JSON array — one entry per OUT deal (position close leg),
   // paired with its IN leg so we have an entry price.
   string deals = "";
   int sent = 0;
   for(int i = 0; i < total; i++)
     {
      ulong ticket = HistoryDealGetTicket(i);
      if(ticket == 0) continue;
      long entry = HistoryDealGetInteger(ticket, DEAL_ENTRY);
      if(entry != DEAL_ENTRY_OUT && entry != DEAL_ENTRY_INOUT) continue;

      ulong positionId = HistoryDealGetInteger(ticket, DEAL_POSITION_ID);
      if(positionId == 0) continue;

      // Find the IN leg of this position to get the entry price.
      double openPrice = 0; datetime openTime = 0; long openType = -1; double openVolume = 0;
      for(int j = 0; j < total; j++)
        {
         ulong t2 = HistoryDealGetTicket(j);
         if((ulong)HistoryDealGetInteger(t2, DEAL_POSITION_ID) != positionId) continue;
         if(HistoryDealGetInteger(t2, DEAL_ENTRY) == DEAL_ENTRY_IN)
           {
            openPrice  = HistoryDealGetDouble(t2, DEAL_PRICE);
            openTime   = (datetime)HistoryDealGetInteger(t2, DEAL_TIME);
            openType   = HistoryDealGetInteger(t2, DEAL_TYPE);
            openVolume = HistoryDealGetDouble(t2, DEAL_VOLUME);
            break;
           }
        }
      if(openTime == 0) continue;

      string symbol = HistoryDealGetString(ticket, DEAL_SYMBOL);
      string dir    = (openType == DEAL_TYPE_BUY) ? "LONG" : "SHORT";
      double exit   = HistoryDealGetDouble(ticket, DEAL_PRICE);
      datetime close= (datetime)HistoryDealGetInteger(ticket, DEAL_TIME);
      double pnl    = HistoryDealGetDouble(ticket, DEAL_PROFIT);
      double comm   = HistoryDealGetDouble(ticket, DEAL_COMMISSION);
      double swap   = HistoryDealGetDouble(ticket, DEAL_SWAP);
      double fee    = HistoryDealGetDouble(ticket, DEAL_FEE);

      if(StringLen(deals) > 0) deals += ",";
      deals += StringFormat(
        "{\"externalId\":\"%I64u\",\"symbol\":\"%s\",\"direction\":\"%s\",\"openedAt\":\"%s\",\"closedAt\":\"%s\",\"entry\":%.5f,\"exit\":%.5f,\"size\":%.2f,\"pnl\":%.2f,\"commission\":%.2f,\"swap\":%.2f,\"fee\":%.2f}",
        positionId, EscapeJson(symbol), dir, IsoUtc(openTime), IsoUtc(close),
        openPrice, exit, openVolume, pnl, comm, swap, fee);
      sent++;
     }
   if(sent == 0) return;

   long login       = AccountInfoInteger(ACCOUNT_LOGIN);
   string server    = AccountInfoString(ACCOUNT_SERVER);
   string broker    = AccountInfoString(ACCOUNT_COMPANY);
   double balance   = AccountInfoDouble(ACCOUNT_BALANCE);
   double equity    = AccountInfoDouble(ACCOUNT_EQUITY);
   string currency  = AccountInfoString(ACCOUNT_CURRENCY);
   long leverage    = AccountInfoInteger(ACCOUNT_LEVERAGE);

   string body = StringFormat(
     "{\"broker\":\"%s\",\"server\":\"%s\",\"login\":\"%I64u\",\"balance\":%.2f,\"equity\":%.2f,\"currency\":\"%s\",\"leverage\":\"1:%I64u\",\"deals\":[%s]}",
     EscapeJson(broker), EscapeJson(server), login, balance, equity, currency, leverage, deals);

   char req[], resp[]; string headers = StringFormat("Content-Type: application/json\r\nX-Adex-Token: %s\r\n", SyncToken);
   string respHeaders;
   StringToCharArray(body, req, 0, StringLen(body));

   ResetLastError();
   int code = WebRequest("POST", SyncEndpoint, headers, 10000, req, resp, respHeaders);
   if(code == 200)
     {
      g_lastSync = TimeCurrent();
      Print("AdexSync: synced ", sent, " deal(s).");
     }
   else
     {
      Print("AdexSync: HTTP ", code, " err=", GetLastError(), " resp=", CharArrayToString(resp));
     }
  }
//+------------------------------------------------------------------+
