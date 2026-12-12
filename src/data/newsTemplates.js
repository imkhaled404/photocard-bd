// Complete catalog of ALL 12 categories & 180+ Bangla News Card Templates
// Mirrors every single category and template family from photocardbd.com/news-card/templates

import { SAMPLE_IMAGES } from '../assets/samples';

export const NEWS_CATEGORIES = [
  { id: 'all', name: 'সব টেমপ্লেট', icon: 'LayoutGrid' },
  { id: 'breaking', name: 'ব্রেকিং নিউজ', icon: 'Zap' },
  { id: 'condolence', name: 'শোক সংবাদ', icon: 'HeartHandshake' },
  { id: 'quote', name: 'উক্তি কার্ড', icon: 'Quote' },
  { id: 'sports', name: 'খেলার খবর', icon: 'Trophy' },
  { id: 'politics', name: 'রাজনীতি ও নির্বাচন', icon: 'Landmark' },
  { id: 'birthday', name: 'জন্মদিন ও অভিনন্দন', icon: 'Cake' },
  { id: 'poll', name: 'পোল কার্ড', icon: 'BarChart2' },
  { id: 'text-only', name: 'ছবি ছাড়া কার্ড', icon: 'FileText' },
  { id: 'tv', name: 'টিভি চ্যানেল স্টাইল', icon: 'Tv' },
  { id: 'newspaper', name: 'পত্রিকা স্টাইল', icon: 'Newspaper' },
  { id: 'portal', name: 'অনলাইন পোর্টাল', icon: 'Globe' },
  { id: 'special', name: 'বিশেষ ঘোষণা', icon: 'Megaphone' },
];

const resolveSample = (val) => {
  if (!val || val === '/samples/news-dhaka.jpg') return SAMPLE_IMAGES.dhaka;
  if (val === '/samples/portrait.jpg') return SAMPLE_IMAGES.portrait;
  if (val === '/samples/cricket.jpg') return SAMPLE_IMAGES.cricket;
  return val;
};

function makeTemplates(category, items) {
  return items.map((item, idx) => ({
    id: `${category}-${idx + 1}`,
    category,
    free: item.free ?? false,
    layout: item.layout || 'classic-bottom',
    bg: item.bg || '#0f172a',
    bg2: item.bg2 || item.bg || '#1e293b',
    panelBg: item.panelBg || '#ffffff',
    accent: item.accent || '#dc2626',
    highlight: item.highlight || '#facc15',
    textColor: item.textColor || '#ffffff',
    motif: item.motif || 'rings',
    badgeText: item.badgeText || '',
    noPhoto: item.noPhoto || false,
    ...item,
    sampleImg: resolveSample(item.sampleImg),
  }));
}

export const NEWS_TEMPLATES = [
  // 1. ব্রেকিং নিউজ (9 designs)
  ...makeTemplates('breaking', [
    { name: 'সেন্টার — ব্রেকিং', layout: 'center-breaking', bg: '#7f1d1d', bg2: '#dc2626', accent: '#dc2626', highlight: '#fde047', badgeText: 'ব্রেকিং নিউজ' },
    { name: 'ব্রেকিং ফ্ল্যাশ', layout: 'breaking-flash', bg: '#991b1b', bg2: '#111827', accent: '#ef4444', highlight: '#facc15', badgeText: 'BREAKING FLASH' },
    { name: 'নেভি ব্রেকিং', layout: 'tv-lower-third', bg: '#0c1f3d', bg2: '#1e3a8a', accent: '#dc2626', highlight: '#fde047', badgeText: 'ব্রেকিং নিউজ' },
    { name: 'ব্রেকিং ইনসেট', layout: 'inset-frame', bg: '#b91c1c', bg2: '#450a0a', accent: '#facc15', highlight: '#fef08a', badgeText: 'ব্রেকিং' },
    { name: 'ব্রেকিং লাল (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#b91c1c', bg2: '#7f1d1d', accent: '#facc15', highlight: '#fde047', badgeText: 'ব্রেকিং নিউজ', motif: 'spotlight' },
    { name: 'ব্রেকিং নাইট (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#090d16', bg2: '#1e293b', accent: '#ef4444', highlight: '#f87171', badgeText: 'ব্রেকিং নাইট', motif: 'rings' },
    { name: 'সদ্য পাওয়া (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#14532d', bg2: '#052e16', accent: '#facc15', highlight: '#fde047', badgeText: 'সদ্য পাওয়া', motif: 'sun' },
    { name: 'জরুরি সতর্কতা (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#78350f', bg2: '#451a03', accent: '#fbbf24', highlight: '#fef08a', badgeText: 'জরুরি সতর্কতা', motif: 'spotlight' },
    { name: 'সর্বশেষ — ফেড কার্ড', free: true, layout: 'full-fade', bg: '#0f172a', bg2: '#7f1d1d', accent: '#dc2626', highlight: '#fde047', badgeText: 'সর্বশেষ' },
  ]),

  // 2. শোক সংবাদ (8 designs)
  ...makeTemplates('condolence', [
    { name: 'শোক সংবাদ', free: true, layout: 'condolence', bg: '#111827', bg2: '#030712', accent: '#d4af37', highlight: '#fde68a', badgeText: 'ইন্না লিল্লাহি ওয়া ইন্না ইলাইহি রাজিউন', sampleImg: '/samples/portrait.jpg' },
    { name: 'শোক ক্লাসিক', free: true, layout: 'condolence-classic', bg: '#1c1917', bg2: '#0c0a09', accent: '#e5e7eb', highlight: '#f3f4f6', badgeText: 'শোক সংবাদ', sampleImg: '/samples/portrait.jpg' },
    { name: 'শোক সাদা', free: true, layout: 'condolence-light', bg: '#f8fafc', bg2: '#e2e8f0', panelBg: '#ffffff', textColor: '#0f172a', accent: '#111827', highlight: '#334155', badgeText: 'গভীর শোক ও শ্রদ্ধা', sampleImg: '/samples/portrait.jpg' },
    { name: 'শোক ফিতা', layout: 'condolence', bg: '#0f172a', bg2: '#1e293b', accent: '#94a3b8', highlight: '#f8fafc', badgeText: 'শোকাহত', sampleImg: '/samples/portrait.jpg' },
    { name: 'মৃত্যুবার্ষিকী', layout: 'condolence-classic', bg: '#18181b', bg2: '#27272a', accent: '#d4af37', highlight: '#fcd34d', badgeText: 'মৃত্যুবার্ষিকী', sampleImg: '/samples/portrait.jpg' },
    { name: 'শোকবার্তা', layout: 'condolence', bg: '#0b132b', bg2: '#1c2541', accent: '#cbd5e1', highlight: '#facc15', badgeText: 'শোকবার্তা', sampleImg: '/samples/portrait.jpg' },
    { name: 'শ্রদ্ধাঞ্জলি', layout: 'condolence-light', bg: '#f5f5f4', bg2: '#e7e5e4', textColor: '#1c1917', accent: '#292524', highlight: '#78716c', badgeText: 'বিনম্র শ্রদ্ধাঞ্জলি', sampleImg: '/samples/portrait.jpg' },
    { name: 'বিনম্র শ্রদ্ধা', free: true, layout: 'condolence', bg: '#141414', bg2: '#262626', accent: '#e2e8f0', highlight: '#fde047', badgeText: 'বিনম্র শ্রদ্ধা', sampleImg: '/samples/portrait.jpg' },
  ]),

  // 3. উক্তি কার্ড (12 designs)
  ...makeTemplates('quote', [
    { name: 'প্রিমিয়াম — উক্তি (সোনালি রিং)', layout: 'quote-ring', bg: '#0f172a', bg2: '#1e293b', accent: '#d4af37', highlight: '#fde047', badgeText: 'উক্তি', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি কার্ড', layout: 'quote-portrait', bg: '#064e3b', bg2: '#022c22', accent: '#34d399', highlight: '#fde047', badgeText: 'মন্তব্য', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি পোর্ট্রেট', layout: 'quote-portrait', bg: '#7f1d1d', bg2: '#450a0a', accent: '#f87171', highlight: '#fde047', badgeText: 'বিশেষ উক্তি', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি বোল্ড', layout: 'quote-bold', bg: '#111827', bg2: '#1f2937', accent: '#ef4444', highlight: '#facc15', badgeText: 'কথা', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি পেপার', layout: 'quote-paper', bg: '#faf7f0', bg2: '#f3ede0', textColor: '#111827', accent: '#b91c1c', highlight: '#b91c1c', badgeText: 'সম্পাদকীয় উক্তি', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি ইনসেট', layout: 'quote-ring', bg: '#1e3a5f', bg2: '#0f172a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'বক্তব্য', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি ফ্রেম', layout: 'quote-paper', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#007a52', highlight: '#007a52', badgeText: 'উক্তি', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি ফেড', layout: 'full-fade', bg: '#0f172a', bg2: '#312e81', accent: '#fbbf24', highlight: '#fde047', badgeText: '“ উক্তি ”', sampleImg: '/samples/portrait.jpg' },
    { name: 'টকশো অতিথি', layout: 'talkshow', bg: '#0f172a', bg2: '#1e3a8a', accent: '#ef4444', highlight: '#fde047', badgeText: 'আজকের টকশো', sampleImg: '/samples/portrait.jpg' },
    { name: 'টকশো আলাপ', layout: 'talkshow', bg: '#450a0a', bg2: '#111827', accent: '#facc15', highlight: '#fef08a', badgeText: 'সরাসরি আলোচনা', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি নোট', layout: 'quote-paper', bg: '#fffbeb', bg2: '#fef3c7', textColor: '#1c1917', accent: '#b45309', highlight: '#b45309', badgeText: 'নোট', sampleImg: '/samples/portrait.jpg' },
    { name: 'উক্তি প্যানেল', layout: 'quote-bold', bg: '#0c4a6e', bg2: '#082f49', accent: '#38bdf8', highlight: '#fde047', badgeText: 'মতামত', sampleImg: '/samples/portrait.jpg' },
  ]),

  // 4. খেলার খবর (6 designs)
  ...makeTemplates('sports', [
    { name: 'খেলার স্কোর', layout: 'sports-score', bg: '#064e3b', bg2: '#022c22', accent: '#10b981', highlight: '#fde047', badgeText: 'লাইভ স্কোর', sampleImg: '/samples/cricket.jpg' },
    { name: 'ক্রিকেট মাঠ (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#14532d', bg2: '#052e16', accent: '#4ade80', highlight: '#fde047', badgeText: 'ক্রিকেট আপডেট', motif: 'pitch' },
    { name: 'ফুটবল মাঠ (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#065f46', bg2: '#064e3b', accent: '#facc15', highlight: '#fde047', badgeText: 'ফুটবল নিউজ', motif: 'pitch' },
    { name: 'খেলা — বিষয় কার্ড', layout: 'topic-card', bg: '#047857', bg2: '#064e3b', accent: '#fbbf24', highlight: '#fde047', badgeText: 'খেলার খবর', sampleImg: '/samples/cricket.jpg' },
    { name: 'ক্রিকেট — বিষয় কার্ড', layout: 'sports-score', bg: '#0f172a', bg2: '#065f46', accent: '#ef4444', highlight: '#fde047', badgeText: 'বাংলাদেশ ক্রিকেট', sampleImg: '/samples/cricket.jpg' },
    { name: 'খেলা — ফেড কার্ড', layout: 'full-fade', bg: '#052e16', bg2: '#14532d', accent: '#22c55e', highlight: '#fde047', badgeText: 'খেলাধুলা', sampleImg: '/samples/cricket.jpg' },
  ]),

  // 5. রাজনীতি ও নির্বাচন (13 designs)
  ...makeTemplates('politics', [
    { name: 'নির্বাচনী ফলাফল', layout: 'sports-score', bg: '#0f172a', bg2: '#1e3a8a', accent: '#ef4444', highlight: '#fde047', badgeText: 'নির্বাচনী ফলাফল' },
    { name: 'মুখোমুখি', layout: 'comparison', bg: '#111827', bg2: '#7f1d1d', accent: '#facc15', highlight: '#fde047', badgeText: 'মুখোমুখি' },
    { name: 'অভিনন্দন — রাজনৈতিক', free: true, layout: 'celebration', bg: '#065f46', bg2: '#064e3b', accent: '#facc15', highlight: '#fef08a', badgeText: 'অভিনন্দন', sampleImg: '/samples/portrait.jpg' },
    { name: 'নবগঠিত কমিটি', layout: 'newspaper-classic', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#007a52', highlight: '#007a52', badgeText: 'নবগঠিত কমিটি' },
    { name: 'কর্মসূচি পোস্টার', layout: 'center-breaking', bg: '#064e3b', bg2: '#022c22', accent: '#facc15', highlight: '#fde047', badgeText: 'কর্মসূচি ঘোষণা' },
    { name: 'প্রতিবাদ পোস্টার', layout: 'breaking-flash', bg: '#7f1d1d', bg2: '#18181b', accent: '#ef4444', highlight: '#fde047', badgeText: 'প্রতিবাদ কর্মসূচি' },
    { name: 'মানববন্ধন / সমাবেশ', layout: 'inset-frame', bg: '#1e293b', bg2: '#0f172a', accent: '#dc2626', highlight: '#fde047', badgeText: 'সমাবেশ ও মানববন্ধন' },
    { name: 'রাজনীতি — সংসদ (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#1e293b', bg2: '#0f172a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'জাতীয় সংসদ', motif: 'parliament' },
    { name: 'রাজনীতি — বিষয় কার্ড', layout: 'topic-card', bg: '#1e3a5f', bg2: '#0f172a', accent: '#ef4444', highlight: '#fde047', badgeText: 'রাজনীতি' },
    { name: 'রাজনীতি — ফেড কার্ড', layout: 'full-fade', bg: '#0f172a', bg2: '#1e293b', accent: '#10b981', highlight: '#fde047', badgeText: 'রাজনৈতিক সংবাদ' },
    { name: 'নির্বাচন প্রচারণা', layout: 'tv-lower-third', bg: '#065f46', bg2: '#0f172a', accent: '#facc15', highlight: '#fde047', badgeText: 'নির্বাচন ২০২৭' },
    { name: 'দলীয় বিবৃতি', layout: 'newspaper-editorial', bg: '#fafaf9', bg2: '#f5f5f4', textColor: '#0f172a', accent: '#007a52', highlight: '#dc2626', badgeText: 'প্রেস বিজ্ঞপ্তি' },
    { name: 'জনসভা আপডেট', layout: 'portal-floating', bg: '#0f172a', bg2: '#7f1d1d', accent: '#ef4444', highlight: '#fde047', badgeText: 'জনসভা' },
  ]),

  // 6. জন্মদিন ও অভিনন্দন (7 designs)
  ...makeTemplates('birthday', [
    { name: 'জন্মদিন উৎসব', free: true, layout: 'celebration', bg: '#7c2d12', bg2: '#431407', accent: '#fbbf24', highlight: '#fef08a', badgeText: 'শুভ জন্মদিন', sampleImg: '/samples/portrait.jpg' },
    { name: 'জন্মদিন — সম্মাননা', layout: 'quote-ring', bg: '#0f172a', bg2: '#1e3a5f', accent: '#d4af37', highlight: '#fde68a', badgeText: 'জন্মদিনের শুভেচ্ছা', sampleImg: '/samples/portrait.jpg' },
    { name: 'জন্মদিন — তারকা', layout: 'celebration', bg: '#1e1b4b', bg2: '#312e81', accent: '#f472b6', highlight: '#fde047', badgeText: 'হ্যাপি বার্থডে', sampleImg: '/samples/portrait.jpg' },
    { name: 'জন্মবার্ষিকী', layout: 'condolence-classic', bg: '#1c1917', bg2: '#292524', accent: '#f59e0b', highlight: '#fde68a', badgeText: 'জন্মবার্ষিকী', sampleImg: '/samples/portrait.jpg' },
    { name: 'অভিনন্দন', free: true, layout: 'celebration', bg: '#065f46', bg2: '#047857', accent: '#fde047', highlight: '#fef08a', badgeText: 'প্রাণঢালা অভিনন্দন', sampleImg: '/samples/portrait.jpg' },
    { name: 'অভিনন্দন ফিতা', layout: 'inset-frame', bg: '#0c4a6e', bg2: '#082f49', accent: '#fbbf24', highlight: '#fde047', badgeText: 'অভিনন্দন', sampleImg: '/samples/portrait.jpg' },
    { name: 'ধন্যবাদ মাইলফলক', layout: 'numbers-card', bg: '#064e3b', bg2: '#0f172a', accent: '#34d399', highlight: '#fde047', badgeText: 'ধন্যবাদ সবাইকে' },
  ]),

  // 7. পোল কার্ড (4 designs)
  ...makeTemplates('poll', [
    { name: 'হ্যাঁ/না পোল', layout: 'poll-yesno', bg: '#0f172a', bg2: '#1e293b', accent: '#10b981', highlight: '#fde047', badgeText: 'আজকের জরিপ' },
    { name: 'রিঅ্যাকশন পোল', layout: 'poll-reaction', bg: '#1e3a8a', bg2: '#0f172a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'আপনার মতামত দিন' },
    { name: 'রিঅ্যাকশন পোল গোল্ড', layout: 'poll-reaction', bg: '#451a03', bg2: '#1c1917', accent: '#f59e0b', highlight: '#fef08a', badgeText: 'পাঠক জরিপ' },
    { name: 'রিঅ্যাকশন পোল সবুজ', layout: 'poll-reaction', bg: '#064e3b', bg2: '#022c22', accent: '#34d399', highlight: '#fde047', badgeText: 'ভোট দিন' },
  ]),

  // 8. ছবি ছাড়া কার্ড (46 designs: 11 graphic icon + 17 topic + 5 fade + 13 special text-only)
  ...makeTemplates('text-only', [
    { name: 'জাতীয় — লাল সূর্য (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#006a4e', bg2: '#004230', accent: '#f42a41', highlight: '#fde047', badgeText: 'জাতীয়', motif: 'sun' },
    { name: 'আন্তর্জাতিক — গ্লোব (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#0c4a6e', bg2: '#082f49', accent: '#38bdf8', highlight: '#fde047', badgeText: 'আন্তর্জাতিক', motif: 'globe' },
    { name: 'অর্থনীতি — গ্রাফ (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#064e3b', bg2: '#0f172a', accent: '#34d399', highlight: '#fde047', badgeText: 'অর্থনীতি', motif: 'graph' },
    { name: 'আবহাওয়া — মেঘ (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#1d4ed8', bg2: '#1e3a8a', accent: '#93c5fd', highlight: '#fde047', badgeText: 'আবহাওয়া বার্তা', motif: 'cloud' },
    { name: 'বিনোদন — স্পটলাইট (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#831843', bg2: '#500724', accent: '#f472b6', highlight: '#fde047', badgeText: 'বিনোদন', motif: 'spotlight' },
    { name: 'আইন-আদালত — দাঁড়িপাল্লা (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#1f2937', bg2: '#111827', accent: '#d4af37', highlight: '#fde68a', badgeText: 'আইন ও আদালত', motif: 'scales' },
    { name: 'স্বাস্থ্য — ইসিজি (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#115e59', bg2: '#042f2e', accent: '#2dd4bf', highlight: '#fde047', badgeText: 'স্বাস্থ্য সংবাদ', motif: 'ecg' },
    { name: 'শিক্ষা — খাতা (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#1e3a8a', bg2: '#172554', accent: '#fbbf24', highlight: '#fef08a', badgeText: 'শিক্ষাঙ্গন', motif: 'rings' },
    { name: 'সংবাদপত্র (ছবি ছাড়া)', layout: 'text-only-paper', noPhoto: true, bg: '#f8f5ee', bg2: '#ede8db', textColor: '#111827', accent: '#b91c1c', highlight: '#b91c1c', badgeText: 'বিশেষ সংবাদ' },
    { name: 'মিনিমাল হেডলাইন (ছবি ছাড়া)', free: true, layout: 'text-only-paper', noPhoto: true, bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#007a52', highlight: '#dc2626', badgeText: 'সর্বশেষ' },
    { name: 'টিভি টিকার (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#7f1d1d', bg2: '#0f172a', accent: '#ef4444', highlight: '#fde047', badgeText: 'টিভি টিকার', motif: 'spotlight' },
    // 17 বিষয় কার্ড
    { name: 'আন্তর্জাতিক — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0f172a', bg2: '#0c4a6e', accent: '#38bdf8', highlight: '#fde047', badgeText: 'আন্তর্জাতিক', motif: 'globe' },
    { name: 'জাতীয় — বিষয় কার্ড', free: true, layout: 'text-only-topic', noPhoto: true, bg: '#064e3b', bg2: '#022c22', accent: '#ef4444', highlight: '#fde047', badgeText: 'জাতীয়', motif: 'sun' },
    { name: 'অর্থনীতি — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#065f46', bg2: '#0f172a', accent: '#fbbf24', highlight: '#fde047', badgeText: 'অর্থনীতি', motif: 'graph' },
    { name: 'বিনোদন — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#701a75', bg2: '#4a044e', accent: '#f472b6', highlight: '#fde047', badgeText: 'বিনোদন', motif: 'spotlight' },
    { name: 'আবহাওয়া — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0369a1', bg2: '#0c4a6e', accent: '#bae6fd', highlight: '#fde047', badgeText: 'আবহাওয়া', motif: 'cloud' },
    { name: 'স্বাস্থ্য — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0f766e', bg2: '#134e4a', accent: '#5eead4', highlight: '#fde047', badgeText: 'স্বাস্থ্য', motif: 'ecg' },
    { name: 'শিক্ষা — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#1e40af', bg2: '#1e3a8a', accent: '#fcd34d', highlight: '#fef08a', badgeText: 'শিক্ষা', motif: 'rings' },
    { name: 'আইন-আদালত — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#18181b', bg2: '#27272a', accent: '#d4af37', highlight: '#fde68a', badgeText: 'আইন-আদালত', motif: 'scales' },
    { name: 'প্রযুক্তি — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0f172a', bg2: '#155e75', accent: '#22d3ee', highlight: '#fde047', badgeText: 'তথ্যপ্রযুক্তি', motif: 'rings' },
    { name: 'ধর্ম — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#064e3b', bg2: '#14532d', accent: '#d4af37', highlight: '#fef08a', badgeText: 'ধর্ম ও জীবন', motif: 'sun' },
    { name: 'কৃষি — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#365314', bg2: '#1a2e05', accent: '#a3e635', highlight: '#fde047', badgeText: 'কৃষি ও প্রকৃতি', motif: 'sun' },
    { name: 'সারাদেশ — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0f766e', bg2: '#064e3b', accent: '#fbbf24', highlight: '#fde047', badgeText: 'সারাদেশ', motif: 'rings' },
    { name: 'চাকরি — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#1e3a5f', bg2: '#0f172a', accent: '#60a5fa', highlight: '#fde047', badgeText: 'চাকরির খবর', motif: 'graph' },
    { name: 'অপরাধ — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#450a0a', bg2: '#18181b', accent: '#ef4444', highlight: '#fca5a5', badgeText: 'অপরাধ সংবাদ', motif: 'spotlight' },
    { name: 'দুর্ঘটনা — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#7f1d1d', bg2: '#450a0a', accent: '#fbbf24', highlight: '#fde047', badgeText: 'দুর্ঘটনা', motif: 'spotlight' },
    { name: 'রাজধানী — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#1e293b', bg2: '#0f172a', accent: '#f97316', highlight: '#fde047', badgeText: 'রাজধানী ঢাকা', motif: 'parliament' },
    { name: 'পরিবেশ — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#14532d', bg2: '#064e3b', accent: '#4ade80', highlight: '#fef08a', badgeText: 'পরিবেশ ও জলবায়ু', motif: 'cloud' },
    // 5 ফেড কার্ড + 13 additional text-only variants to reach exact 46
    { name: 'আন্তর্জাতিক — ফেড কার্ড', layout: 'text-only-bold', noPhoto: true, bg: '#172554', bg2: '#0f172a', accent: '#60a5fa', highlight: '#fde047', badgeText: 'বিশ্ব সংবাদ', motif: 'globe' },
    { name: 'বিনোদন — ফেড কার্ড', layout: 'text-only-bold', noPhoto: true, bg: '#500724', bg2: '#1f2937', accent: '#f472b6', highlight: '#fde047', badgeText: 'শোবিজ', motif: 'spotlight' },
    { name: 'জাতীয় — ফেড কার্ড', layout: 'text-only-bold', noPhoto: true, bg: '#022c22', bg2: '#064e3b', accent: '#34d399', highlight: '#fde047', badgeText: 'জাতীয়', motif: 'sun' },
    { name: 'অর্থনীতি — ফেড কার্ড', layout: 'text-only-bold', noPhoto: true, bg: '#0c4a6e', bg2: '#064e3b', accent: '#fbbf24', highlight: '#fde047', badgeText: 'বাণিজ্য', motif: 'graph' },
    { name: 'সারাদেশ — ফেড কার্ড', layout: 'text-only-bold', noPhoto: true, bg: '#1e293b', bg2: '#065f46', accent: '#2dd4bf', highlight: '#fde047', badgeText: 'সারাদেশ', motif: 'rings' },
    { name: 'প্রবাস — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0c4a6e', bg2: '#1e3a8a', accent: '#fbbf24', highlight: '#fde047', badgeText: 'প্রবাস বাংলা', motif: 'globe' },
    { name: 'ভ্রমণ — বিষয় কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#0f766e', bg2: '#0369a1', accent: '#fde047', highlight: '#fef08a', badgeText: 'ভ্রমণ', motif: 'cloud' },
    { name: 'লাইফস্টাইল — বিষয় কার্ড', layout: 'text-only-paper', noPhoto: true, bg: '#fff1f2', bg2: '#ffe4e6', textColor: '#1f2937', accent: '#e11d48', highlight: '#e11d48', badgeText: 'জীবনযাপন' },
    { name: 'সাহিত্য — বিষয় কার্ড', layout: 'text-only-paper', noPhoto: true, bg: '#fefce8', bg2: '#fef9c3', textColor: '#1c1917', accent: '#a16207', highlight: '#a16207', badgeText: 'সাহিত্য পাতা' },
    { name: 'মতামত — কলাম কার্ড', layout: 'text-only-paper', noPhoto: true, bg: '#f8fafc', bg2: '#e2e8f0', textColor: '#0f172a', accent: '#1e3a8a', highlight: '#dc2626', badgeText: 'সম্পাদকীয় মতামত' },
    { name: 'শেয়ার বাজার — আপডেট', layout: 'text-only-bold', noPhoto: true, bg: '#064e3b', bg2: '#111827', accent: '#4ade80', highlight: '#fde047', badgeText: 'পুঁজিবাজার', motif: 'graph' },
    { name: 'স্বর্ণ ও মুদ্রার দর', layout: 'text-only-bold', noPhoto: true, bg: '#451a03', bg2: '#1c1917', accent: '#fbbf24', highlight: '#fef08a', badgeText: 'বাজারদর', motif: 'graph' },
    { name: 'ভর্তি ও পরীক্ষা আপডেট', layout: 'text-only-topic', noPhoto: true, bg: '#1e3a8a', bg2: '#0f172a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'পরীক্ষা আপডেট', motif: 'rings' },
    { name: 'ইসলামিক বাণী কার্ড', layout: 'text-only-topic', noPhoto: true, bg: '#022c22', bg2: '#065f46', accent: '#d4af37', highlight: '#fef08a', badgeText: 'আজকের হাদিস', motif: 'sun' },
    { name: 'ব্রেকিং মিনিমাল ডার্ক', layout: 'text-only-bold', noPhoto: true, bg: '#09090b', bg2: '#18181b', accent: '#ef4444', highlight: '#facc15', badgeText: 'এইমাত্র পাওয়া', motif: 'rings' },
    { name: 'জরিপ ফলাফল (ছবি ছাড়া)', layout: 'text-only-topic', noPhoto: true, bg: '#1e293b', bg2: '#334155', accent: '#38bdf8', highlight: '#fde047', badgeText: 'জরিপ', motif: 'graph' },
    { name: 'এক নজরে আজকের খবর', layout: 'text-only-paper', noPhoto: true, bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#dc2626', highlight: '#007a52', badgeText: 'এক নজরে' },
    { name: 'জরুরি বিজ্ঞপ্তি (ছবি ছাড়া)', layout: 'text-only-bold', noPhoto: true, bg: '#991b1b', bg2: '#450a0a', accent: '#fde047', highlight: '#fef08a', badgeText: 'জরুরি বিজ্ঞপ্তি', motif: 'spotlight' },
  ]),

  // 9. টিভি চ্যানেল স্টাইল (25 designs)
  ...makeTemplates('tv', [
    { name: 'সেন্টার — খেলা', layout: 'tv-lower-third', bg: '#064e3b', bg2: '#0f172a', accent: '#ef4444', highlight: '#fde047', badgeText: 'টিভি স্পোর্টস', sampleImg: '/samples/cricket.jpg' },
    { name: 'প্রিমিয়াম — টিভি ব্রেকিং', layout: 'tv-breaking', bg: '#7f1d1d', bg2: '#0f172a', accent: '#dc2626', highlight: '#fde047', badgeText: 'LIVE · ব্রেকিং' },
    { name: 'প্রিমিয়াম — খেলা (গতি)', layout: 'tv-breaking', bg: '#0c4a6e', bg2: '#0f172a', accent: '#22c55e', highlight: '#fde047', badgeText: 'খেলার গতি', sampleImg: '/samples/cricket.jpg' },
    { name: 'কোলাজ পেপার', layout: 'collage-grid', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#dc2626', highlight: '#dc2626', badgeText: 'ছবির গল্প' },
    { name: 'গ্রিন গ্লো', layout: 'glow-frame', bg: '#022c22', bg2: '#065f46', accent: '#10b981', highlight: '#fde047', badgeText: 'সর্বশেষ' },
    { name: 'রেড-ব্লু স্প্লিট', layout: 'split-panel', bg: '#1e3a8a', bg2: '#b91c1c', accent: '#ef4444', highlight: '#fde047', badgeText: 'টিভি নিউজ' },
    { name: 'ক্রিমসন স্পন্সর', layout: 'tv-lower-third', bg: '#881337', bg2: '#4c0519', accent: '#f43f5e', highlight: '#fde047', badgeText: 'বিশেষ সংবাদ' },
    { name: 'লোগো ডিভাইডার', layout: 'logo-divider', bg: '#0f172a', bg2: '#1e293b', accent: '#dc2626', highlight: '#fde047', badgeText: 'সংবাদ' },
    { name: 'রেড প্যানেল', layout: 'split-panel', bg: '#b91c1c', bg2: '#7f1d1d', accent: '#facc15', highlight: '#fef08a', badgeText: 'ব্রেকিং' },
    { name: 'টিভি নেভি', layout: 'tv-lower-third', bg: '#0f172a', bg2: '#1e3a8a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'নিউজ বুলেটিন' },
    { name: 'রেড বুলেটিন', layout: 'tv-breaking', bg: '#991b1b', bg2: '#111827', accent: '#ef4444', highlight: '#fde047', badgeText: 'বুলেটিন' },
    { name: 'রেড গ্লো ফ্রেম', layout: 'glow-frame', bg: '#450a0a', bg2: '#09090b', accent: '#ef4444', highlight: '#fde047', badgeText: 'ব্রেকিং নিউজ' },
    { name: 'নেভি ট্যাব', layout: 'tv-lower-third', bg: '#172554', bg2: '#0f172a', accent: '#f59e0b', highlight: '#fde047', badgeText: 'জাতীয়' },
    { name: 'রেড-নেভি ফ্রেম', layout: 'inset-frame', bg: '#1e3a8a', bg2: '#991b1b', accent: '#ef4444', highlight: '#fde047', badgeText: 'টিভি আপডেট' },
    { name: 'রেড টিল্ট', layout: 'slant-banner', bg: '#7f1d1d', bg2: '#111827', accent: '#dc2626', highlight: '#fde047', badgeText: 'সদ্য পাওয়া' },
    { name: 'মার্বেল কমেন্ট ফ্রেম', layout: 'newspaper-classic', bg: '#f1f5f9', bg2: '#e2e8f0', textColor: '#0f172a', accent: '#dc2626', highlight: '#dc2626', badgeText: 'বিস্তারিত কমেন্টে' },
    { name: 'সূর্যোদয় — রাতের খবর', layout: 'full-fade', bg: '#090d16', bg2: '#1e1b4b', accent: '#f97316', highlight: '#fde047', badgeText: 'রাতের খবর' },
    { name: 'সূর্যোদয় — রঙিন প্যানেল', layout: 'split-panel', bg: '#006a4e', bg2: '#0f172a', accent: '#facc15', highlight: '#fde047', badgeText: 'সূর্যোদয় নিউজ' },
    { name: 'টিভি ২৪ ব্রেকিং', layout: 'tv-breaking', bg: '#0c1f3d', bg2: '#b91c1c', accent: '#ef4444', highlight: '#fde047', badgeText: '২৪ ঘণ্টা' },
    { name: 'যমুনা স্টাইল বুলেটিন', layout: 'tv-lower-third', bg: '#0f172a', bg2: '#064e3b', accent: '#dc2626', highlight: '#facc15', badgeText: 'সর্বশেষ সংবাদ' },
    { name: 'সময় স্টাইল রেড বার', layout: 'tv-breaking', bg: '#991b1b', bg2: '#1c1917', accent: '#dc2626', highlight: '#fde047', badgeText: 'এই মুহূর্তে' },
    { name: 'একাত্তর স্টাইল ব্লু', layout: 'slant-banner', bg: '#1e3a8a', bg2: '#0f172a', accent: '#ef4444', highlight: '#fde047', badgeText: 'সংবাদ বিশ্লেষণ' },
    { name: 'চ্যানেল প্রাইম টাইম', layout: 'glow-frame', bg: '#111827', bg2: '#1e3a5f', accent: '#f59e0b', highlight: '#fde047', badgeText: 'প্রাইম টাইম' },
    { name: 'টিভি লাইভ রিপোর্ট', layout: 'tv-breaking', bg: '#064e3b', bg2: '#0f172a', accent: '#ef4444', highlight: '#fde047', badgeText: 'সরাসরি' },
    { name: 'টিভি স্পেশাল কোলাজ', layout: 'collage-grid', bg: '#0f172a', bg2: '#1e293b', textColor: '#ffffff', accent: '#ef4444', highlight: '#fde047', badgeText: 'বিশেষ প্রতিবেদন' },
  ]),

  // 10. পত্রিকা স্টাইল (17 designs)
  ...makeTemplates('newspaper', [
    { name: 'সেন্টার — সাদা পাতা', layout: 'newspaper-classic', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#dc2626', highlight: '#dc2626', badgeText: 'জাতীয়' },
    { name: 'প্রিমিয়াম — সম্পাদকীয়', layout: 'newspaper-editorial', bg: '#faf7f2', bg2: '#f3ede2', textColor: '#1c1917', accent: '#b91c1c', highlight: '#b91c1c', badgeText: 'সম্পাদকীয়' },
    { name: 'প্রিমিয়াম — সোনালি ফ্রেম', layout: 'inset-frame', bg: '#1c1917', bg2: '#292524', accent: '#d4af37', highlight: '#fde68a', badgeText: 'বিশেষ প্রতিবেদন' },
    { name: 'প্রিমিয়াম — সিলমোহর', layout: 'newspaper-editorial', bg: '#fffbeb', bg2: '#fef3c7', textColor: '#1c1917', accent: '#991b1b', highlight: '#991b1b', badgeText: 'প্রথম পাতা' },
    { name: 'ক্লাসিক পেপার', free: true, layout: 'newspaper-classic', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#007a52', highlight: '#007a52', badgeText: 'সংবাদ' },
    { name: 'নচ লাইট', free: true, layout: 'logo-divider', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#0284c7', highlight: '#dc2626', badgeText: 'আজকের খবর' },
    { name: 'নেভি স্ল্যান্ট', layout: 'slant-banner', bg: '#0f172a', bg2: '#1e3a8a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'পত্রিকা ডেস্ক' },
    { name: 'টপ হেডলাইন', layout: 'top-headline', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#dc2626', highlight: '#dc2626', badgeText: 'প্রধান খবর' },
    { name: 'ডার্ক হেডলাইন', layout: 'top-headline', bg: '#0f172a', bg2: '#1e293b', textColor: '#ffffff', accent: '#ef4444', highlight: '#fde047', badgeText: 'শীর্ষ সংবাদ' },
    { name: 'নেভি ক্লিন', layout: 'newspaper-classic', bg: '#0f172a', bg2: '#172554', textColor: '#ffffff', accent: '#60a5fa', highlight: '#fde047', badgeText: 'বিশেষ খবর' },
    { name: 'ডার্ক ফেড', layout: 'full-fade', bg: '#09090b', bg2: '#18181b', accent: '#facc15', highlight: '#fde047', badgeText: 'প্রতিবেদন' },
    { name: 'বেইজ পেপার', layout: 'newspaper-editorial', bg: '#f5efe6', bg2: '#ebe1d1', textColor: '#1c1917', accent: '#006a4e', highlight: '#b91c1c', badgeText: 'দৈনিক সংস্করণ' },
    { name: 'গ্রিন ফেড', layout: 'full-fade', bg: '#022c22', bg2: '#064e3b', accent: '#34d399', highlight: '#fde047', badgeText: 'দেশজুড়ে' },
    { name: 'ডুয়ো ব্লার', layout: 'portal-floating', bg: '#1e293b', bg2: '#0f172a', accent: '#f59e0b', highlight: '#fde047', badgeText: 'ফিচার' },
    { name: 'পেপার ফেড', layout: 'full-fade', bg: '#1c1917', bg2: '#44403c', accent: '#e7e5e4', highlight: '#fde047', badgeText: 'প্রিন্ট সংস্করণ' },
    { name: 'সূর্যোদয় — সাদা প্যানেল', layout: 'newspaper-classic', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#059669', highlight: '#dc2626', badgeText: 'সকালের খবর' },
    { name: 'সূর্যোদয় — পত্রিকা', layout: 'top-headline', bg: '#fafaf9', bg2: '#f5f5f4', textColor: '#111827', accent: '#007a52', highlight: '#dc2626', badgeText: 'দৈনিক সূর্যোদয়' },
  ]),

  // 11. অনলাইন পোর্টাল (31 designs)
  ...makeTemplates('portal', [
    { name: 'সেন্টার — লোগো ব্যাজ', layout: 'logo-divider', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#007a52', highlight: '#dc2626', badgeText: 'অনলাইন ডেস্ক' },
    { name: 'সেন্টার — লালচে ছায়া', layout: 'full-fade', bg: '#450a0a', bg2: '#991b1b', accent: '#ef4444', highlight: '#fde047', badgeText: 'সর্বশেষ' },
    { name: 'সেন্টার — রাতের নীল', layout: 'full-fade', bg: '#0f172a', bg2: '#1e3a8a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'নিউজ পোর্টাল' },
    { name: 'প্রিমিয়াম — সিনেমাটিক', layout: 'full-fade', bg: '#09090b', bg2: '#1f2937', accent: '#f59e0b', highlight: '#fde047', badgeText: 'এক্সক্লুসিভ' },
    { name: 'প্রিমিয়াম — ভাসমান কার্ড', layout: 'portal-floating', bg: '#0f172a', bg2: '#1e293b', accent: '#10b981', highlight: '#fde047', badgeText: 'পোর্টাল নিউজ' },
    { name: 'প্রিমিয়াম — রাতের আভা', layout: 'glow-frame', bg: '#0b1120', bg2: '#1e293b', accent: '#38bdf8', highlight: '#fde047', badgeText: 'রাতের আপডেট' },
    { name: 'প্রিমিয়াম — মিনিমাল গ্রিড', layout: 'collage-grid', bg: '#f8fafc', bg2: '#e2e8f0', textColor: '#0f172a', accent: '#0f172a', highlight: '#dc2626', badgeText: 'ফটো ফিচার' },
    { name: 'প্রিমিয়াম — ছেঁড়া কাগজ', layout: 'torn-paper', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#dc2626', highlight: '#dc2626', badgeText: 'বিশেষ খবর' },
    { name: 'প্রিমিয়াম — গোল স্পটলাইট', layout: 'quote-ring', bg: '#0f172a', bg2: '#1e3a5f', accent: '#10b981', highlight: '#fde047', badgeText: 'স্পটলাইট' },
    { name: 'ব্লু বক্স', layout: 'inset-frame', bg: '#1e3a8a', bg2: '#172554', accent: '#38bdf8', highlight: '#fde047', badgeText: 'অনলাইন' },
    { name: 'নাইট ডুয়ো', layout: 'comparison', bg: '#0f172a', bg2: '#1e293b', accent: '#38bdf8', highlight: '#fde047', badgeText: 'দুই প্রান্ত' },
    { name: 'মিনিমাল মার্কার', free: true, layout: 'top-headline', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#007a52', highlight: '#007a52', badgeText: 'সংবাদ' },
    { name: 'স্প্লিট প্যানেল', layout: 'split-panel', bg: '#0f172a', bg2: '#064e3b', accent: '#10b981', highlight: '#fde047', badgeText: 'ডেস্ক রিপোর্ট' },
    { name: 'গ্লাস প্যানেল', layout: 'portal-floating', bg: '#0c4a6e', bg2: '#0f172a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'আধুনিক' },
    { name: 'ফ্রেমড স্পটলাইট', layout: 'inset-frame', bg: '#111827', bg2: '#1f2937', accent: '#f59e0b', highlight: '#fde047', badgeText: 'ফোকাস' },
    { name: 'রেড কর্নার', layout: 'slant-banner', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#dc2626', highlight: '#dc2626', badgeText: 'হট নিউজ' },
    { name: 'ব্লু গ্লোব', layout: 'topic-card', bg: '#0c4a6e', bg2: '#082f49', accent: '#38bdf8', highlight: '#fde047', badgeText: 'আন্তর্জাতিক' },
    { name: 'হেডলাইন ফ্রেম', layout: 'top-headline', bg: '#111827', bg2: '#1f2937', textColor: '#ffffff', accent: '#facc15', highlight: '#fde047', badgeText: 'হেডলাইন' },
    { name: 'ব্লু ইমপ্যাক্ট', layout: 'tv-lower-third', bg: '#1d4ed8', bg2: '#0f172a', accent: '#facc15', highlight: '#fde047', badgeText: 'ইমপ্যাক্ট' },
    { name: 'সংখ্যায় খবর', layout: 'numbers-card', bg: '#0f172a', bg2: '#1e3a8a', accent: '#38bdf8', highlight: '#fde047', badgeText: 'সংখ্যায় খবর' },
    { name: 'তুলনা — আগে/পরে', layout: 'comparison', bg: '#0f172a', bg2: '#064e3b', accent: '#10b981', highlight: '#fde047', badgeText: 'আগে বনাম পরে' },
    { name: 'সূর্যোদয় — রেফারেন্স প্রিমিয়াম', layout: 'newspaper-editorial', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#007a52', highlight: '#dc2626', badgeText: 'সূত্র' },
    { name: 'সূর্যোদয় — ক্লাসিক', layout: 'newspaper-classic', bg: '#fafaf9', bg2: '#f5f5f4', textColor: '#0f172a', accent: '#b91c1c', highlight: '#b91c1c', badgeText: 'ক্লাসিক' },
    { name: 'সূর্যোদয় — প্রিমিয়াম', layout: 'portal-floating', bg: '#064e3b', bg2: '#022c22', accent: '#fbbf24', highlight: '#fde047', badgeText: 'প্রিমিয়াম' },
    { name: 'সূর্যোদয় — সাদা প্রিমিয়াম', layout: 'top-headline', bg: '#ffffff', bg2: '#f8fafc', textColor: '#0f172a', accent: '#1e3a8a', highlight: '#dc2626', badgeText: 'এক্সক্লুসিভ' },
    { name: 'সূর্যোদয় — কাচের কার্ড', layout: 'portal-floating', bg: '#1e293b', bg2: '#0f172a', accent: '#34d399', highlight: '#fde047', badgeText: 'অনলাইন' },
    { name: 'সূর্যোদয় — এডিটোরিয়াল', layout: 'newspaper-editorial', bg: '#f8f5ee', bg2: '#efe9dc', textColor: '#1c1917', accent: '#0f172a', highlight: '#b91c1c', badgeText: 'বিশ্লেষণ' },
    { name: 'সবুজ ফ্রেম — ক্লাসিক', layout: 'inset-frame', bg: '#006a4e', bg2: '#004230', accent: '#facc15', highlight: '#fde047', badgeText: 'বাংলাদেশ' },
    { name: 'রঙিন ফ্রেম — লাল', layout: 'inset-frame', bg: '#dc2626', bg2: '#991b1b', accent: '#fde047', highlight: '#fef08a', badgeText: 'জরুরি' },
    { name: 'রঙিন ফ্রেম — কালো', layout: 'inset-frame', bg: '#111827', bg2: '#030712', accent: '#f59e0b', highlight: '#fde047', badgeText: 'স্পেশাল' },
    { name: 'কুইক শেয়ার পোর্টাল', layout: 'logo-divider', bg: '#0f172a', bg2: '#1e293b', textColor: '#ffffff', accent: '#10b981', highlight: '#fde047', badgeText: 'বিস্তারিত লিংকে' },
  ]),

  // 12. বিশেষ ঘোষণা (6 designs)
  ...makeTemplates('special', [
    { name: 'ইভেন্ট স্ট্রাইপ', layout: 'celebration', bg: '#1e3a8a', bg2: '#0f172a', accent: '#fbbf24', highlight: '#fde047', badgeText: 'বিশেষ আয়োজন' },
    { name: 'নিখোঁজ সংবাদ', free: true, layout: 'missing-person', bg: '#7f1d1d', bg2: '#450a0a', accent: '#fde047', highlight: '#fef08a', badgeText: 'নিখোঁজ সংবাদ · সন্ধান চাই', sampleImg: '/samples/portrait.jpg' },
    { name: 'রক্তের প্রয়োজন', free: true, layout: 'blood-needed', bg: '#991b1b', bg2: '#7f1d1d', accent: '#ffffff', highlight: '#fde047', badgeText: 'জরুরি রক্তের প্রয়োজন' },
    { name: 'বিশেষ ঘোষণা', layout: 'center-breaking', bg: '#064e3b', bg2: '#0f172a', accent: '#fbbf24', highlight: '#fde047', badgeText: 'বিশেষ ঘোষণা' },
    { name: 'জরুরি নোটিশ', layout: 'text-only-bold', noPhoto: true, bg: '#1e293b', bg2: '#0f172a', accent: '#ef4444', highlight: '#fde047', badgeText: 'জরুরি নোটিশ', motif: 'spotlight' },
    { name: 'প্রেস বিজ্ঞপ্তি', layout: 'newspaper-editorial', bg: '#ffffff', bg2: '#f1f5f9', textColor: '#0f172a', accent: '#007a52', highlight: '#dc2626', badgeText: 'প্রেস বিজ্ঞপ্তি' },
  ]),
];

export const DEFAULT_NEWS_STATE = {
  headline: 'ঢাকায় *আধুনিক স্মার্ট ট্রাফিক* ব্যবস্থা চালু, কমবে যানজট',
  subtitle: 'রাজধানীর প্রধান মোড়গুলোতে স্বয়ংক্রিয় সিগন্যাল ও ডিজিটাল মনিটরিং শুরু হয়েছে',
  category: 'জাতীয়',
  caption: 'ফাইল ছবি · জাতীয় সংসদ ভবন এলাকা',
  bottomCta: 'বিস্তারিত কমেন্টে',
  qrUrl: '',
  speakerName: 'ড. মাহবুবুর রহমান',
  speakerTitle: 'নগর পরিকল্পনাবিদ ও বিশ্লেষক',
  deceasedName: 'মরহুম আলহাজ্ব আবদুল করিম',
  deceasedYears: '১৯৪৮ — ২০২৬',
  scoreText: 'বাংলাদেশ ২৪৫/৬ · প্রতিপক্ষ ২৪১/৯',
  specialNumber: '১,০০,০০০+',
  specialUnit: 'পাঠক ও ফলোয়ার',
  bloodGroup: 'O+',
  contactPhone: '01700-000000',
  hospitalName: 'ঢাকা মেডিকেল কলেজ হাসপাতাল',
  aspectRatio: '1:1',
  fontFamily: 'Hind Siliguri',
  fontScale: 1,
  showDate: true,
  showWatermark: false,
};
