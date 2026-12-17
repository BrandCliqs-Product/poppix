import type { ComponentType } from "react";
import {
  ArrowRight,
  Building2,
  Camera,
  Check,
  Heart,
  Image,
  Laptop,
  LayoutGrid,
  Lightbulb,
  Link2,
  Megaphone,
  MessageSquare,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  Share2,
  Smartphone,
  Sparkles,
  Star,
  Target,
  Users,
  X,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/data/types";

const ICON_MAP: Record<IconName, ComponentType<LucideProps>> = {
  megaphone: Megaphone,
  camera: Camera,
  star: Star,
  play: Play,
  share: Share2,
  building: Building2,
  laptop: Laptop,
  search: Search,
  target: Target,
  users: Users,
  chat: MessageSquare,
  image: Image,
  bulb: Lightbulb,
  link: Link2,
  heart: Heart,
  check: Check,
  arrow: ArrowRight,
  phone: Smartphone,
  grid: LayoutGrid,
  send: Send,
  plus: Plus,
  pause: Pause,
  close: X,
  sparkle: Sparkles,
};

interface IconProps extends Omit<LucideProps, "name"> {
  name: IconName;
}

export function Icon({
  name,
  className = "icon",
  strokeWidth = 1.8,
  ...rest
}: IconProps) {
  const LucideIcon = ICON_MAP[name];
  return (
    <LucideIcon
      className={className}
      strokeWidth={strokeWidth}
      aria-hidden="true"
      focusable="false"
      {...rest}
    />
  );
}
