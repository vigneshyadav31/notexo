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

const nextConfig = {
  serverExternalPackages: ['puppeteer'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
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
