import {
  Briefcase,
  Car,
  CreditCard,
  HeartPulse,
  Home,
  Laptop,
  Plane,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Home,
  Utensils,
  Laptop,
  Car,
  ShoppingBag,
  Zap,
  HeartPulse,
  Plane,
  Briefcase,
  Sparkles,
  TrendingUp,
  CreditCard,
};

export function CategoryIcon({ name, size = 18, color = 'currentColor', strokeWidth = 2 }) {
  const IconComponent = ICON_MAP[name] || CreditCard;
  return <IconComponent size={size} color={color} strokeWidth={strokeWidth} aria-hidden="true" />;
}
