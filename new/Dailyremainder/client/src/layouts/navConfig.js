import {
  LayoutDashboard,
  BookOpen,
  Briefcase,
  Dumbbell,
  Wallet,
  LineChart,
  ClipboardList,
  CalendarDays,
  BarChart3,
  Target,
} from 'lucide-react';

export const navSections = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/learning', label: 'Learning', icon: BookOpen },
  { to: '/office', label: 'Office', icon: Briefcase },
  { to: '/habits', label: 'Habits', icon: Dumbbell },
  { to: '/expenses', label: 'Expenses', icon: Wallet },
  { to: '/investments', label: 'Investments', icon: LineChart },
  { to: '/reviews', label: 'Reviews', icon: ClipboardList },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];
