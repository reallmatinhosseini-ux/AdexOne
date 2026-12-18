/**
 * MT5 report parser.
 *
 * Accepts the two formats real MT5 users export:
 *  1) HTML statement — "Save As Report" or "Statement" from MT5 Terminal
 *     → History tab. The deals table has headers such as:
 *     Time | Deal | Symbol | Type | Direction | Volume | Price | Order |
 *     Commission | Fee | Swap | Profit | Balance
 *  2) CSV export — right-click on history → Export to CSV. Headers vary by
 *     locale but follow the same column semantics.
 *
 * Strategy: normalize everything to a stream of {closed-trade} records with:
 *   openedAt, closedAt, symbol, direction, entry, exit, size, pnl, fees
 *
 * We pair opening and closing deals of the same position by (positionId, symbol).
 */

export type ParsedTrade = {
  externalId: string;        // stable ticket / deal / position id for dedupe
  symbol: string;
  direction: "LONG" | "SHORT";
  openedAt: Date;
  closedAt: Date;
  entry: number;
  exit: number;
  size: number;
  pnl: number;
  fees: number;             // commission + swap + fee
  comment?: string | null;
};

export type ImportReport = {
  rowsScanned: number;
  trades: ParsedTrade[];
  warnings: string[];
};

/* ---------- helpers ---------- */

function parseNumber(s: unknown): number {
  if (s === null || s === undefined) return 0;
  const str = String(s).replace(/\s| /g, "").replace(/,/g, ".");
  const n = parseFloat(str);
  return Number.isFinite(n) ? n : 0;
}

/**
 * MT5 dates look like "2025.01.14 09:30:12" or "2025-01-14 09:30".
 * Node's Date() is unreliable on the dot format, so parse manually as UTC.
 */
function parseMT5Date(s: unknown): Date | null {
  if (!s) return null;
  const str = String(s).trim();
  const m = str.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] ?? "0")));
  return isNaN(d.getTime()) ? null : d;
}

function direction(type: string): "LONG" | "SHORT" | null {
  const t = type.toLowerCase();
  if (/^buy|long/.test(t)) return "LONG";
  if (/^sell|short/.test(t)) return "SHORT";
  return null;
}

/** Strip HTML tags and decode a few common entities. */
function stripTags(s: string) {
  return s
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/* ---------- HTML statement parser ----------
   MT5 exports an HTML with several tables. The useful ones are "Positions"
   (already-netted closed trades with open+close columns) and "Deals" (per-leg).
   The Positions table, when present, is the cleanest source. */

type Row = string[];

function parseHtmlTables(html: string): Row[][] {
  const tables: Row[][] = [];
  const tableRe = /<table[\s\S]*?<\/table>/gi;
  for (const t of html.match(tableRe) ?? []) {
    const rows: Row[] = [];
    const rowRe = /<tr[\s\S]*?<\/tr>/gi;
    for (const tr of t.match(rowRe) ?? []) {
      const cells: Row = [];
      const cellRe = /<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi;
      let m: RegExpExecArray | null;
      while ((m = cellRe.exec(tr)) !== null) cells.push(stripTags(m[1]));
      if (cells.length) rows.push(cells);
    }
    if (rows.length) tables.push(rows);
  }
  return tables;
}

/** Find a row whose cells contain the given header keywords (lower-case). */
function findHeaderIndex(rows: Row[], keywords: string[]): number {
  for (let i = 0; i < rows.length; i++) {
    const joined = rows[i].join("|").toLowerCase();
    if (keywords.every((k) => joined.includes(k))) return i;
  }
  return -1;
}

function parseHtmlPositions(tables: Row[][]): ParsedTrade[] {
  const trades: ParsedTrade[] = [];
  for (const rows of tables) {
    // Need headers like: time | position | symbol | type | volume | price | s/l | t/p | time | price | profit
    const h = findHeaderIndex(rows, ["position", "symbol", "type", "volume", "price", "profit"]);
    if (h === -1) continue;
    const header = rows[h].map((c) => c.toLowerCase());
    const idx = (keys: string[]) => header.findIndex((c) => keys.some((k) => c.includes(k)));

    const colOpenTime  = 0; // first column is always Open Time in MT5 Positions block
    const colPosition  = idx(["position"]);
    const colSymbol    = idx(["symbol"]);
    const colType      = idx(["type"]);
    const colVolume    = idx(["volume"]);
    const colOpenPrice = header.findIndex((c, i) => (c.includes("price") || /^price/.test(c)) && i < header.length - 3);
    // The last 4-ish columns in the Positions block: Close Time | Close Price | Commission/Swap | Profit
    const colProfit    = header.length - 1;
    const colCloseTime = header.findIndex((c, i) => i > colOpenPrice && (c === "time" || c.includes("close")));
    const colClosePrice = header.findIndex((c, i) => i > colCloseTime && c.includes("price"));
    const colCommission = idx(["commission"]);
    const colSwap = idx(["swap"]);
    const colFee = idx(["fee"]);

    for (let r = h + 1; r < rows.length; r++) {
      const c = rows[r];
      if (c.length < 6) continue;
      const openedAt = parseMT5Date(c[colOpenTime]);
      const closedAt = parseMT5Date(c[colCloseTime] ?? "");
      const dir = direction(c[colType] ?? "");
      const symbol = c[colSymbol]?.trim();
      const size = parseNumber(c[colVolume]);
      const entry = parseNumber(c[colOpenPrice]);
      const exit = parseNumber(c[colClosePrice]);
      const pnl = parseNumber(c[colProfit]);
      const fees = parseNumber(c[colCommission]) + parseNumber(c[colSwap]) + parseNumber(c[colFee]);
      const positionId = (c[colPosition] ?? "").replace(/\D/g, "") || `${symbol}-${c[colOpenTime]}`;

      if (!openedAt || !closedAt || !dir || !symbol || !size) continue;
      trades.push({
        externalId: `pos-${positionId}`,
        symbol, direction: dir, openedAt, closedAt, entry, exit, size, pnl, fees,
      });
    }
    if (trades.length) return trades;
  }
  return trades;
}

/* ---------- CSV parser ---------- */

function parseCsv(content: string): Row[] {
  const rows: Row[] = [];
  const text = content.replace(/\r/g, "");
  const sep = text.split("\n")[0].includes("\t") ? "\t" : text.split("\n")[0].includes(";") ? ";" : ",";

  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    // simple CSV: no quoted separators expected from MT5 exports
    rows.push(line.split(sep).map((c) => c.trim()));
  }
  return rows;
}

function parseCsvPositions(rows: Row[]): ParsedTrade[] {
  const h = findHeaderIndex(rows, ["symbol", "type", "volume", "profit"]);
  if (h === -1) return [];
  const header = rows[h].map((c) => c.toLowerCase());
  const col = (keys: string[]) => header.findIndex((c) => keys.some((k) => c.includes(k)));
  const times = header
    .map((c, i) => (c.includes("time") ? i : -1))
    .filter((i) => i >= 0);
  const prices = header
    .map((c, i) => (c.includes("price") ? i : -1))
    .filter((i) => i >= 0);

  const colOpenTime  = times[0];
  const colCloseTime = times[1] ?? -1;
  const colOpenPrice = prices[0];
  const colClosePrice = prices[1] ?? -1;
  const colSymbol  = col(["symbol"]);
  const colType    = col(["type"]);
  const colVolume  = col(["volume"]);
  const colProfit  = col(["profit"]);
  const colPos     = col(["position", "ticket", "deal"]);
  const colComm    = col(["commission"]);
  const colSwap    = col(["swap"]);
  const colFee     = col(["fee"]);

  const out: ParsedTrade[] = [];
  for (let r = h + 1; r < rows.length; r++) {
    const c = rows[r];
    if (c.length < 6) continue;
    const openedAt = parseMT5Date(c[colOpenTime]);
    const closedAt = colCloseTime >= 0 ? parseMT5Date(c[colCloseTime]) : openedAt;
    const dir = direction(c[colType] ?? "");
    const symbol = c[colSymbol]?.trim();
    const size = parseNumber(c[colVolume]);
    const entry = parseNumber(c[colOpenPrice]);
    const exit = colClosePrice >= 0 ? parseNumber(c[colClosePrice]) : entry;
    const pnl = parseNumber(c[colProfit]);
    const fees = parseNumber(c[colComm]) + parseNumber(c[colSwap]) + parseNumber(c[colFee]);
    const id = (c[colPos] ?? "").replace(/\D/g, "") || `${symbol}-${c[colOpenTime]}`;

    if (!openedAt || !closedAt || !dir || !symbol || !size) continue;
    out.push({
      externalId: `csv-${id}`,
      symbol, direction: dir, openedAt, closedAt, entry, exit, size, pnl, fees,
    });
  }
  return out;
}

/* ---------- public entry ---------- */

export function parseMT5Report(filename: string, content: string): ImportReport {
  const warnings: string[] = [];
  const isHtml = /\.html?$/i.test(filename) || /^\s*<!doctype|<html/i.test(content);
  let trades: ParsedTrade[] = [];
  let rowsScanned = 0;

  if (isHtml) {
    const tables = parseHtmlTables(content);
    rowsScanned = tables.reduce((s, t) => s + t.length, 0);
    trades = parseHtmlPositions(tables);
    if (!trades.length) warnings.push("No Positions table recognized in the HTML statement. Try exporting MT5 → Account History → Save As Report → HTML.");
  } else {
    const rows = parseCsv(content);
    rowsScanned = rows.length;
    trades = parseCsvPositions(rows);
    if (!trades.length) warnings.push("No position rows recognized in the CSV. Make sure you exported from MT5 History with English headers.");
  }

  return { rowsScanned, trades, warnings };
}
