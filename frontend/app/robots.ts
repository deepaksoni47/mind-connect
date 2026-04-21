import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/chat/",
        "/counselor/",
        "/peer/dashboard",
      ],
    },
    sitemap: "https://mind-connect.me/sitemap.xml",
    host: "https://mind-connect.me",
  };
}
