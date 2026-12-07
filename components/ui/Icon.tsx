import {
  Activity, ArrowDownRight, ArrowLeftRight, ArrowRight, Bell, Briefcase, Calendar, CalendarDays,
  Check, CircleCheck, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, ExternalLink, CreditCard, Download, Eye, FileText, Globe,
  GraduationCap, Heart, House, Info, Landmark, LifeBuoy, Lock, LogOut, MessageSquareMore, Minus, Moon,
  Phone, Plane, Plus, Search, Send, Shield, ShieldCheck, SlidersHorizontal, SquareCheck,
  Sun, TrendingDown, TrendingUp, TriangleAlert, Users, X, type LucideProps,
} from "lucide-react";

/** Figma "Icons · 24 grid · 1.75 stroke" set, mapped to lucide-react equivalents. */
export const icons = {
  dashboard: House,
  plan: CalendarDays,
  scenarios: Activity,
  actions: SquareCheck,
  recovery: LifeBuoy,
  credit: CreditCard,
  assistant: MessageSquareMore,
  settings: SlidersHorizontal,
  shield: Shield,
  "shield-check": ShieldCheck,
  alert: TriangleAlert,
  "arrow-right": ArrowRight,
  "arrow-down-right": ArrowDownRight,
  exchange: ArrowLeftRight,
  lock: Lock,
  family: Users,
  bell: Bell,
  check: Check,
  "check-circle": CircleCheck,
  x: X,
  search: Search,
  send: Send,
  document: FileText,
  graduation: GraduationCap,
  briefcase: Briefcase,
  info: Info,
  "chevron-down": ChevronDown,
  "chevron-up": ChevronUp,
  external: ExternalLink,
  "chevron-right": ChevronRight,
  "chevron-left": ChevronLeft,
  download: Download,
  clock: Clock,
  phone: Phone,
  plus: Plus,
  minus: Minus,
  calendar: Calendar,
  heart: Heart,
  bank: Landmark,
  eye: Eye,
  "trend-down": TrendingDown,
  "trend-up": TrendingUp,
  globe: Globe,
  logout: LogOut,
  moon: Moon,
  sun: Sun,
  plane: Plane,
} as const;

export type IconName = keyof typeof icons;

type IconProps = Omit<LucideProps, "ref"> & { name: IconName; size?: number; label?: string };

export default function Icon({ name, size = 20, label, strokeWidth = 1.75, ...rest }: IconProps) {
  const Cmp = icons[name];
  return (
    <Cmp
      size={size}
      strokeWidth={strokeWidth}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable={false}
      {...rest}
    />
  );
}
