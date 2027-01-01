import { nav } from '../data/site.js';

/** hreflang pair of the two home pages. */
export const homeAlternates = [{ lang: 'en', path: '/' }, { lang: 'ar', path: '/ar/' }];

/** hreflang pair of the two About pages. */
export const aboutAlternates = [{ lang: 'en', path: '/about/' }, { lang: 'ar', path: '/ar/about/' }];

/** hreflang pair of the two custom ERP and CRM service pages. */
export const erpAlternates = [{ lang: 'en', path: '/services/custom-erp-crm/' }, { lang: 'ar', path: '/ar/services/custom-software/' }];

/** hreflang pair of the two ERP assistant demo pages. */
export const erpDemoAlternates = [{ lang: 'en', path: '/demos/erp-assistant/' }, { lang: 'ar', path: '/ar/demos/erp-assistant/' }];

/** Interface strings for the parts of the layout and article pages that exist in both languages. */
export const ui = {
  en: {
    dir: 'ltr', locale: 'en_US', home: 'Home', homePath: '/', skip: 'Skip to content', menu: 'Menu', homeLabel: 'home',
    discuss: 'discuss a project', nav, hello: 'Hi Islam, I’d like to discuss a project.', navLabel: 'Primary', footLabel: 'Footer',
    footEyebrow: 'Have something to build?', footBig: ['Let’s talk about your ', 'project', '.'], whatsapp: 'Message on WhatsApp',
    site: 'Site', elsewhere: 'Elsewhere', country: 'Egypt',
    erp: { label: 'Custom ERP & CRM', path: '/services/custom-erp-crm/' },
    articles: 'Articles', by: 'By', published: 'Published', updated: 'Updated', minutes: (n) => `${n} min read`, toc: 'In this article',
    otherLang: 'اقرأ بالعربية', author: 'About the author', authorMore: 'More about Islam', workMore: 'See the work',
    projects: 'From real projects', related: 'Keep reading', all: 'All articles',
    ctaTitle: 'Working on something like this?', ctaText: 'Send me two lines about it. I’ll tell you what I would do first.',
    ask: 'Dealing with this now? Ask me on WhatsApp', brief: 'Send a project brief', service: 'See the service',
    wa: (t) => `Hi Islam, I read your article “${t}” and I’d like to discuss a project.`,
  },
  ar: {
    dir: 'rtl', locale: 'ar_EG', home: 'الرئيسية', homePath: '/ar/', skip: 'انتقل إلى المحتوى', menu: 'القائمة', homeLabel: 'الصفحة الرئيسية',
    discuss: 'ناقش مشروعك', hello: 'أهلًا إسلام، عايز أناقش مشروع.', navLabel: 'القائمة الرئيسية', footLabel: 'روابط أسفل الصفحة',
    nav: [
      { label: 'من أنا', href: '/ar/about/' },
      { label: 'المقالات', href: '/ar/articles/' },
      { label: 'الأعمال', href: '/work/', hreflang: 'en' },
      { label: 'الخدمات', href: '/ar/#services' },
      { label: 'تواصل', href: '/contact/', hreflang: 'en' },
    ],
    footEyebrow: 'عندك مشروع؟', footBig: ['خلّينا نتكلم عن ', 'مشروعك', '.'], whatsapp: 'راسلني على واتساب',
    site: 'الموقع', elsewhere: 'حساباتي', country: 'مصر',
    erp: { label: 'أنظمة ERP وCRM', path: '/ar/services/custom-software/' },
    articles: 'المقالات', by: 'بقلم', published: 'نُشر', updated: 'آخر تحديث', minutes: (n) => (n === 1 ? 'دقيقة قراءة' : n === 2 ? 'دقيقتا قراءة' : n <= 10 ? `${n} دقائق قراءة` : `${n} دقيقة قراءة`), toc: 'في هذا المقال',
    otherLang: 'Read in English', author: 'عن الكاتب', authorMore: 'المزيد عن إسلام', workMore: 'شاهد الأعمال',
    projects: 'من مشاريع حقيقية', related: 'اقرأ أيضًا', all: 'كل المقالات',
    ctaTitle: 'بتفكّر في مشروع شبه ده؟', ctaText: 'ابعتلي سطرين عن فكرتك، وهقولك أول خطوة كنت هبدأ بيها.',
    ask: 'عندك نفس المشكلة؟ اسألني على واتساب', brief: 'ابعت تفاصيل المشروع', service: 'تفاصيل الخدمة',
    wa: (t) => `أهلًا إسلام، قرأت مقال «${t}» وعايز أناقش مشروع.`,
  },
};

/** "2026-12-27" -> "27 December 2026" / "27 ديسمبر 2026" (Latin digits in both). */
export const formatDate = (iso, lang) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
