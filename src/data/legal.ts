export interface LegalDoc {
  slug: string;
  title: string;
  updated: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    updated: "December 2026",
    summary:
      "How Poppix AI collects, uses, and protects your profile, posts, and messages.",
    sections: [
      {
        heading: "1. Information You Share",
        body: "We collect the information you provide when creating your Poppix AI profile, publishing posts, connecting with marketers, or contacting POP Care.",
      },
      {
        heading: "2. How We Use Information",
        body: "Your data powers your Pop Space feed, Pop Connect recommendations, 1-to-1 chat, and community safety moderation. We never sell your personal data.",
      },
      {
        heading: "3. Your Controls",
        body: "You can edit or delete your profile details, posts, and media at any time, or block members from interacting with you.",
      },
    ],
  },
  {
    slug: "terms-of-service",
    title: "Terms of Service",
    updated: "December 2026",
    summary: "The rules for using the free Poppix AI community platform.",
    sections: [
      {
        heading: "1. Eligibility & Accounts",
        body: "Poppix AI is free for marketing professionals, creators, agencies, and learners. You are responsible for keeping your account credentials secure.",
      },
      {
        heading: "2. Your Content",
        body: "You retain ownership of the posts, images, and videos you share on Poppix AI, and grant us permission to display them to the community.",
      },
      {
        heading: "3. Platform Safety",
        body: "Accounts that violate Community Guidelines or engage in spam, harassment, or abuse may be restricted or suspended.",
      },
    ],
  },
  {
    slug: "community-guidelines",
    title: "Community Guidelines",
    updated: "December 2026",
    summary:
      "Keeping Poppix AI welcoming, constructive, and valuable for every marketer.",
    sections: [
      {
        heading: "1. Respect Every Marketer",
        body: "Share feedback constructively. Harassment, hate speech, and personal attacks are not tolerated.",
      },
      {
        heading: "2. Keep It Authentic",
        body: "Do not impersonate brands or creators, run deceptive engagement schemes, or flood the feed with spam.",
      },
      {
        heading: "3. Report Issues",
        body: "Use the in-app Report button or POP Care if you spot content or behavior that harms the community.",
      },
    ],
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    updated: "December 2026",
    summary:
      "How Poppix AI uses essential session cookies to keep you signed in.",
    sections: [
      {
        heading: "1. Essential Cookies",
        body: "We use secure HTTP-only cookies via Supabase Auth to maintain your authenticated session and protect against CSRF.",
      },
      {
        heading: "2. Managing Cookies",
        body: "You can clear cookies in your browser settings at any time; clearing session cookies will sign you out.",
      },
    ],
  },
  {
    slug: "content-policy",
    title: "Content Policy",
    updated: "December 2026",
    summary: "Standards for posts, images, videos, and comments on Poppix AI.",
    sections: [
      {
        heading: "1. Permitted Media",
        body: "Share marketing work, case studies, creative assets, and insights you have the right to publish.",
      },
      {
        heading: "2. Prohibited Content",
        body: "Illegal, sexually explicit, violent, infringing, or misleadingly manipulated content will be removed.",
      },
    ],
  },
  {
    slug: "data-policy",
    title: "Data Policy",
    updated: "December 2026",
    summary:
      "How data is stored, secured with Row Level Security, and retained.",
    sections: [
      {
        heading: "1. Security & Access Control",
        body: "All user data is protected in PostgreSQL with Row Level Security (RLS) so members only access authorized records.",
      },
      {
        heading: "2. Media Storage",
        body: "Uploaded avatars and post media are stored in isolated buckets with strict file type and size limits.",
      },
    ],
  },
  {
    slug: "reporting-policy",
    title: "Reporting Policy",
    updated: "December 2026",
    summary: "How member reports are reviewed by the Poppix moderation team.",
    sections: [
      {
        heading: "1. Submitting a Report",
        body: "Members can report posts, comments, or profiles directly from any card.",
      },
      {
        heading: "2. Review Process",
        body: "Super Admins review open reports in the moderation queue and take action including content removal or account suspension.",
      },
    ],
  },
  {
    slug: "security",
    title: "Security",
    updated: "December 2026",
    summary: "Our commitment to keeping Poppix AI accounts and data safe.",
    sections: [
      {
        heading: "1. Encryption & Auth",
        body: "All traffic is encrypted over HTTPS, passwords are hashed, and server routes verify user identity on every request.",
      },
    ],
  },
  {
    slug: "copyright",
    title: "Copyright Information",
    updated: "December 2026",
    summary: "Respecting intellectual property across Poppix AI.",
    sections: [
      {
        heading: "1. Intellectual Property",
        body: "Only upload images, videos, and brand assets you own or have permission to share. Contact POP Care for takedown requests.",
      },
    ],
  },
];

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return LEGAL_DOCS.find((d) => d.slug === slug);
}
