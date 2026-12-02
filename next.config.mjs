/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingIncludes: { '/': ['./app/markup.html'] },
  async headers() {
    return [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }] }];
  },
};
export default nextConfig;
