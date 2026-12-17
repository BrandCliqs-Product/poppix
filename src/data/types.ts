export type IconName =
  | "megaphone"
  | "camera"
  | "star"
  | "play"
  | "share"
  | "building"
  | "laptop"
  | "search"
  | "target"
  | "users"
  | "chat"
  | "image"
  | "bulb"
  | "link"
  | "heart"
  | "check"
  | "arrow"
  | "phone"
  | "grid"
  | "send"
  | "plus"
  | "pause"
  | "close"
  | "sparkle";

export type SpaceId =
  | "pop-space"
  | "content-lab"
  | "pop-insights"
  | "smm-connect"
  | "pop-care";

export interface NavItem {
  id: string;
  label: string;
}

export interface RoleItem {
  id: string;
  icon: IconName;
  name: string;
  line: string;
}

export interface SpaceItem {
  id: SpaceId;
  icon: IconName;
  name: string;
  tag: string;
  text: string;
  points: string[];
}

export interface WhyItem {
  title: string;
  text: string;
}

export interface CrewMember {
  id: number;
  name: string;
  role: string;
}

export interface FooterLink {
  label: string;
  href?: string;
  space?: SpaceId;
  placeholder?: string;
}
