import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  Camera,
  Car,
  CreditCard,
  Dumbbell,
  Gem,
  Globe,
  GraduationCap,
  Home,
  Layers,
  LayoutGrid,
  MessageCircle,
  Rocket,
  Settings,
  ShoppingCart,
  Smartphone,
  Stethoscope,
  Store,
  Target,
  Ticket,
  Utensils,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  'shopping-cart': ShoppingCart,
  store: Store,
  ticket: Ticket,
  building: Building2,
  briefcase: Briefcase,
  settings: Settings,
  calendar: CalendarClock,
  rocket: Rocket,
  target: Target,
  globe: Globe,
  utensils: Utensils,
  smartphone: Smartphone,
  'credit-card': CreditCard,
  'bar-chart': BarChart3,
  layers: Layers,
  stethoscope: Stethoscope,
  car: Car,
  home: Home,
  'graduation-cap': GraduationCap,
  camera: Camera,
  dumbbell: Dumbbell,
  gem: Gem,
  'message-circle': MessageCircle,
  layout: LayoutGrid,
};

interface DynamicIconProps {
  name: string;
  className?: string;
  strokeWidth?: number;
}

export function DynamicIcon({ name, className = 'w-5 h-5', strokeWidth = 1.85 }: DynamicIconProps) {
  const Icon = ICON_MAP[name] ?? Globe;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

export function ApexGoldLogo({ color, className = 'w-9 h-9' }: { color: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 3.5L34.2 11.7V28.3L20 36.5L5.8 28.3V11.7L20 3.5Z"
        stroke={color}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 25.5L20 13.5L25.8 25.5M16.2 22H23.8"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 3.5V9.5M34.2 11.7L29 14.7M5.8 11.7L11 14.7M20 36.5V30.5"
        stroke={color}
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.51 2 2.02 6.49 2.02 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.12-1.34a9.97 9.97 0 0 0 4.92 1.29h.01c5.52 0 10.02-4.49 10.02-10.02C22.07 6.49 17.57 2 12.04 2Zm0 18.26h-.01a8.25 8.25 0 0 1-4.21-1.15l-.3-.18-3.04.8.81-2.96-.2-.31a8.26 8.26 0 0 1-1.26-4.44c0-4.57 3.72-8.29 8.29-8.29 2.21 0 4.29.86 5.86 2.43a8.24 8.24 0 0 1 2.42 5.86c0 4.57-3.72 8.24-8.36 8.24Zm4.54-6.18c-.25-.12-1.48-.73-1.71-.81-.23-.08-.4-.12-.57.12-.17.25-.65.81-.8.98-.15.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.57-1.37-.78-1.88-.2-.49-.41-.42-.57-.43h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.08s.89 2.41 1.02 2.58c.12.17 1.76 2.68 4.25 3.76.59.26 1.06.41 1.42.52.6.19 1.14.16 1.57.1.48-.07 1.48-.6 1.69-1.19.21-.58.21-1.08.15-1.19-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}
