import { erpAlternates } from '../lib/i18n.js';
import { servicePage } from '../templates/service-page.js';

/* /services/custom-erp-crm/: the English pair of /ar/services/custom-software/. */

const text = {
  countries: ['Egypt', 'Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Qatar', 'Bahrain', 'Oman'],
  trail: [{ name: 'Home', path: '/' }, { name: 'Services', path: '/services/' }],
  message: 'Message on WhatsApp', brief: 'Send a project brief', when: 'When you need one', whenNot: 'When you don’t', parts: 'What it can include',
  faq: 'Common questions', read: 'Read before you decide', other: 'Also: ', work: 'Related work', start: 'Start a project', cta: 'Tell me how your business runs.',
};

const service = {
  type: 'web', updated: '2027-01-01', name: 'Custom ERP & CRM development',
  title: 'Custom ERP & CRM Developer in Egypt & the Gulf | Islam Badran',
  description: 'Custom ERP and CRM systems for companies in Egypt and the Gulf: stock, orders, customers and reports, with AI where it helps. And when to buy instead.',
  h1: ['ERP and CRM ', 'built around', ' your work'],
  lead: 'I build ERP and CRM systems that fit how your company already works: stock, orders, customers and reports in one web app, in Arabic and English, where each person sees only what they need.',
  ask: 'Hi Islam, I’d like to ask about a custom system for my company.',
  signs: [
    'There are several copies of the same spreadsheet, and nobody is sure which is right.',
    'The warehouse has one number and sales has another.',
    'Work stops when the one person who understands the formulas is away.',
    'Your current software forces steps that don’t match how you work.',
    'Your data sits in tools that don’t talk to each other.',
  ],
  parts: [
    { t: 'Stock and warehouses', d: 'Quantities, movements and expiry dates. An order reserves its units, so the same item is not sold twice.' },
    { t: 'Customers and follow-up (CRM)', d: 'From first enquiry to delivery, with a history for each customer and a clear next step.' },
    { t: 'Permissions and history', d: 'Each person sees their part, and you can check who changed what, and when.' },
    { t: 'Reports', d: 'The one report you open every morning to make a decision, not twenty that nobody reads.' },
    { t: 'Integrations', d: 'Your store, payments, shipping or accounting software, as long as the other side has an API.' },
    { t: 'An AI assistant', d: 'Optional. It answers from the system’s data within the asker’s permissions, and changes nothing without a person’s approval.' },
  ],
  not: 'If one person uses the spreadsheet, or the process still changes every week, stay with the spreadsheet for now. If you only need general accounting, off-the-shelf software is cheaper and faster. I will tell you so on the first call.',
  faq: [
    { q: 'Should I buy an ERP or build one?', a: 'Buy when your process is common: accounting, payroll, simple stock. Build when the way you work is what makes you different, or when you would pay for a large product and use a small part of it. Often the answer is both: keep the accounting software and build the part it can’t do.' },
    { q: 'What have you built in this area?', a: 'I built the online store Alreef with a dashboard for its stock, orders and offers. I am now building Saydaliatak, an ERP for pharmacy chains with a point of sale that keeps selling offline. It is still in development.' },
    { q: 'What is the difference between ERP and CRM?', a: 'An ERP runs what happens inside the company: stock, orders, purchasing and reports. A CRM runs the relationship with the customer: who asked, who followed up and where it stands. Many companies need part of each, not two full systems.' },
    { q: 'Can AI work with my ERP data?', a: 'Yes, within limits. It is good at finding and summarising: which items are running out, what a customer ordered last time. Prices, stock changes and payments should still need a person to approve them. The data has to be clean first.' },
    { q: 'How much does a custom system cost?', a: 'It depends on how many processes and roles it covers, what it connects to and the state of your current data. After a short call you get a written proposal with the scope and cost of the first version. Starting with one process saves the most.' },
    { q: 'Can you move our data from Excel?', a: 'Yes, after cleaning it. A customer written three different ways has to become one customer before the move, or the mess moves too.' },
    { q: 'Do you work with companies in the Gulf?', a: 'Yes, remotely from Egypt. We talk by call and WhatsApp, and you follow progress in working versions you open yourself.' },
  ],
  projects: ['alreef', 'etqan-tutor', 'etqan'], demo: { path: '/demos/erp-assistant/', label: 'Try the ERP assistant demo' }, related: ['custom-or-ready-made-erp', 'uae-e-invoicing-2027', 'ai-erp-data-permissions', 'stock-reservations-expiry-dates', 'postgres-row-level-security-fail-closed'],
};

export default () => servicePage({
  s: service, text, lang: 'en', path: '/services/custom-erp-crm/', alternates: erpAlternates,
  others: [{ name: 'every service I offer', path: '/services/' }],
});
