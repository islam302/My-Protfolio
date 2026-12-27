/**
 * Site-wide facts. Everything about Islam that appears on more than one page
 * lives here, so it is changed in one place.
 *
 * SITE_URL must be the real production origin (no trailing slash) — it drives
 * canonical URLs, Open Graph tags and sitemap.xml. Override at build time:
 *   SITE_URL=https://example.com npm run build
 */
export const site = {
  url: (process.env.SITE_URL || 'https://islambadran.dev').replace(/\/$/, ''),
  name: 'Islam Badran',
  nameAr: 'إسلام بدران',
  shortName: 'Badran',
  role: 'Software engineer & AI solutions consultant',
  roleAr: 'مهندس برمجيات واستشاري حلول ذكاء اصطناعي',
  tagline: 'Web platforms, mobile apps and AI products.',
  description:
    'Islam Badran is a software engineer and AI solutions consultant in Egypt. He builds web platforms, online stores and AI products for companies in Egypt and the Gulf, in Arabic and English.',
  // Short author bio under every article.
  bio: 'Software engineer in Egypt and co-founder of ETQAN. I design and build business systems, SaaS platforms and AI products for companies in Egypt and the Gulf.',
  bioAr: 'مهندس برمجيات من مصر وشريك مؤسس في ETQAN. أصمم وأبني أنظمة الشركات ومنصات SaaS ومنتجات الذكاء الاصطناعي لشركات في مصر والخليج.',
  locale: 'en_US',
  lang: 'en',
  themeColor: '#141936',
  location: { country: 'Egypt', countryCode: 'EG' },
  company: { name: 'ETQAN', url: 'https://www.etqanpp.com' },
  email: 'admin@etqanpp.com',
  // Phone + WhatsApp numbers, international format without "+". The first one is the
  // primary: every WhatsApp button and the brief form open a chat with it.
  phones: ['201013919821', '201505858198'],
  whatsapp: '201013919821',
  instagram: 'islam__badran',
  linkedin: 'https://www.linkedin.com/in/islam-badran-39a577225/',
  facebook: 'https://www.facebook.com/profile.php?id=61591731281871',
  github: 'https://github.com/islam302',
  ogImage: '/images/og-default.jpg',
};

export const links = {
  email: `mailto:${site.email}`,
  whatsapp: (text = 'Hi Islam, I’d like to discuss a project.') =>
    `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`,
  instagram: `https://www.instagram.com/${site.instagram}/`,
  linkedin: site.linkedin,
  facebook: site.facebook,
  github: site.github,
};

/** Primary navigation — rendered as the white "tag" stickers in the header. */
export const nav = [
  { label: 'about', href: '/about/' },
  { label: 'work', href: '/work/' },
  { label: 'services', href: '/services/' },
  { label: 'articles', href: '/articles/' },
  { label: 'contact', href: '/contact/' },
];
