import {
  LayoutDashboard,
  NotebookPen,
  ChartNoAxesCombined,
  Sparkles,
  Wallet,
  UserRound,
  Settings,
  Compass,
  FlaskConical,
  Trophy,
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
      { label: "Backtesting", href: "/backtesting", icon: FlaskConical, badge: "NEW" },
      { label: "AI Intelligence", href: "/ai", icon: Sparkles },
      { label: "Accounts", href: "/accounts", icon: Wallet },
    ],
  },
  {
    title: "Social",
    items: [
      { label: "Discover", href: "/discover", icon: Compass },
      { label: "Leaderboards", href: "/leaderboards", icon: Trophy },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "My Profile", href: "/profile", icon: UserRound },
    ],
  },
];

export const bottomNav: NavItem[] = [{ label: "Settings", href: "/settings", icon: Settings }];
