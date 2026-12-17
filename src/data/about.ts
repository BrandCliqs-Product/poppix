import type { CrewMember, FooterLink, WhyItem } from "./types";

export const STORY_COPY = {
  paragraphs: [
    "Marketing people are everywhere: running campaigns, filming content, building brands, chasing algorithms. But they're spread across platforms that were built for everyone else.",
    "Poppix AI started with a simple idea. The people who make brands pop should have a space of their own, where marketers, creators, influencers and agencies can meet, share what they know and grow together.",
  ],
  sign: ["So we're building it.", "Welcome to Poppix."],
  vision:
    "A world where everyone in marketing has a place to be seen, be heard and grow.",
  mission:
    "To bring the marketing ecosystem together in one space to connect, create and share.",
};

export const WHY_ITEMS: WhyItem[] = [
  {
    title: "Made for marketing",
    text: "A focused space built only for the marketing world, not for every industry at once.",
  },
  {
    title: "The whole ecosystem",
    text: "Marketers, creators, influencers and agencies, all in one place.",
  },
  {
    title: "Connect and create",
    text: "Community, content, insights, social and support live side by side.",
  },
  {
    title: "Grow together",
    text: "Learn from your peers, share your work and help others pop too.",
  },
];

export const CREW_MEMBERS: CrewMember[] = Array.from({ length: 4 }, (_, i) => ({
  id: i,
  name: "Crew member",
  role: "Coming soon",
}));

export const CARE_TOPICS = [
  "Account help",
  "Feedback",
  "Partnership",
  "Something else",
];

export const FOOTER_COLUMNS: Record<string, FooterLink[]> = {
  General: [
    { label: "Signup", placeholder: "Sign Up" },
    { label: "Login", placeholder: "Login" },
    { label: "Get the App", placeholder: "Get the App" },
    { label: "POP Insights", space: "pop-insights" },
    { label: "SMM", space: "smm-connect" },
    { label: "Careers", placeholder: "Careers" },
  ],
  Company: [
    { label: "Poppix Story", href: "#poppix-story" },
    { label: "Vision", href: "#vision" },
    { label: "Mission", href: "#mission" },
    { label: "Why Poppix", href: "#why-poppix" },
    { label: "Pop Crew", href: "#pop-crew" },
    { label: "Contact Us", href: "#contact" },
  ],
  Legal: [
    { label: "Privacy Policy", placeholder: "Privacy Policy" },
    { label: "Terms of Service", placeholder: "Terms of Service" },
    { label: "Community Guidelines", placeholder: "Community Guidelines" },
    { label: "Cookie Policy", placeholder: "Cookie Policy" },
    { label: "Content Policy", placeholder: "Content Policy" },
    { label: "Data Policy", placeholder: "Data Policy" },
    { label: "Reporting Policy", placeholder: "Reporting Policy" },
  ],
};

export const FOOTER_LEGAL_LINKS = [
  "Privacy Guidelines",
  "Community Guidelines",
  "Security",
  "Copyright Information",
  "Cookie Policy",
];
