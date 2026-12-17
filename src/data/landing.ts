import type { NavItem, RoleItem, SpaceItem } from "./types";

export const LINKS = {
  getApp: null as string | null,
  login: null as string | null,
  signup: null as string | null,
  careers: null as string | null,
};

export const NAV_ITEMS: NavItem[] = [
  { id: "who", label: "Who it's for" },
  { id: "platform", label: "Platform" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

export const HERO_COPY = {
  welcome: "Welcome to the future of marketing space with Poppix AI! 💡",
  taglineA: "Marketing that pops.",
  taglineB: "Where marketers pop.",
  message: "The future of marketing space is here.",
  ask: "Are you ready to POP?",
  rotating: [
    "marketers",
    "creators",
    "influencers",
    "YouTubers",
    "agencies",
    "freelancers",
  ],
};

export const HERO_CHIP_CLASSES = [
  "chip-a",
  "chip-b",
  "chip-c",
  "chip-d",
  "chip-e",
];

export const ROLES: RoleItem[] = [
  {
    id: "digital",
    icon: "megaphone",
    name: "Digital Marketers",
    line: "Plan, launch and grow brands online.",
  },
  {
    id: "creators",
    icon: "camera",
    name: "Content Creators",
    line: "Turn ideas into posts, reels and stories.",
  },
  {
    id: "influencers",
    icon: "star",
    name: "Influencers",
    line: "Build audiences that trust your voice.",
  },
  {
    id: "youtubers",
    icon: "play",
    name: "YouTubers",
    line: "Create video that people come back for.",
  },
  {
    id: "smm",
    icon: "share",
    name: "Social Media Managers",
    line: "Keep brand channels active and on-message.",
  },
  {
    id: "agencies",
    icon: "building",
    name: "Marketing Agencies",
    line: "Teams running campaigns for many brands.",
  },
  {
    id: "freelancers",
    icon: "laptop",
    name: "Freelancers",
    line: "Independent pros working on their own terms.",
  },
  {
    id: "seo",
    icon: "search",
    name: "SEO Specialists",
    line: "Help the right people find the right pages.",
  },
  {
    id: "paid",
    icon: "target",
    name: "Paid Marketing Pros",
    line: "Run ads that reach the right audience.",
  },
  {
    id: "others",
    icon: "grid",
    name: "Everyone in Marketing",
    line: "Strategists, consultants, brand builders and more.",
  },
];

export const SPACES: SpaceItem[] = [
  {
    id: "pop-space",
    icon: "users",
    name: "Pop Space",
    tag: "The community",
    text: "Pop Space is where the community happens. Show who you are, find your people and keep the conversation going.",
    points: [
      "Create your professional profile",
      "Connect with other profiles",
      "Chat with other members",
      "Create and share posts",
      "Join in community activities",
    ],
  },
  {
    id: "content-lab",
    icon: "image",
    name: "Content Lab",
    tag: "Your creative space",
    text: "Content Lab is where creative work lives. Share what you've made, whether it's a still, a clip or a loop.",
    points: ["Images", "Videos", "GIFs"],
  },
  {
    id: "pop-insights",
    icon: "bulb",
    name: "Pop Insights",
    tag: "See the bigger picture",
    text: "Pop Insights brings together two kinds of insight, so you can see what's happening inside the community and outside it.",
    points: ["Internal insights", "External insights"],
  },
  {
    id: "smm-connect",
    icon: "link",
    name: "SMM Connect",
    tag: "Plugged into social",
    text: "SMM Connect is the Poppix space for social media marketing. It's built around the channels marketers and creators use every day.",
    points: [],
  },
  {
    id: "pop-care",
    icon: "heart",
    name: "POP Care",
    tag: "We've got you",
    text: "POP Care is the support section for Poppix members. When you need help, this is where you go.",
    points: [],
  },
];
