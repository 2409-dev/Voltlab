import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/catalog', '/products/', '/contact'],
        disallow: ['/admin', '/dashboard', '/api/admin'],
      },
    ],
  };
}
