/** @type {import('next').NextConfig} */
export default {
  images: { formats: ['image/avif', 'image/webp'] },
  experimental: { serverComponentsExternalPackages: ['mongodb', 'nodemailer'] },
  // Old shop/blog URLs -> closest new page (keeps Google rankings, avoids 404s)
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
    ] }];
  },
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: true });
    return [
      // Old /customize?product=N -> product page. Must stay above the generic /customize rule.
      { source: '/customize', has: [{ type: 'query', key: 'product', value: '2' }], destination: '/custom/t-shirts', permanent: true },
      to('/products', '/quote'), to('/products/:path*', '/quote'),
      to('/made-to-order', '/b2b'), to('/made-to-order/:path*', '/b2b'),
      to('/customize', '/quote'), to('/cart', '/quote'), to('/checkout', '/quote'),
      to('/blog', '/fabric-guide'), to('/blog/:slug', '/fabric-guide'),
      to('/essentials', '/custom/t-shirts'), to('/essentials/:path*', '/custom/t-shirts'),
    ];
  },
};
