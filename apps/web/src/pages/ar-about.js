import { html } from '../lib/html.js';
import { abs, breadcrumbLd, personId, websiteId } from '../lib/seo.js';
import { aboutAlternates } from '../lib/i18n.js';
import { site, links } from '../data/site.js';
import { privateWork } from '../data/private-work.js';
import { crumbs, projectLink } from '../templates/partials.js';
import { arServicePath } from './ar-services.js';

/* /ar/about/: who Islam is, in Arabic, for people who search for his Arabic name. */

const trail = [{ name: 'الرئيسية', path: '/ar/' }, { name: 'من هو إسلام بدران', path: '/ar/about/' }];

const description =
  'إسلام بدران مهندس برمجيات ومبرمج من مصر، وشريك مؤسس في ETQAN. يبني أنظمة إدارة الشركات ومنصات SaaS وحلول الذكاء الاصطناعي لشركات مصر والخليج.';

const pharmacy = privateWork.find((p) => p.name === 'Saydaliatak');

const focus = [
  { t: 'أنظمة إدارة الشركات (ERP)', d: `مخزون وطلبات ونقاط بيع وصلاحيات. أعمل الآن على ${pharmacy.nameAr}، وهو نظام ERP لسلاسل الصيدليات، ونقطة البيع فيه تكمل البيع بدون إنترنت. النظام تحت التطوير.`, href: arServicePath('custom-software'), label: 'خدمة برمجة ERP وCRM' },
  { t: 'الذكاء الاصطناعي داخل الشغل', d: 'مساعد يرد من بيانات الشركة فقط، ويعترف عندما لا يعرف. اشتغلت مع فريق ETQAN على click.ai، وهي منصة شات بوت تخدم أكثر من شركة وتعمل على واتساب.', href: arServicePath('whatsapp-ai'), label: 'خدمة شات بوت واتساب' },
  { t: 'منصات ومتاجر عربية', d: 'واجهات مصممة من اليمين لليسار من أول يوم، مع لوحة تحكم يديرها فريقك بدون مبرمج.', href: arServicePath('online-store'), label: 'خدمة تصميم متجر إلكتروني' },
];

const facts = [
  ['الاسم', site.nameAr], ['بالإنجليزية', site.name], ['العمل', 'مهندس برمجيات'], ['الشركة', html`شريك مؤسس في <a href="${site.company.url}" target="_blank" rel="noopener">${site.company.name}</a>`],
  ['المكان', 'مصر، وأعمل عن بُعد مع الخليج'], ['اللغات', 'العربية والإنجليزية'],
];

export default () => ({
  path: '/ar/about/', lang: 'ar', fullTitle: true, priority: 0.9, ogType: 'profile',
  title: 'إسلام بدران: مهندس برمجيات ومبرمج من مصر | من أنا',
  description, alternates: aboutAlternates, styles: ['pages.css'], bodyClass: 'page-ar', imageAlt: 'إسلام بدران، مهندس برمجيات',
  jsonLd: [
    { '@type': 'ProfilePage', '@id': abs('/ar/about/#page'), url: abs('/ar/about/'), name: `من هو ${site.nameAr}`, description, inLanguage: 'ar', isPartOf: { '@id': websiteId }, mainEntity: { '@id': personId } },
    breadcrumbLd(trail),
  ],
  body: html`
<div class="container pg-crumbs">${crumbs(trail)}</div>
<section class="container pg-about-hero">
  <div class="pg-about-hero__text">
    <p class="eyebrow">${site.roleAr}</p>
    <h1 class="display display--xl display-ar">إسلام <span class="script">بدران</span></h1>
    <p class="lead">أنا إسلام بدران، مهندس برمجيات ومبرمج من مصر، وشريك مؤسس في ETQAN. أبني الأنظمة التي تدير بها الشركات شغلها كل يوم، وأضيف لها الذكاء الاصطناعي في المكان الذي يوفر وقتًا فعلًا.</p>
    <div class="btn-row">
      <a class="btn btn--light" href="${links.whatsapp('أهلًا إسلام، عايز أناقش مشروع.')}" target="_blank" rel="noopener">راسلني على واتساب</a>
      <a class="btn btn--ghost" href="${links.linkedin}" target="_blank" rel="noopener me">LinkedIn</a>
    </div>
  </div>
  <figure class="pg-about-hero__photo"><img src="/images/hero/cut.webp?v=2" alt="إسلام بدران بجاكيت جلد وربطة عنق، يمسك لابتوب وهاتفًا قديمًا" width="2048" height="1374" fetchpriority="high" decoding="async"></figure>
</section>

<section class="section section--paper" aria-labelledby="ar-who">
  <div class="container pg-split">
    <div class="prose">
      <h2 id="ar-who" class="display display--m display-ar">من هو إسلام بدران؟</h2>
      <p>إسلام بدران (Islam Badran) مهندس برمجيات واستشاري حلول ذكاء اصطناعي من مصر، وشريك مؤسس في شركة <a href="${site.company.url}" target="_blank" rel="noopener">${site.company.name}</a>. يصمم ويبني أنظمة إدارة الشركات ومنصات SaaS والمتاجر الإلكترونية وحلول الذكاء الاصطناعي، بالعربية والإنجليزية.</p>
      <p>شغلي يبدأ من المشكلة وليس من الكود: من يستخدم النظام، وما القرار الذي يأخذه منه، وأين يضيع الوقت الآن. وبعدها أبني ما يراه العميل، وقاعدة البيانات، ولوحة التحكم، والربط مع الأنظمة الأخرى كمنتج واحد.</p>
      <p>وأكتب ما أتعلمه من المشاريع في <a href="/ar/articles/">المقالات</a>، من نقل الشركات من الإكسل إلى تأمين مفاتيح الذكاء الاصطناعي.</p>
    </div>
    <aside class="pg-devcard" aria-label="معلومات سريعة"><div class="ticket-card">
      <div class="pg-devcard__head"><p class="pg-devcard__title display-ar">بطاقة سريعة</p></div>
      <dl class="rows">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
    </div></aside>
  </div>
</section>

<section class="section" aria-labelledby="ar-focus">
  <div class="container">
    <div class="pg-head"><h2 id="ar-focus" class="display display--l display-ar">في ماذا أتخصص؟</h2></div>
    <ul class="grid grid--3" role="list">${focus.map((f) => html`<li class="pg-cap"><h3 class="h3">${f.t}</h3><p class="muted">${f.d}</p><a class="link-arrow" href="${f.href}">${f.label}</a></li>`)}</ul>
  </div>
</section>

<section class="section section--paper" aria-labelledby="ar-proof">
  <div class="container"><div class="pg-service">
    <div class="pg-service__main"><h2 id="ar-proof" class="pg-service__title">أعمال تقدر تفتحها</h2><p class="pg-service__intro">كل مشروع له صفحة توضح ماذا يفعل ودوري فيه بالضبط، لأن بعضها عمل فريق كامل.</p></div>
    <div class="pg-service__side"><div class="pg-proj-list" lang="en" dir="ltr">${['alreef', 'teslla-study', 'etqan'].map((p) => projectLink(p))}</div></div>
  </div></div>
</section>

<section class="cta-band" aria-label="ابدأ مشروعك"><div class="container">
  <p class="cta-band__title display-ar">عندك شغل عايز تنظّمه؟</p>
  <div class="btn-row"><a class="btn btn--dark" href="${links.whatsapp('أهلًا إسلام، عايز أناقش مشروع.')}" target="_blank" rel="noopener">راسلني على واتساب</a><a class="btn" href="${links.email}">${site.email}</a></div>
</div></section>`,
});
