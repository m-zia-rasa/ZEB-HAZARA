/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  outputFileTracingIncludes: { "/api/kb/reindex": ["./kb/**/*"] },
  images: { qualities: [75, 85] },
};

export default nextConfig;
