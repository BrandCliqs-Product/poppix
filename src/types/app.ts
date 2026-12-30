export type UserRole = "member" | "sub_admin" | "super_admin";

export interface Profile {
  id: string;
  username: string | null;
  full_name: string;
  headline: string;
  bio: string;
  marketing_role: string;
  marketing_interests: string[];
  avatar_url: string | null;
  cover_url: string | null;
  contact_email: string | null;
  website_url: string | null;
  role: UserRole;
  is_banned: boolean;
  profile_views: number;
  created_at: string;
}

export interface PostAuthor {
  id: string;
  username: string | null;
  full_name: string;
  headline: string;
  avatar_url: string | null;
}

export interface PostItem {
  id: string;
  author_id: string;
  content: string;
  media_url: string | null;
  media_urls?: string[];
  media_type: "image" | "video" | null;
  repost_of_id: string | null;
  likes_count: number;
  comments_count: number;
  shares_count: number;
  is_hidden: boolean;
  created_at: string;
  author?: PostAuthor;
  liked_by_me?: boolean;
}

export interface CommentItem {
  id: string;
  post_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author?: PostAuthor;
}

export interface ContentLabItem {
  id: string;
  title: string;
  description: string;
  category: string;
  media_type: "image" | "video";
  media_url: string;
  thumbnail_url: string | null;
  is_published: boolean;
  likes_count?: number;
  comments_count?: number;
  shares_count?: number;
  liked_by_me?: boolean;
  created_at: string;
}

export interface InsightItem {
  id: string;
  title: string;
  summary: string;
  body: string;
  scope: "internal" | "external";
  source_label: string | null;
  is_published: boolean;
  created_at: string;
}
