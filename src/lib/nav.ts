import {
  LayoutDashboard,
  NotebookPen,
  ChartNoAxesCombined,
  Sparkles,
  Wallet,
  Users,
  Trophy,
  Newspaper,
  Mail,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Trading",
    items: [
      { label: "Journal", href: "/journal", icon: NotebookPen },
      { label: "Analytics", href: "/analytics", icon: ChartNoAxesCombined },
      { label: "AI Intelligence", href: "/ai", icon: Sparkles, badge: "4" },
      { label: "Accounts", href: "/accounts", icon: Wallet },
    ],
  },
  {
    title: "Social",
    items: [
      { label: "Feed", href: "/feed", icon: Newspaper },
      { label: "Communities", href: "/community", icon: Users },
      { label: "Leaderboards", href: "/leaderboards", icon: Trophy },
      { label: "Inbox", href: "/inbox", icon: Mail, badge: "3" },
    ],
  },
];

export const bottomNav: NavItem[] = [{ label: "Settings", href: "/settings", icon: Settings }];
