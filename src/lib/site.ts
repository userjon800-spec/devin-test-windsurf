export const siteConfig = {
  name: "NewsWire",
  tagline: "Breaking News & In-Depth Analysis",
  description:
    "NewsWire delivers breaking news, world headlines, technology, business, and in-depth analysis from trusted journalists.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000",
};
