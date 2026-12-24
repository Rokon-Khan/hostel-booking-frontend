/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'http', hostname: 'example.jpg' },
      { protocol: 'https', hostname: 'example.jpg' },
    ],
  },
}

export default nextConfig
