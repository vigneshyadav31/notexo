/** @type {import('next').NextConfig} */
const APP_URL = "https://notexo.in";

process.env.BASELINE_BROWSER_MAPPING_IGNORE_OLD_DATA ||= "true";

for (const key of ["VERCEL_URL", "NEXTAUTH_URL", "NEXT_PUBLIC_APP_URL"]) {
  if (process.env[key]?.trim() === "") {
    delete process.env[key];
  }
}

process.env.NEXT_PUBLIC_APP_URL ||= APP_URL;
process.env.NEXTAUTH_URL ||= process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : APP_URL;

// Content-Security-Policy. Permissive enough for the Adsterra ad units, the
// Razorpay checkout SDK and Google Fonts/OAuth, while still blocking
// clickjacking, plugin/object injection and base-tag hijacking.
// 'unsafe-inline'/'unsafe-eval' are required by Next.js' inline bootstrap and
// the third-party ad/payment scripts.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.google.com https://*.gstatic.com https://checkout.razorpay.com https://*.highperformanceformat.com https://*.effectivecpmnetwork.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https:",
  "frame-src 'self' https://*.google.com https://api.razorpay.com https://*.razorpay.com https://*.highperformanceformat.com https://*.effectivecpmnetwork.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig = {
  serverExternalPackages: ['puppeteer'],
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.notexo.in" }],
        destination: "https://notexo.in/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
