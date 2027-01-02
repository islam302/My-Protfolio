import { html } from '../lib/html.js';
import { abs, personId, websiteId } from '../lib/seo.js';
import { homeAlternates } from '../lib/i18n.js';
import { site, links } from '../data/site.js';
import { projectLink } from '../templates/partials.js';
import { articlesIn } from '../data/articles.js';
import { arServicePath } from './ar-services.js';

/* /ar/: the Arabic home page. Written in Arabic, not a translation of the English pages. */

const description =
  'إسلام بدران، مهندس برمجيات واستشاري حلول ذكاء اصطناعي في مصر. أصمم وأبني أنظمة الشركات ومنصات SaaS والمتاجر ووكلاء الذكاء الاصطناعي لشركات مصر والخليج.';

const hello = 'أهلًا إسلام، عايز أناقش مشروع.';

const services = [
  {
    id: 'systems', type: 'web', page: 'custom-software', name: 'أنظمة الشركات والبرامج المخصصة',
    text: 'سيستم واحد بدل ملفات الإكسل وجروبات الواتساب: عملاء وطلبات ومخزون وتقارير، بصلاحيات واضحة لكل موظف.',
    fit: 'مناسب لشركة كبر شغلها على الأدوات اليدوية، أو عندها نظام قديم محتاج تطوير أو ربط.',
    projects: ['alreef', 'etqan'],
  },
  {
    id: 'saas', type: 'web', name: 'منصات SaaS',
    text: 'منصة باشتراك يستخدمها أكثر من عميل، مع فصل بيانات كل عميل عن غيره، ولوحة تحكم لك ولوحة لكل عميل.',
    fit: 'مناسب لمن عنده خدمة ناجحة ويريد تحويلها إلى منتج.',
    projects: ['etqan-tutor', 'qalamy-academy'],
  },
  {
    id: 'ai', type: 'ai', page: 'whatsapp-ai', pageLabel: 'شات بوت واتساب بالتفصيل', name: 'وكلاء الذكاء الاصطناعي وربطه بأنظمتك',
    text: 'مساعد يجاوب من ملفات شركتك مع ذكر المصدر، أو وكيل ينفذ مهمة محددة، ومعه خطوة مراجعة بشرية قبل أي قرار مهم.',
    fit: 'مناسب لفريق يكرر نفس الردود أو نفس الخطوات كل يوم.',
    projects: ['agentopia'],
  },
  {
    id: 'stores', type: 'ecommerce', page: 'online-store', pageLabel: 'تصميم متجر إلكتروني بالتفصيل', name: 'المتاجر الإلكترونية وأتمتة الطلبات',
    text: 'متجر عربي من الأساس، من صفحة المنتج إلى الدفع والشحن، مع لوحة تدير الطلبات والمخزون والعروض.',
    fit: 'مناسب لبراند يبيع بالفعل ويضيع وقته في متابعة الطلبات يدويًا.',
    projects: ['original-software', 'alreef'],
  },
  {
    id: 'websites', type: 'arabic', page: 'company-website', pageLabel: 'تصميم موقع شركة بالتفصيل', name: 'مواقع الشركات بالعربي والإنجليزي',
    text: 'موقع سريع على الموبايل وجاهز لجوجل، يشرح خدماتك ويوصل الزائر لواتساب أو نموذج طلب.',
    fit: 'مناسب لشركة ترسل لعملائها صفحة فيسبوك بدل موقع، أو عندها موقع لا تصلها منه رسائل.',
    projects: ['teslla-study', 'etqan'],
  },
];

const steps = [
  { t: 'ابعت فكرتك', d: 'رسالة قصيرة على واتساب: الشغل اللي عايز تسهّله، ومين هيستخدمه.' },
  { t: 'مكالمة قصيرة', d: 'نفهم المشكلة والمستخدمين، وأقولك بصراحة لو حل جاهز يكفيك.' },
  { t: 'نطاق وعرض واضح', d: 'تستلم مكتوبًا ما سيُبنى في النسخة الأولى، ومراحل التنفيذ، والتكلفة.' },
  { t: 'نسخة شغالة بدري', d: 'أجزاء تجربها بنفسك أول بأول، ثم إطلاق وتسليم ودعم بعده.' },
];

export default () => {
  const latest = articlesIn('ar').slice(0, 3);
  return {
    path: '/ar/', lang: 'ar', fullTitle: true, priority: 0.9,
    title: 'إسلام بدران | مهندس برمجيات واستشاري ذكاء اصطناعي في مصر',
    description, alternates: homeAlternates, styles: ['pages.css'], bodyClass: 'page-ar', ogType: 'profile',
    imageAlt: 'إسلام بدران، مهندس برمجيات',
    jsonLd: [
      { '@type': 'ProfilePage', '@id': abs('/ar/#page'), url: abs('/ar/'), name: site.nameAr, description, inLanguage: 'ar', isPartOf: { '@id': websiteId }, mainEntity: { '@id': personId } },
      ...services.map((s) => ({ '@type': 'Service', '@id': abs(`/ar/#${s.id}`), name: s.name, description: s.text, url: abs(`/ar/#${s.id}`), provider: { '@id': personId }, areaServed: ['مصر', 'السعودية', 'الإمارات', 'الكويت', 'قطر', 'البحرين', 'عُمان'].map((name) => ({ '@type': 'Country', name })), availableLanguage: ['ar', 'en'] })),
    ],
    body: html`
<section class="container pg-about-hero">
  <div class="pg-about-hero__text">
    <p class="eyebrow">${site.nameAr} · ${site.roleAr}</p>
    <h1 class="display display--xl display-ar">برمجيات <span class="script">تخدم</span> عملك</h1>
    <p class="lead">أنا إسلام بدران، مهندس برمجيات وشريك مؤسس في ETQAN. أفهم مشكلة الشغل أولًا، وبعدها أصمم وأبني النظام اللي يحلها: أنظمة شركات، ومنصات SaaS، ومتاجر، وحلول ذكاء اصطناعي، لشركات في مصر والخليج.</p>
    <div class="btn-row">
      <a class="btn btn--light" href="${links.whatsapp(hello)}" target="_blank" rel="noopener">راسلني على واتساب</a>
      <a class="btn btn--ghost" href="#services">شوف الخدمات</a>
    </div>
  </div>
  <figure class="pg-about-hero__photo"><img src="/images/hero/cut.webp?v=2" alt="إسلام بدران بجاكيت جلد وربطة عنق، يمسك لابتوب وهاتفًا قديمًا" width="2048" height="1374" fetchpriority="high" decoding="async"></figure>
</section>

<section class="section section--paper" id="services" aria-labelledby="ar-services">
  <div class="container">
    <div class="pg-head"><h2 id="ar-services" class="display display--l display-ar">ماذا أبني لشركتك؟</h2></div>
    <div class="pg-services">
      ${services.map((s) => html`<article class="pg-service" id="${s.id}" aria-labelledby="${s.id}-t">
        <div class="pg-service__main">
          <h3 id="${s.id}-t" class="pg-service__title">${s.name}</h3>
          <p class="pg-service__intro">${s.text}</p>
          <p class="pg-service__who">${s.fit}</p>
          ${s.page ? html`<p class="pg-more"><a class="link-arrow" href="${arServicePath(s.page)}">${s.pageLabel || 'تفاصيل الخدمة'}</a></p>` : ''}
        </div>
        <div class="pg-service__side">
          <h4 class="pg-label">أمثلة</h4>
          <div class="pg-proj-list" lang="en" dir="ltr">${s.projects.map((p) => projectLink(p))}</div>
          <a class="link-arrow pg-service__cta" href="${links.whatsapp(`أهلًا إسلام، عايز أسأل عن: ${s.name}.`)}" target="_blank" rel="noopener">اسأل عن الخدمة على واتساب</a>
        </div>
      </article>`)}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="ar-steps">
  <div class="container">
    <div class="pg-head"><h2 id="ar-steps" class="display display--l display-ar">كيف نبدأ؟</h2></div>
    <ol class="pg-steps" role="list">
      ${steps.map((p, i) => html`<li class="pg-step"><span class="pg-step__n" aria-hidden="true">${String(i + 1)}</span><h3 class="pg-step__t">${p.t}</h3><p class="muted">${p.d}</p></li>`)}
    </ol>
  </div>
</section>

${latest.length ? html`<section class="section section--deep" aria-labelledby="ar-articles">
  <div class="container">
    <div class="pg-head"><h2 id="ar-articles" class="display display--l display-ar">أحدث المقالات</h2></div>
    <ul class="grid grid--3" role="list">${latest.map((a) => html`<li class="pg-cap"><h3 class="h3"><a href="${a.path}">${a.title}</a></h3><p class="muted">${a.summary}</p></li>`)}</ul>
    <p class="pg-more"><a class="link-arrow" href="/ar/articles/">كل المقالات</a></p>
  </div>
</section>` : ''}

<section class="cta-band" aria-label="ابدأ مشروعك">
  <div class="container">
    <p class="cta-band__title display-ar">عندك مشروع في بالك؟</p>
    <div class="btn-row"><a class="btn btn--dark" href="${links.whatsapp(hello)}" target="_blank" rel="noopener">راسلني على واتساب</a><a class="btn" href="${links.email}">${site.email}</a></div>
  </div>
</section>`,
  };
};
