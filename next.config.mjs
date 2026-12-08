/**
 * Local dev and `next build` work as before. The GitHub Pages workflow sets PAGES_BASE_PATH
 * (e.g. "/Slef_Shield"), which switches on a static export served from that sub-path.
 */
const basePath = process.env.PAGES_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const nextConfig = basePath
  ? {
      output: "export",
      basePath,
      images: { unoptimized: true },
      env: { NEXT_PUBLIC_BASE_PATH: basePath },
    }
  : {};

export default nextConfig;
