/** @type {import('next').NextConfig} */
const remotePatterns = [];

if (process.env.SUPABASE_URL) {
  try {
    const { hostname } = new URL(process.env.SUPABASE_URL);
    if (hostname) {
      remotePatterns.push({
        protocol: "https",
        hostname,
        pathname: "/storage/v1/object/public/**",
      });
    }
  } catch {
    // Abaikan bila SUPABASE_URL belum valid saat build.
  }
}

const nextConfig = {
  typescript: { ignoreBuildErrors: true },
  images: {
    remotePatterns,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
};

export default nextConfig;
