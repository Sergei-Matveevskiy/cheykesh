export type StoreRow = {
  id: string;
  slug: string;
  name: string;
  category_tag: string;
  logo_url?: string | null;
  website?: string | null;
  is_verified?: boolean;
  is_online_only: boolean;
  created_by?: string | null;
};

export type LocationRow = {
  id: string;
  store_id: string;
  city: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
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

export type ProfileRow = {
  id: string;
  display_name: string;
  karma: number;
  trust_level: number;
  selected_bank_ids: number[];
  favorite_store_ids?: string[];
  monthly_cashback?: MonthlyCashbackMap;
};

// { "2026-12": { "1": [{ mcc: "5814", percent: 5 }] } }
export type MonthlyCashbackEntry = { mcc: string; percent: number };
export type MonthlyCashbackMap = Record<string, Record<string, MonthlyCashbackEntry[]>>;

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

export function getKarmaLevel(karma: number) {
  const levels = [
    { name: 'Новичок', min: 0, next: 30 },
    { name: 'Разведчик', min: 30, next: 100 },
    { name: 'Знаток', min: 100, next: 300 },
    { name: 'Эксперт', min: 300, next: 1000 },
    { name: 'Хранитель кэша', min: 1000, next: 1000 },
  ];
  let current = levels[0];
  for (const lvl of levels) {
    if (karma >= lvl.min) current = lvl;
  }
  const progress =
    current.next > current.min
      ? Math.min(100, Math.round(((karma - current.min) / (current.next - current.min)) * 100))
      : 100;
  return { ...current, progress };
}

// Нормализация названия для защиты от дублей ("Пекарня Хлебница" -> "хлебница")
export function normalizeStoreName(raw: string) {
  return raw
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(пекарня|кафе|кофейня|магазин|супермаркет|аптека|ресторан|ооо|ип|тц|трц)\b/gi, ' ')
    .replace(/[^a-zа-яё0-9]+/gi, ' ')
    .trim();
}

// Нормализация адреса ("Улица Урицкого д 27" -> "урицкого 27")
export function normalizeAddress(raw: string) {
  return raw
    .toLowerCase()
    .replace(/\b(г\.?|город|ул\.?|улица|пр-т|проспект|пер\.?|переулок|д\.?|дом|стр\.?|строение|к\.?|корпус)\b/gi, ' ')
    .replace(/[^a-zа-яё0-9]+/gi, ' ')
    .trim();
}

export function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthNameRu(date = new Date()) {
  return [
    'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
    'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
  ][date.getMonth()];
}

export function getFaviconUrl(website?: string | null) {
  if (!website) return null;
  const clean = website.trim().replace(/^https?:\/\//i, '').split('/')[0];
  if (!clean || !clean.includes('.')) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(clean)}&sz=128`;
}

export function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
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

  const calcBreakdown = (list: ReportRow[], bankSlug?: string) => {
    const weights: Record<string, number> = {};
    let totalWeight = 0;
    list.forEach((r) => {
      const confirms = votes.filter((v) => v.report_id === r.id && v.vote === 'confirm').length;
      const days = Math.max(0, (Date.now() - new Date(r.created_at).getTime()) / 86400000);
      const w = (1 + 0.35 * confirms) * Math.pow(0.5, days / 90);
      weights[r.mcc_code] = (weights[r.mcc_code] || 0) + w;
      totalWeight += w;
    });
    return Object.entries(weights)
      .map(([mcc, w]) => ({
        mcc,
        title: bankSlug ? getBankCategory(bankSlug, mcc, mccs).cat : mccs.find((m) => m.code === mcc)?.label_ru || 'Разные товары',
        percent: totalWeight > 0 ? Math.round((w / totalWeight) * 100) : 0,
        count: list.filter((r) => r.mcc_code === mcc).length,
      }))
      .sort((a, b) => b.percent - a.percent);
  };

  const breakdown = calcBreakdown(filtered);
  const top = breakdown[0] || null;
  const freshestDate = filtered[0]?.created_at || null;

  let reliability = { label: 'Мало данных', tone: 'slate' as 'emerald' | 'amber' | 'slate' };
  if (filtered.length >= 3 && top) {
    reliability =
      top.percent >= 85
        ? { label: 'Стабильно', tone: 'emerald' }
        : { label: 'Разные терминалы', tone: 'amber' };
  }

  // "Ловушка кешбэка": проверяем расхождения по способам оплаты или СБП
  const allStoreReports = reports.filter((r) => r.store_id === storeId && r.status === 'active');
  const hasSbpIssue = allStoreReports.some((r) => r.payment_method === 'sbp');
  const distinctMccs = new Set(allStoreReports.map((r) => r.mcc_code));
  let trapWarning: string | null = null;
  if (hasSbpIssue && distinctMccs.size > 1) {
    trapWarning = 'Внимание: при оплате по СБП или через разные терминалы категория может отличаться.';
  } else if (allStoreReports.length >= 2 && distinctMccs.size > 1) {
    trapWarning = 'В этом месте встречаются разные терминалы — проверьте способ оплаты перед покупкой.';
  }

  return { breakdown, top, freshestDate, reliability, reports: filtered, calcBreakdown, trapWarning };
}

// Расчёт лучшего банка по личным повышенным категориям (с поддержкой нескольких банков с одинаковым %)
export function computeBestBankHint(
  selectedBanks: BankRow[],
  storeReports: ReportRow[],
  votes: VoteRow[],
  mccs: MccRow[],
  monthCashback: Record<string, MonthlyCashbackEntry[]> | undefined
) {
  if (!monthCashback || storeReports.length === 0) return null;

  const candidates: { bank: BankRow; percent: number; categoryName: string }[] = [];

  for (const bank of selectedBanks) {
    const bankReps = storeReports.filter((r) => r.bank_id === bank.id);
    if (bankReps.length === 0) continue; // только банки с реальными чеками!

    // Находим лидирующий MCC именно по этому банку
    const weights: Record<string, number> = {};
    bankReps.forEach((r) => {
      const confirms = votes.filter((v) => v.report_id === r.id && v.vote === 'confirm').length;
      const days = Math.max(0, (Date.now() - new Date(r.created_at).getTime()) / 86400000);
      weights[r.mcc_code] = (weights[r.mcc_code] || 0) + (1 + 0.35 * confirms) * Math.pow(0.5, days / 90);
    });
    const topMcc = Object.entries(weights).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!topMcc) continue;

    const entries = monthCashback[String(bank.id)] || [];
    const match = entries.find((e) => e.mcc === topMcc);
    if (match && match.percent > 0) {
      candidates.push({
        bank,
        percent: match.percent,
        categoryName: getBankCategory(bank.slug, topMcc, mccs).cat,
      });
    }
  }

  if (candidates.length === 0) return null;
  const maxPercent = Math.max(...candidates.map((c) => c.percent));
  const winners = candidates.filter((c) => c.percent === maxPercent);
  const bankNames = winners.map((w) => w.bank.name).join(' или ');
  return `Выгоднее платить: ${bankNames} — ${maxPercent}% за «${winners[0].categoryName}»`;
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

export type FeedbackRow = {
  id: string;
  user_id: string | null;
  message: string;
  image_urls: string[];
  status: 'open' | 'resolved' | 'rejected';
  resolved_by: string | null;
  created_at: string;
};