export type RouteKey = "home" | "services" | "clients" | "work" | "gallery" | "assets" | "contact";

export interface SocialLink {
  name: string;
  url: string;
  key: "facebook" | "instagram" | "tiktok" | "whatsapp" | "linkedin";
}

export interface SiteConfig {
  brandName: string;
  address: string;
  email: string;
  whatsappNumber: string;
  socials: SocialLink[];
}

export interface ServiceItem {
  title: string;
  icon: "trending-up" | "globe" | "search" | "palette" | "film" | "layers";
  desc: string;
  tags: string[];
}

export interface ProjectItem {
  id: string;
  client: string;
  industry: string;
  category: string;
  summary: string;
  image: string;
  deliverables: string[];
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image: string;
}

export interface ContentAsset {
  id: string;
  clientName: string;
  title: string;
  category: string;
  format: string;
  filename: string;
  image: string;
  isCustom?: boolean;
}

export interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  message: string;
}
