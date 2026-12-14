export type StoreRow = {
  id: string;
  slug: string;
  name: string;
  category_tag: string;
  is_online_only: boolean;
};

export type LocationRow = {
  id: string;
  store_id: string;
  city: string;
  address: string;
};

export type BankRow = {
  id: number;
  slug: string;
  name: string;
  short_label: string;
  color_hex: string;
  text_hex: string;
};

export type MccRow = {
  code: string;
  label_ru: string;
  group_name: string;
};

export type ReportRow = {
  id: string;
  store_id: string;
  location_id: string | null;
  user_id: string | null;
  mcc_code: string;
  payment_method: 'pos' | 'self_checkout' | 'online' | 'delivery' | 'sbp';
  bank_id: number | null;
  screenshot_url: string;
  comment: string | null;
  status: string;
  created_at: string;
};

export type VoteRow = {
  report_id: string;
  user_id: string;
  vote: 'confirm' | 'outdated';
};

export const PAYMENT_LABELS: Record<string, string> = {
  all: 'Все',
  pos: 'Касса',
  self_checkout: 'КСО',
  online: 'Онлайн',
  delivery: 'Доставка',
  sbp: 'СБП / QR',
};

const BANK_OVERRIDES: Record<string, Record<string, { cat: string; excluded?: boolean }>> = {
  alfa: {
    '5411': { cat: 'Продукты' },
    '5814': { cat: 'Кафе и рестораны' },
    '5812': { cat: 'Кафе и рестораны' },
    '5912': { cat: 'Здоровье' },
    '5300': { cat: 'Дом и ремонт' },
  },
  sber: {
    '5814': { cat: 'Кафе и рестораны' },
    '5812': { cat: 'Кафе и рестораны' },
    '5262': { cat: 'Маркетплейсы', excluded: true },
  },
  tbank: {
    '5300': { cat: 'Супермаркеты' },
    '5499': { cat: 'Супермаркеты' },
  },
};

export function getBankCategory(bankSlug: string | undefined, mcc: string, mccs: MccRow[]) {
  if (bankSlug && BANK_OVERRIDES[bankSlug]?.[mcc]) {
    return BANK_OVERRIDES[bankSlug][mcc];
  }
  const found = mccs.find((m) => m.code === mcc);
  return { cat: found?.label_ru || 'Разные покупки', excluded: false };
}

export function formatDaysAgo(dateStr?: string | null) {
  if (!dateStr) return 'нет чеков';
  const days = Math.max(0, Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000));
  if (days === 0) return 'сегодня';
  if (days === 1) return 'вчера';
  if (days < 5) return `${days} дня назад`;
  return `${days} дн. назад`;
}

export function computeStoreStats(
  storeId: string,
  reports: ReportRow[],
  votes: VoteRow[],
  mccs: MccRow[],
  locationId = 'all',
  paymentMethod = 'all'
) {
  const filtered = reports.filter((r) => {
    if (r.store_id !== storeId || r.status !== 'active') return false;
    if (locationId !== 'all' && r.location_id !== locationId) return false;
    if (paymentMethod !== 'all' && r.payment_method !== paymentMethod) return false;
    const outdatedCount = votes.filter((v) => v.report_id === r.id && v.vote === 'outdated').length;
    return outdatedCount < 3;
  });

  const weights: Record<string, number> = {};
  let totalWeight = 0;

  filtered.forEach((r) => {
    const confirms = votes.filter((v) => v.report_id === r.id && v.vote === 'confirm').length;
    const days = Math.max(0, (Date.now() - new Date(r.created_at).getTime()) / 86400000);
    const w = (1 + 0.35 * confirms) * Math.pow(0.5, days / 90);
    weights[r.mcc_code] = (weights[r.mcc_code] || 0) + w;
    totalWeight += w;
  });

  const breakdown = Object.entries(weights)
    .map(([mcc, w]) => ({
      mcc,
      title: mccs.find((m) => m.code === mcc)?.label_ru || 'Разные товары',
      percent: totalWeight > 0 ? Math.round((w / totalWeight) * 100) : 0,
    }))
    .sort((a, b) => b.percent - a.percent);

  const top = breakdown[0] || null;
  const freshestDate = filtered[0]?.created_at || null;

  let reliability = { label: 'Мало данных', tone: 'slate' as 'emerald' | 'amber' | 'slate' };
  if (filtered.length >= 3 && top) {
    reliability =
      top.percent >= 85
        ? { label: 'Стабильно', tone: 'emerald' }
        : { label: 'Разные терминалы', tone: 'amber' };
  }

  return { breakdown, top, freshestDate, reliability, reports: filtered };
}

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-zа-яё0-9]+/gi, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    Math.floor(1000 + Math.random() * 9000)
  );
}