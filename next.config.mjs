/** @type {import('next').NextConfig} */
const nextConfig = {
  // The engine mutates the DOM directly (SplitText, ScrollTrigger pins, dialogs) and must boot exactly once per document.
  reactStrictMode: false,
};
export default nextConfig;
