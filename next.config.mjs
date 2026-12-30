/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Build a plain static website into the "out" folder,
  // so it can be dragged and dropped onto Netlify.
  output: 'export',
  // On GitHub Pages the site lives at /portfolio, so every link needs that
  // prefix. The GitHub workflow sets PAGES_BASE_PATH; locally it stays empty.
  basePath: process.env.PAGES_BASE_PATH || '',
};

export default nextConfig;
