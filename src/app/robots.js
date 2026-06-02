const SITE_URL = "https://notexo.in";

/**
 * Dynamic robots.txt. User content (notes, share links) and private/auth areas
 * are disallowed; marketing pages are open to crawlers.
 */
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard/",
        "/admin/",
        "/verify-otp/",
        "/reset-password/",
        "/forgot-password/",
        "/u/",
        "/payment/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
