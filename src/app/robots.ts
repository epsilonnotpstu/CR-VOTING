import type { MetadataRoute } from "next";

// Private election site — keep everything out of search engines.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
  };
}
