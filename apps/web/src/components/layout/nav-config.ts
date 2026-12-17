import {
  Bot,
  BriefcaseBusiness,
  Building2,
  Code2,
  FileCheck2,
  Home,
  LayoutDashboard,
  Swords,
  Trophy,
  UserCircle2,
  Wallet,
} from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/companies', label: 'Companies', icon: Building2 },
  { href: '/practice', label: 'Practice', icon: FileCheck2 },
  { href: '/mock-tests', label: 'Mock Tests', icon: FileCheck2 },
  { href: '/coding', label: 'Coding Arena', icon: Code2 },
  { href: '/jobs', label: 'Jobs', icon: BriefcaseBusiness },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
] as const;

export const MOBILE_BOTTOM_NAV_ITEMS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/companies', label: 'Companies', icon: Building2 },
  { href: '/practice', label: 'Practice', icon: FileCheck2 },
  { href: '/coding', label: 'Arena', icon: Code2 },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
] as const;

export const DASHBOARD_SIDEBAR_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/companies', label: 'Companies', icon: Building2 },
  { href: '/practice', label: 'Practice', icon: FileCheck2 },
  { href: '/mock-tests', label: 'Mock Tests', icon: FileCheck2 },
  { href: '/coding', label: 'Coding Arena', icon: Code2 },
  { href: '/jobs', label: 'Jobs', icon: BriefcaseBusiness },
  { href: '/contests', label: 'Contests', icon: Swords },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/wallet', label: 'Reward Wallet', icon: Wallet },
  { href: '/ai-interview', label: 'AI Interview', icon: Bot },
  { href: '/profile', label: 'My Profile', icon: UserCircle2 },
] as const;
