/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // rewrites removed in favor of app/api/[...path]/route.ts
}

export default nextConfig
