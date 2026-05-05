/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export', // Tambahkan ini
  images: {
    unoptimized: true, // Tambahkan ini agar gambar lancar
  },
};

export default nextConfig;