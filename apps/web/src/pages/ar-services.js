import { html } from '../lib/html.js';
import { abs, breadcrumbLd, personId, websiteId } from '../lib/seo.js';
import { site, links } from '../data/site.js';
import { articlesIn } from '../data/articles.js';
import { crumbs, projectLink } from '../templates/partials.js';

/* /ar/services/<slug>/: one Arabic page per service people search for by name. Written in Arabic, not translated. */

const countries = ['مصر', 'السعودية', 'الإمارات', 'الكويت', 'قطر', 'البحرين', 'عُمان'];

export const arServices = [
  {
    slug: 'custom-software', type: 'web', name: 'برمجة سيستم ERP أو CRM خاص',
    title: 'مطوّر أنظمة ERP وCRM خاصة للشركات | إسلام بدران',
    description: 'برمجة سيستم ERP أو CRM خاص لشركتك في مصر والخليج: مخازن وطلبات وعملاء وتقارير، ومعها الذكاء الاصطناعي. ومتى يكفيك برنامج جاهز.',
    h1: ['سيستم ', 'خاص', ' بطريقة شغلك'],
    lead: 'أبني لشركتك نظام ERP أو CRM على مقاسها: برنامج واحد على المتصفح بدل ملفات الإكسل وجروبات الواتساب: الطلبات والمخزن والعملاء والتقارير في مكان واحد، وكل موظف يرى ما يخصه فقط.',
    ask: 'أهلًا إسلام، عايز أسأل عن سيستم خاص لشركتي.',
    signs: [
      'نفس الملف عندك منه أكثر من نسخة، ولا أحد متأكد أيها الصحيح.',
      'المخزن يقول رقمًا والمبيعات تقول رقمًا مختلفًا.',
      'الشغل يتعطل لو غاب شخص واحد يفهم المعادلات.',
      'البرنامج الجاهز يجبرك على خطوات لا تشبه شغلك.',
      'بياناتك موزعة على برامج لا تتكلم مع بعضها.',
    ],
    parts: [
      { t: 'المخازن والأصناف', d: 'كميات وحركات وتواريخ صلاحية. الطلب يحجز الكمية، حتى لا تُباع نفس القطعة مرتين.' },
      { t: 'العملاء والمتابعة (CRM)', d: 'من أول استفسار حتى التسليم، مع سجل لكل عميل ومن تعامل معه وما الخطوة التالية.' },
      { t: 'الصلاحيات والسجل', d: 'كل موظف يرى ما يخصه، وتعرف من غيّر ماذا ومتى.' },
      { t: 'التقارير', d: 'التقرير الذي تفتحه كل صباح لتأخذ قرارًا، وليس عشرين تقريرًا لا يفتحها أحد.' },
      { t: 'الربط', d: 'مع متجرك أو الدفع أو الشحن أو برنامج الحسابات، بشرط أن يوفر الطرف الآخر API.' },
      { t: 'مساعد ذكاء اصطناعي', d: 'اختياري: يجاوب من بيانات السيستم حسب صلاحية من يسأله، ولا يغيّر شيئًا بدون موافقة موظف.' },
    ],
    not: 'لو شخص واحد يستخدم الملف، أو طريقة الشغل تتغير كل أسبوع، فابقَ على الإكسل الآن. ولو تحتاج حسابات عامة فقط، فالبرامج الجاهزة أرخص وأسرع. سأقول لك ذلك في أول مكالمة.',
    faq: [
      { q: 'ما الفرق بين ERP وCRM؟', a: 'الـ ERP يدير ما يحدث داخل الشركة: المخزون والطلبات والمشتريات والتقارير. والـ CRM يدير علاقتك بالعميل: من سأل، ومن تابعه، وأين وصل. شركات كثيرة تحتاج جزءًا من كل واحد، وليس النظامين كاملين.' },
      { q: 'ما خبرتك في أنظمة الـ ERP؟', a: 'بنيت متجر الريف مع لوحة تدير المخزون والطلبات والعروض، وأعمل الآن على صيدليتك، وهو نظام ERP لسلاسل الصيدليات تحت التطوير.' },
      { q: 'كم يكلف بناء سيستم خاص؟', a: 'السعر يتحدد بعدد العمليات والأدوار، والربط مع أنظمة أخرى، وحالة بياناتك الحالية. بعد مكالمة قصيرة تستلم عرضًا مكتوبًا فيه ما سيُبنى في النسخة الأولى وتكلفته. وأكبر توفير يأتي من البدء بعملية واحدة.' },
      { q: 'كم يستغرق التنفيذ؟', a: 'يعتمد على النطاق. نبدأ بأصغر نسخة تشتغل بها فعلًا، وتجرب أجزاء منها أولًا بأول، بدل أن تنتظر السيستم كله.' },
      { q: 'هل تنقل بياناتي من الإكسل؟', a: 'نعم، بعد تنظيفها. نفس العميل المكتوب بثلاث طرق يجب أن يصبح عميلًا واحدًا قبل النقل، وإلا انتقلت الفوضى معه.' },
      { q: 'من يملك الكود والبيانات؟', a: 'اسأل هذا السؤال لأي مبرمج قبل التوقيع، واكتب الإجابة في العقد: ملكية الكود، وطريقة استخراج بياناتك، ومكان النسخ الاحتياطية.' },
      { q: 'هل تكمل مشروعًا بدأه مبرمج آخر؟', a: 'ممكن، بعد مراجعة الكود أولًا. بعد المراجعة أقول لك هل الأوفر أن نكمل عليه أم نعيد بناء جزء منه.' },
      { q: 'هل تعمل مع شركات في الخليج؟', a: 'نعم، عن بُعد من مصر. المتابعة بالمكالمات وواتساب، وترى التقدم في نسخ تفتحها بنفسك.' },
    ],
    projects: ['alreef', 'etqan-tutor', 'etqan'], related: ['excel-to-system', 'uae-e-invoicing-2027'],
  },
  {
    slug: 'whatsapp-ai', type: 'ai', name: 'شات بوت واتساب بالذكاء الاصطناعي',
    title: 'شات بوت واتساب بالذكاء الاصطناعي لشركتك | إسلام بدران',
    description: 'شات بوت واتساب بالعربي يرد من معلومات شركتك، ويعترف عندما لا يعرف، ويحوّل المحادثة لموظف. كيف يعمل، وما رسوم واتساب، ومتى لا تحتاجه.',
    h1: ['شات بوت واتساب ', 'لا يخترع', ' إجابات'],
    lead: 'مساعد يرد على عملائك في واتساب من معلومات شركتك فقط. يسأل لو السؤال ناقص، ويعترف عندما لا يعرف، ويسلّم المحادثة لموظف في الحالات الحساسة.',
    ask: 'أهلًا إسلام، عايز أسأل عن شات بوت واتساب لشركتي.',
    signs: [
      'نفس الأسئلة تتكرر كل يوم: السعر، والمواعيد، والتوصيل.',
      'العميل يكتب بالليل ويستلم الرد في اليوم التالي.',
      'كل موظف يرد بمعلومة مختلفة.',
      'أسئلة العملاء التي بلا إجابة تضيع ولا يراجعها أحد.',
    ],
    parts: [
      { t: 'يرد من بياناتك', d: 'يبحث أولًا في ملفاتك وصفحاتك، ثم يصوغ الرد منها. هذا الأسلوب اسمه RAG.' },
      { t: 'يقول "لا أعرف"', d: 'السؤال الذي لا إجابة له يُسجَّل لفريقك. تكتب الإجابة مرة واحدة ويستخدمها بعد ذلك.' },
      { t: 'يحوّل لإنسان', d: 'في الشكاوى والفلوس، وعندما يطلب العميل ذلك. ومعه المحادثة كاملة.' },
      { t: 'يفهم العامية', d: 'العميل يكتب كما يتكلم، بالعربي أو الإنجليزي. نختبره على رسائل حقيقية من عملائك قبل التشغيل.' },
      { t: 'مربوط بأنظمتك', d: 'حالة الطلب أو الموعد من نظامك مباشرة، لو كان النظام يوفر API.' },
      { t: 'زر إيقاف', d: 'توقفه فورًا وترد بنفسك، وتراجع ما كتبه في أي وقت.' },
    ],
    not: 'لو يصلك عدد قليل من الرسائل يوميًا، فالرد بنفسك أسرع وأصدق. ولو المشكلة أن الطلبات تضيع بين الموظفين، فأنت تحتاج سيستم متابعة قبل البوت.',
    faq: [
      { q: 'هل يحتاج واتساب API أم يعمل على رقمي العادي؟', a: 'يحتاج واتساب للأعمال من خلال الـ API الرسمي من Meta. الأدوات غير الرسمية التي تعمل على رقم عادي تخالف شروط واتساب، وقد يُوقف رقمك.' },
      { q: 'ما هي رسوم التشغيل؟', a: 'ثلاثة بنود: رسوم رسائل واتساب من Meta وتختلف حسب بلد العميل ونوع الرسالة، ورسوم نموذج الذكاء الاصطناعي حسب الاستخدام، والاستضافة. نحسبها على عدد رسائلك قبل أن تبدأ.' },
      { q: 'هل يمكن أن يعطي العميل معلومة خطأ؟', a: 'الاحتمال موجود في أي نظام ذكاء اصطناعي. نقلله بأن يرد من بياناتك وحدها، وبمنعه من مواضيع محددة، وباختباره على أسئلة لا إجابة لها قبل التشغيل.' },
      { q: 'ما الفرق بينه وبين بوت القوائم؟', a: 'بوت القوائم يعرض "اضغط 1 للأسعار"، وهو أرخص ويكفي لو كانت الأسئلة قليلة وثابتة. بوت الذكاء الاصطناعي يفهم السؤال المكتوب بطريقة العميل.' },
      { q: 'ماذا أجهّز قبل أن نبدأ؟', a: 'أكثر 30 سؤالًا تتكرر عندك، والإجابة المعتمدة لكل سؤال، وقائمة بما لا يرد عليه البوت، واسم الموظف الذي يستلم المحادثات المحوّلة.' },
      { q: 'هل عندك تجربة سابقة في هذا؟', a: 'اشتغلت مع فريق ETQAN على click.ai، وهي منصة شات بوت تخدم أكثر من شركة وتعمل على واتساب. وكتبت ما تعلمناه في المقالات أسفل الصفحة.' },
    ],
    projects: ['agentopia', 'etqan'], related: ['ai-employee-whatsapp', 'ai-api-keys-promptlayer-breach'],
  },
];

export const arServicePath = (slug) => `/ar/services/${slug}/`;

function servicePage(s) {
  const path = arServicePath(s.slug);
  const trail = [{ name: 'الرئيسية', path: '/ar/' }, { name: s.name, path }];
  const others = arServices.filter((o) => o !== s);
  const related = s.related.map((slug) => {
    const a = articlesIn('ar').find((x) => x.slug === slug);
    if (!a) throw new Error(`${path}: unknown article "${slug}"`);
    return a;
  });
  return {
    path, lang: 'ar', fullTitle: true, priority: 0.9, title: s.title, description: s.description,
    styles: ['pages.css'], bodyClass: 'page-ar', imageAlt: 'إسلام بدران، مهندس برمجيات',
    jsonLd: [
      { '@type': 'WebPage', '@id': `${abs(path)}#page`, url: abs(path), name: s.name, description: s.description, inLanguage: 'ar', isPartOf: { '@id': websiteId }, mainEntity: { '@id': `${abs(path)}#service` } },
      { '@type': 'Service', '@id': `${abs(path)}#service`, name: s.name, description: s.lead, url: abs(path), provider: { '@id': personId }, areaServed: countries.map((name) => ({ '@type': 'Country', name })), availableLanguage: ['ar', 'en'] },
      breadcrumbLd(trail),
    ],
    body: html`
<section class="page-hero container">
  ${crumbs(trail)}
  <h1 class="display display--xl display-ar">${s.h1[0]}<span class="script">${s.h1[1]}</span>${s.h1[2]}</h1>
  <p class="lead">${s.lead}</p>
  <div class="btn-row pg-hero-cta">
    <a class="btn btn--light" href="${links.whatsapp(s.ask)}" target="_blank" rel="noopener">راسلني على واتساب</a>
    <a class="btn btn--ghost" href="/contact/?type=${s.type}#brief">ابعت تفاصيل المشروع</a>
  </div>
</section>

<section class="section section--paper" aria-labelledby="signs">
  <div class="container">
    <div class="pg-service">
      <div class="pg-service__main">
        <h2 id="signs" class="pg-service__title">متى تحتاجه؟</h2>
        <ul class="pg-checks pg-checks--lg">${s.signs.map((x) => html`<li>${x}</li>`)}</ul>
      </div>
      <div class="pg-service__side"><h2 class="pg-label">ومتى لا تحتاجه؟</h2><p class="pg-service__who">${s.not}</p></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="parts">
  <div class="container">
    <div class="pg-head"><h2 id="parts" class="display display--l display-ar">ماذا يشمل؟</h2></div>
    <ul class="grid grid--3" role="list">${s.parts.map((p) => html`<li class="pg-cap"><h3 class="h3">${p.t}</h3><p class="muted">${p.d}</p></li>`)}</ul>
  </div>
</section>

<section class="section section--deep" id="faq" aria-labelledby="faq-title">
  <div class="container pg-faq-wrap">
    <div class="pg-head"><h2 id="faq-title" class="display display--l display-ar">أسئلة متكررة</h2></div>
    <div class="pg-faq">${s.faq.map((f, i) => html`<details class="pg-faq__item"${i === 0 ? ' open' : ''}><summary><h3 class="pg-faq__q">${f.q}</h3><span class="pg-faq__icon" aria-hidden="true"></span></summary><div class="pg-faq__a"><p>${f.a}</p></div></details>`)}</div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="more">
  <div class="container">
    <div class="pg-service">
      <div class="pg-service__main">
        <h2 id="more" class="pg-service__title">اقرأ قبل أن تقرر</h2>
        <ul class="pg-checks pg-checks--lg">
          ${related.map((a) => html`<li><a href="${a.path}">${a.title}</a></li>`)}
          ${others.map((o) => html`<li>خدمة أخرى: <a href="${arServicePath(o.slug)}">${o.name}</a></li>`)}
        </ul>
      </div>
      <div class="pg-service__side"><h2 class="pg-label">من الأعمال</h2><div class="pg-proj-list" lang="en" dir="ltr">${s.projects.map((p) => projectLink(p))}</div></div>
    </div>
  </div>
</section>

<section class="cta-band" aria-label="ابدأ مشروعك">
  <div class="container">
    <p class="cta-band__title display-ar">احكيلي شغلك ماشي إزاي</p>
    <div class="btn-row"><a class="btn btn--dark" href="${links.whatsapp(s.ask)}" target="_blank" rel="noopener">راسلني على واتساب</a><a class="btn" href="${links.email}">${site.email}</a></div>
  </div>
</section>`,
  };
}

export default () => arServices.map(servicePage);
