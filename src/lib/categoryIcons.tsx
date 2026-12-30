import {
  Car,
  Clapperboard,
  FileText,
  Fuel,
  Heart,
  Home,
  type LucideIcon,
  Megaphone,
  Newspaper,
  Scale,
  Shield,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "fuel-assistance": Fuel,
  veterans: Shield,
  "emergency-transport": Car,
  "investigative-journalism": Newspaper,
  "constitutional-rights": Scale,
  activism: Megaphone,
  "public-records": FileText,
  "content-creators": Clapperboard,
  "disaster-relief": Home,
  "family-emergency": Heart,
};

export function CategoryIcon({
  categoryId,
  className,
}: {
  categoryId?: string;
  className?: string;
}) {
  const Icon = (categoryId && CATEGORY_ICONS[categoryId]) || Fuel;
  return <Icon className={className} aria-hidden="true" />;
}
