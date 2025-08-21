/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disabled React Strict Mode to prevent double invocation of effects and API calls in development
  // This prevents duplicate network requests and ensures consistent behavior between dev and prod
  reactStrictMode: false,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "i.vimeocdn.com",
      },
    ],
  },

  experimental: {
    taint: true,
  },
};

export default nextConfig;
