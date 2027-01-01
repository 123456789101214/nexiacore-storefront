// Your own Cloudinary cloud name. When set, images from any other Cloudinary account are refused.
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

const isDev = process.env.NODE_ENV === 'development';

// The server's address. "https:" below already covers the live one, so this is for testing on a computer.
const readOrigin = (address?: string) => {
  try {
    return address ? new URL(address).origin : '';
  } catch {
    return '';
  }
};
const apiOrigin = readOrigin(process.env.NEXT_PUBLIC_API_BASE_URL);

// What a page of the store may load. Next.js needs 'unsafe-inline' for its own start-up script.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https: ${apiOrigin}${isDev ? ' ws:' : ''}`.trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Frame-Options', value: 'DENY' }, // the same as frame-ancestors, for old browsers
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        pathname: cloudName ? `/${cloudName}/**` : '/**',
      },
    ],
  },
};

export default nextConfig;