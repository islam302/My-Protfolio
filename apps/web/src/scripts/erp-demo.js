/*
 * /demos/erp-assistant/: an assistant over sample ERP data, all in the browser.
 *
 * `ask` picks a tool from the question with plain rules (no language model), then `callTool`
 * checks the role before anything runs. Writes only create a request: `decide` applies it, and
 * only for a role that may approve. The page UI is at the bottom and starts only in a browser,
 * so the logic is tested in Node (test/erp-demo.test.js).
 */

export const freshState = () => ({
  products: [
    { sku: 'HNY-250', name: { en: 'Clover honey 250 g', ar: 'عسل برسيم 250 جم' }, words: ['honey', 'عسل'], onHand: 14, held: 9, reorderAt: 20, cost: 70, price: 110, days: 210 },
    { sku: 'OIL-500', name: { en: 'Olive oil 500 ml', ar: 'زيت زيتون 500 مل' }, words: ['olive', 'oil', 'زيت'], onHand: 62, held: 12, reorderAt: 25, cost: 140, price: 195, days: 24 },
    { sku: 'DTE-1K', name: { en: 'Dates 1 kg', ar: 'تمر 1 كجم' }, words: ['dates', 'date', 'تمر'], onHand: 40, held: 4, reorderAt: 30, cost: 55, price: 85, days: 95 },
    { sku: 'TAH-400', name: { en: 'Tahini 400 g', ar: 'طحينة 400 جم' }, words: ['tahini', 'طحينه'], onHand: 8, held: 0, reorderAt: 15, cost: 48, price: 72, days: 12 },
  ],
  requests: [],
  log: [],
});

/** What each tool needs. `write` tools never change data themselves. */
export const tools = {
  low_stock: { roles: ['sales', 'stock', 'manager'] },
  expiring: { roles: ['sales', 'stock', 'manager'] },
  stock_of: { roles: ['sales', 'stock', 'manager'] },
  profit: { roles: ['manager'] },
  set_price: { roles: ['sales', 'manager'], write: true },
  receive_stock: { roles: ['stock', 'manager'], write: true },
};
export const approvers = ['manager'];
const free = (p) => p.onHand - p.held;

/** Lower case, Arabic digits to Latin, and one spelling for the letters people mix up. */
export const normalize = (s) =>
  String(s).toLowerCase().replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

/** Question -> { tool, args }. This is the part a language model does in a real system. */
export function pickTool(state, question) {
  const q = normalize(question);
  const tokens = q.split(/[^\p{L}\p{N}.]+/u).filter(Boolean);
  const product = state.products.find((p) => p.words.some((w) => tokens.some((t) => t === w || t === `ال${w}` || t === `لل${w}`)));
  const amount = tokens.map(Number).find((n) => Number.isFinite(n) && n > 0);
  const has = (re) => re.test(q);
  if (has(/profit|margin|cost|ربح|مكسب|تكلف/)) return { tool: 'profit', args: {} };
  if (has(/price|سعر/) && product && amount) return { tool: 'set_price', args: { sku: product.sku, price: amount } };
  if (has(/\badd\b|receive|زود|ضيف|اضف|استلم|وصل/) && product && amount) return { tool: 'receive_stock', args: { sku: product.sku, quantity: amount } };
  if (has(/expir|صلاحي|هينتهي|تنتهي/)) return { tool: 'expiring', args: { days: 30 } };
  if (has(/low|run(ning)? out|reorder|short|ناقص|هيخلص|يخلص|قرب|اطلب/) && !product) return { tool: 'low_stock', args: {} };
  if (product) return { tool: 'stock_of', args: { sku: product.sku } };
  return null;
}

/** The gate. It knows the role and the arguments, and never sees the text of the question. */
export function callTool(state, role, tool, args) {
  const rule = Object.hasOwn(tools, tool) ? tools[tool] : null;
  const product = args.sku && state.products.find((p) => p.sku === args.sku);
  const done = (status, extra = {}) => {
    state.log.push({ role, tool, args, status });
    return { status, tool, args, product, ...extra };
  };
  if (!rule || (args.sku && !product)) return done('invalid');
  if (!rule.roles.includes(role)) return done('denied');
  if (rule.write) {
    const n = tool === 'set_price' ? args.price : args.quantity;
    if (!Number.isFinite(n) || n <= 0 || n > 10_000 || (tool === 'receive_stock' && !Number.isInteger(n))) return done('invalid');
    if (tool === 'set_price' && n < product.cost) return done('refused');
    const request = { id: state.requests.length + 1, by: role, tool, args, status: 'waiting' };
    state.requests.push(request);
    return done('waiting', { request });
  }
  const rows = {
    low_stock: () => state.products.filter((p) => free(p) < p.reorderAt).map((p) => ({ p, free: free(p) })),
    expiring: () => state.products.filter((p) => p.days <= args.days).map((p) => ({ p, days: p.days })),
    stock_of: () => [{ p: product, free: free(product), onHand: product.onHand, held: product.held }],
    profit: () => state.products.map((p) => ({ p, profit: p.price - p.cost })),
  }[tool]();
  return done('ok', { rows });
}

export function ask(state, role, question) {
  const pick = pickTool(state, question);
  if (!pick) { state.log.push({ role, tool: null, args: {}, status: 'unknown' }); return { status: 'unknown' }; }
  return callTool(state, role, pick.tool, pick.args);
}

/** Approve or reject a waiting request. The role is checked here again, and a request is settled once. */
export function decide(state, role, id, approve) {
  const r = state.requests.find((x) => x.id === id);
  if (!approvers.includes(role) || !r || r.status !== 'waiting') return false;
  const p = state.products.find((x) => x.sku === r.args.sku);
  if (approve && r.tool === 'set_price') p.price = r.args.price;
  if (approve && r.tool === 'receive_stock') p.onHand += r.args.quantity;
  r.status = approve ? 'approved' : 'rejected';
  state.log.push({ role, tool: r.tool, args: r.args, status: r.status });
  return true;
}

/* ---------- page ---------- */
const words = {
  en: {
    money: (n) => `EGP ${n}`, unknown: 'I don’t know. I can answer about stock, expiry dates and profit, or prepare a price change or a delivery for approval.',
    denied: 'Your role can’t see or do that.', invalid: 'That request isn’t valid, so nothing was prepared.', refused: 'Refused: the new price is below what the product costs.',
    waiting: 'Prepared, not applied. A manager has to approve it.', none: 'Nothing matches.',
    low_stock: (r) => `${r.p.name.en}: ${r.free} free, reorder at ${r.p.reorderAt}`, expiring: (r) => `${r.p.name.en}: expires in ${r.days} days`,
    stock_of: (r) => `${r.p.name.en}: ${r.free} free to sell (${r.onHand} on the shelf, ${r.held} held for orders)`, profit: (r) => `${r.p.name.en}: EGP ${r.profit} per unit`,
    set_price: (p, a) => `${p.name.en}: price ${p.price} → ${a.price}`, receive_stock: (p, a) => `${p.name.en}: add ${a.quantity} units`,
    approve: 'Approve', reject: 'Reject', noRequests: 'No requests yet.', noLog: 'Nothing has run yet.', onlyManager: 'Switch to Manager to decide.',
    roles: { sales: 'Sales', stock: 'Warehouse', manager: 'Manager' }, check: 'Permission check',
    status: { ok: 'allowed', denied: 'denied', invalid: 'invalid', refused: 'refused', waiting: 'waiting for approval', approved: 'approved', rejected: 'rejected', unknown: 'no tool matched' },
  },
  ar: {
    money: (n) => `${n} ج.م`, unknown: 'لا أعرف. أقدر أجاوب عن المخزون والصلاحية والربح، أو أجهّز تغيير سعر أو استلام بضاعة للموافقة.',
    denied: 'دورك لا يسمح برؤية هذا أو تنفيذه.', invalid: 'الطلب غير صالح، فلم أجهّز شيئًا.', refused: 'مرفوض: السعر الجديد أقل من تكلفة المنتج.',
    waiting: 'جهّزته ولم أنفذه. لازم المدير يوافق.', none: 'لا يوجد شيء مطابق.',
    low_stock: (r) => `${r.p.name.ar}: المتاح ${r.free}، وحد الطلب ${r.p.reorderAt}`, expiring: (r) => `${r.p.name.ar}: باقي على انتهاء الصلاحية ${r.days} يوم`,
    stock_of: (r) => `${r.p.name.ar}: المتاح للبيع ${r.free} (على الرف ${r.onHand}، ومحجوز ${r.held})`, profit: (r) => `${r.p.name.ar}: ربح القطعة ${r.profit} ج.م`,
    set_price: (p, a) => `${p.name.ar}: السعر من ${p.price} إلى ${a.price}`, receive_stock: (p, a) => `${p.name.ar}: إضافة ${a.quantity} قطعة`,
    approve: 'موافقة', reject: 'رفض', noRequests: 'لا توجد طلبات بعد.', noLog: 'لم يُنفَّذ شيء بعد.', onlyManager: 'اختر دور المدير لتقرر.',
    roles: { sales: 'مبيعات', stock: 'مخزن', manager: 'مدير' }, check: 'فحص الصلاحية',
    status: { ok: 'مسموح', denied: 'ممنوع', invalid: 'غير صالح', refused: 'مرفوض', waiting: 'ينتظر الموافقة', approved: 'تمت الموافقة', rejected: 'رُفض', unknown: 'لا توجد أداة مناسبة' },
  },
};

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

function start(root) {
  const lang = document.documentElement.lang === 'ar' ? 'ar' : 'en';
  const t = words[lang];
  const $ = (name) => root.querySelector(`[data-demo="${name}"]`);
  let state = freshState();
  const role = () => root.querySelector('input[name="role"]:checked').value;
  const code = (s) => el('code', { dir: 'ltr', textContent: s });
  const call = (tool, args) => `${tool || '—'}(${Object.values(args).join(', ')})`;

  const render = () => {
    $('stock').replaceChildren(...state.products.map((p) => el('tr', {},
      el('th', { scope: 'row', textContent: p.name[lang] }), el('td', { textContent: String(p.onHand) }), el('td', { textContent: String(p.held) }),
      el('td', { textContent: String(free(p)) }), el('td', { textContent: t.money(p.price) }))));
    const manager = approvers.includes(role());
    $('requests').replaceChildren(...(state.requests.length ? [...state.requests].reverse().map((r) => {
      const p = state.products.find((x) => x.sku === r.args.sku);
      const item = el('li', {}, el('p', { textContent: r.text ||= t[r.tool](p, r.args) }), el('p', { className: 'erp-note', textContent: `${t.roles[r.by]} · ${t.status[r.status]}` }));
      if (r.status !== 'waiting') return item;
      if (!manager) { item.append(el('p', { className: 'erp-note', textContent: t.onlyManager })); return item; }
      const button = (label, ok, cls) => el('button', { type: 'button', className: `btn ${cls}`, textContent: label, onclick: () => { decide(state, role(), r.id, ok); render(); $('requests').focus(); } });
      item.append(el('div', { className: 'btn-row' }, button(t.approve, true, 'btn--dark'), button(t.reject, false, '')));
      return item;
    }) : [el('li', { className: 'erp-note', textContent: t.noRequests })]));
    $('log').replaceChildren(...(state.log.length ? state.log.slice(-6).reverse().map((l) => el('li', {}, code(call(l.tool, l.args)), ` ${t.roles[l.role]} · ${t.status[l.status]}`)) : [el('li', { textContent: t.noLog })]));
  };

  const submit = (question) => {
    const q = question.trim();
    if (!q) return;
    const res = ask(state, role(), q);
    const answer = el('div', { className: `erp-answer erp-answer--${res.status}` });
    if (res.status === 'ok') answer.append(res.rows.length ? el('ul', {}, ...res.rows.map((r) => el('li', { textContent: t[res.tool](r) }))) : el('p', { textContent: t.none }));
    else answer.append(el('p', { textContent: t[res.status] }));
    if (res.tool) answer.append(el('p', { className: 'erp-note' }, code(call(res.tool, res.args)), ` ${t.check}: ${t.status[res.status]}`));
    $('chat').replaceChildren(el('p', { className: 'erp-question', dir: 'auto', textContent: q }), answer);
    render();
  };

  $('form').addEventListener('submit', (e) => { e.preventDefault(); submit($('input').value); $('input').value = ''; });
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) submit(b.dataset.ask); });
  root.addEventListener('change', (e) => { if (e.target.name === 'role') render(); });
  $('reset').addEventListener('click', () => { state = freshState(); $('chat').replaceChildren(); render(); });
  render();
  root.hidden = false;
}

const root = typeof document === 'undefined' ? null : document.getElementById('erp-demo');
if (root) start(root);
