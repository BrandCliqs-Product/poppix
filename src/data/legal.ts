import { COMMUNITY_LINES } from "./legal/community";
import { COOKIE_LINES } from "./legal/cookie";
import { COPYRIGHT_LINES } from "./legal/copyright";
import { DATA_DELETION_LINES } from "./legal/dataDeletion";
import { PRIVACY_PART_1 } from "./legal/privacyPart1";
import { PRIVACY_PART_2 } from "./legal/privacyPart2";
import { TERMS_LINES } from "./legal/terms";

export interface LegalDoc {
  slug: string;
  title: string;
  summary: string;
  lines: string[];
}

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary:
      "Explains how user information is collected, stored and used by Poppix AI.",
    lines: [...PRIVACY_PART_1, ...PRIVACY_PART_2],
  },
  {
    slug: "terms-of-service",
    title: "Terms of Service",
    summary:
      "Defines the legal relationship between Poppix AI and its members.",
    lines: TERMS_LINES,
  },
  {
    slug: "community-guidelines",
    title: "Community Guidelines",
    summary: "Defines acceptable and prohibited behaviour on Poppix AI.",
    lines: COMMUNITY_LINES,
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    summary: "Explains cookies, analytics and tracking on Poppix AI.",
    lines: COOKIE_LINES,
  },
  {
    slug: "content-policy",
    title: "Content Policy",
    summary:
      "Explains rules for posts, images, videos and intellectual property.",
    lines: COPYRIGHT_LINES,
  },
  {
    slug: "data-policy",
    title: "Data Deletion Policy",
    summary: "Explains account deletion and data retention at Poppix AI.",
    lines: DATA_DELETION_LINES,
  },
  {
    slug: "reporting-policy",
    title: "Reporting & Moderation Policy",
    summary: "Explains complaints, investigations and account restrictions.",
    lines: COMMUNITY_LINES,
  },
  {
    slug: "privacy-guidelines",
    title: "Privacy Guidelines",
    summary: "Your privacy rights and controls on Poppix AI.",
    lines: [...PRIVACY_PART_1, ...PRIVACY_PART_2],
  },
  {
    slug: "security",
    title: "Security",
    summary: "How Poppix AI protects member accounts and platform data.",
    lines: DATA_DELETION_LINES,
  },
  {
    slug: "copyright",
    title: "Copyright Policy",
    summary: "Respecting intellectual property across Poppix AI.",
    lines: COPYRIGHT_LINES,
  },
];

export const LEGAL_SLUG_MAP: Record<string, string> = {
  "Privacy Policy": "/privacy-policy",
  "Terms of Service": "/terms-of-service",
  "Community Guidelines": "/community-guidelines",
  "Cookie Policy": "/cookie-policy",
  "Content Policy": "/content-policy",
  "Data Policy": "/data-policy",
  "Reporting Policy": "/reporting-policy",
  "Privacy Guidelines": "/privacy-guidelines",
  Security: "/security",
  "Copyright Information": "/copyright",
};

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}
