'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  BankRow,
  LocationRow,
  MccRow,
  PAYMENT_LABELS,
  ReportRow,
  StoreRow,
  VoteRow,
  computeStoreStats,
  formatDaysAgo,
  getBankCategory,
  slugify,
} from '@/lib/cheykesh';
import {
  ArrowLeft,
  Check,
  Compass,
  Flag,
  Layers,
  LogOut,
  MapPin,
  PlusCircle,
  Search,
  Send,
  ShieldCheck,
  ThumbsUp,
  Wallet,
  X,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';

function StoreLogo({ store, size = 'md' }: { store: StoreRow; size?: 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  if (store.slug === 'vkusvill') {
    return (
      <div className={`${cls} rounded-2xl overflow-hidden shadow-sm shrink-0`}>
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <rect width="48" height="48" rx="12" fill="#00A859" />
          <path d="M13 17h7.2c3.2 0 5.3 1.4 5.3 4 0 1.6-.9 2.7-2.3 3.2 1.8.5 2.9 1.8 2.9 3.7 0 2.9-2.3 4.6-5.8 4.6H13V17zm6.7 6.1c1.4 0 2.2-.6 2.2-1.7s-.8-1.6-2.2-1.6h-3.1v3.3h3.1zm.4 6.5c1.6 0 2.5-.6 2.5-1.9 0-1.2-.9-1.8-2.5-1.8h-3.5v3.7h3.5z" fill="#FFF" />
          <path d="M29.5 19.5c4.6-4.2 9.5-3.4 9.5-3.4s-.6 5.6-4.8 9.2c-2.6 2.2-5.7 2.4-6.9 1.3-1.1-1-.8-4.5 2.2-7.1z" fill="#B7F4D0" />
        </svg>
      </div>
    );
  }
  if (store.slug === 'zolotoe-yabloko') {
    return (
      <div className={`${cls} rounded-2xl overflow-hidden shadow-sm shrink-0`}>
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <rect width="48" height="48" rx="12" fill="#D5FF3E" />
          <path d="M24 14c1.2-2.4 3.5-3.8 5.8-4-.2 2.4-1.5 4.4-3.7 5.2-.7.2-1.4.3-2.1.2z" fill="#111827" />
          <path d="M24 17.5c-4.9 0-9 3.7-9 9.2 0 5.9 4 11.3 7.3 11.3 1.2 0 1.6-.5 2.7-.5s1.5.5 2.7.5c3.3 0 7.3-5.4 7.3-11.3 0-5.5-4.1-9.2-9-9.2-1 0-1.5.3-2 .3s-1-.3-2-.3z" fill="#111827" />
        </svg>
      </div>
    );
  }
  if (store.slug === 'surf-coffee') {
    return (
      <div className={`${cls} rounded-2xl overflow-hidden shadow-sm shrink-0`}>
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <rect width="48" height="48" rx="12" fill="#1F2421" />
          <circle cx="24" cy="24" r="16" fill="none" stroke="#E07A5F" strokeWidth="2.5" />
          <path d="M13 27c2.8-3.8 6.4-4.2 9.4-1.6 2.5 2.2 5.4 2 8.4-.7 1.3-1.2 2.5-2.1 4.2-2.2" fill="none" stroke="#F4F1DE" strokeWidth="2.6" strokeLinecap="round" />
          <text x="24" y="21" textAnchor="middle" fill="#F4F1DE" fontSize="7.5" fontWeight="800" letterSpacing="1.2">SURF</text>
        </svg>
      </div>
    );
  }
  if (store.slug === 'rigla') {
    return (
      <div className={`${cls} rounded-2xl overflow-hidden shadow-sm shrink-0`}>
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <rect width="48" height="48" rx="12" fill="#0077C8" />
          <rect x="20" y="11" width="8" height="26" rx="2.5" fill="#78D64B" />
          <rect x="11" y="20" width="26" height="8" rx="2.5" fill="#FFF" />
          <rect x="20" y="20" width="8" height="8" fill="#B6F09C" />
        </svg>
      </div>
    );
  }
  if (store.slug === 'ozon-mp') {
    return (
      <div className={`${cls} rounded-2xl overflow-hidden shadow-sm shrink-0`}>
        <svg viewBox="0 0 48 48" className="w-full h-full">
          <rect width="48" height="48" rx="12" fill="#005BFF" />
          <text x="24" y="27.5" textAnchor="middle" fill="#FFF" fontSize="11.5" fontWeight="900">OZON</text>
          <circle cx="38.5" cy="14" r="3.2" fill="#F91155" />
        </svg>
      </div>
    );
  }
  const initials = store.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return (
    <div className={`${cls} rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0`}>
      {initials}
    </div>
  );
}

export default function CheyKeshApp() {
  const [user, setUser] = useState<User | null>(null);
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [banks, setBanks] = useState<BankRow[]>([]);
  const [mccs, setMccs] = useState<MccRow[]>([]);
  const [reports, setReports] = useState<ReportRow[]>([]);
  const [votes, setVotes] = useState<VoteRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'home' | 'categories' | 'profile'>('home');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string>('all');
  const [selectedPayment, setSelectedPayment] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [homeChip, setHomeChip] = useState('all');
  const [selectedBankIds, setSelectedBankIds] = useState<number[]>([]);
  const [reverseBankId, setReverseBankId] = useState<number>(1);
  const [reverseCategory, setReverseCategory] = useState<string>('Супермаркеты и продукты');
  const [toast, setToast] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Auth form state
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Add custom bank state
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newBankColor, setNewBankColor] = useState('#6366f1');

  // Bottom sheet ("Отметить") state
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetStoreSearch, setSheetStoreSearch] = useState('');
  const [sheetStoreId, setSheetStoreId] = useState<string | null>(null);
  const [sheetAddress, setSheetAddress] = useState('');
  const [sheetPayment, setSheetPayment] = useState<ReportRow['payment_method']>('pos');
  const [sheetBankId, setSheetBankId] = useState<number>(1);
  const [sheetMcc, setSheetMcc] = useState<string>('5411');
  const [sheetComment, setSheetComment] = useState('');
  const [sheetSubmitting, setSheetSubmitting] = useState(false);
  const [hasCanvasImage, setHasCanvasImage] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  async function loadAllData() {
    setLoading(true);
    const [sRes, lRes, bRes, mRes, rRes, vRes] = await Promise.all([
      supabase.from('stores').select('*').order('name'),
      supabase.from('store_locations').select('*'),
      supabase.from('banks').select('*').order('id'),
      supabase.from('mcc_codes').select('*').order('code'),
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('report_votes').select('*'),
    ]);

    if (sRes.data) setStores(sRes.data);
    if (lRes.data) setLocations(lRes.data);
    if (bRes.data) {
      setBanks(bRes.data);
      if (bRes.data.length > 0 && selectedBankIds.length === 0) {
        setSelectedBankIds(bRes.data.slice(0, 2).map((b) => b.id));
        setReverseBankId(bRes.data[0].id);
        setSheetBankId(bRes.data[0].id);
      }
    }
    if (mRes.data) setMccs(mRes.data);
    if (rRes.data) setReports(rRes.data);
    if (vRes.data) setVotes(vRes.data);
    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null);
    });
    loadAllData();
    return () => sub.subscription.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auth handlers
  async function handleAuth(mode: 'signin' | 'signup') {
    if (!authEmail || authPassword.length < 6) {
      showToast('Введите email и пароль (от 6 символов)');
      return;
    }
    setAuthBusy(true);
    const res =
      mode === 'signup'
        ? await supabase.auth.signUp({ email: authEmail, password: authPassword })
        : await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword });
    setAuthBusy(false);
    if (res.error) {
      showToast(res.error.message);
    } else {
      showToast(mode === 'signup' ? 'Аккаунт создан!' : 'Вы вошли в аккаунт');
      setAuthPassword('');
    }
  }

  // Add custom bank
  async function handleAddCustomBank() {
    if (!user) {
      showToast('Сначала войдите в аккаунт во вкладке «Мои банки»');
      return;
    }
    const name = newBankName.trim();
    if (!name) return;
    const { data, error } = await supabase
      .from('banks')
      .insert({
        slug: slugify(name),
        name,
        short_label: name[0].toUpperCase(),
        color_hex: newBankColor,
        text_hex: '#FFFFFF',
        is_custom: true,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      showToast(`Ошибка: ${error.message}`);
    } else if (data) {
      setBanks((prev) => [...prev, data]);
      setSelectedBankIds((prev) => [...prev, data.id]);
      setNewBankName('');
      setShowAddBank(false);
      showToast(`Банк «${name}» добавлен в базу!`);
    }
  }

  // Vote handler
  async function handleVote(reportId: string, vote: 'confirm' | 'outdated') {
    if (!user) {
      showToast('Войдите в аккаунт во вкладке «Мои банки», чтобы голосовать');
      return;
    }
    const { error } = await supabase
      .from('report_votes')
      .upsert({ report_id: reportId, user_id: user.id, vote });
    if (error) {
      showToast(error.message);
      return;
    }
    setVotes((prev) => [
      ...prev.filter((v) => !(v.report_id === reportId && v.user_id === user.id)),
      { report_id: reportId, user_id: user.id, vote },
    ]);
    showToast(vote === 'confirm' ? 'Подтверждено!' : 'Отмечено как устаревшее');
  }

  // Canvas screenshot loader & redact
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasCanvasImage(true);
      };
      img.src = String(ev.target?.result || '');
    };
    reader.readAsDataURL(file);
  }

  function drawRedact(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Submit new report (+ create store/location if needed + upload screenshot to Storage)
  async function handleSubmitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setSheetOpen(false);
      setActiveTab('profile');
      showToast('Сначала войдите или зарегистрируйтесь (занимает 5 секунд)');
      return;
    }
    setSheetSubmitting(true);

    try {
      let storeId = sheetStoreId;
      if (!storeId) {
        const newName = sheetStoreSearch.trim();
        if (!newName) {
          showToast('Выберите магазин или введите название нового');
          setSheetSubmitting(false);
          return;
        }
        const catGroup = mccs.find((m) => m.code === sheetMcc)?.group_name || 'Новое место';
        const { data: createdStore, error: storeErr } = await supabase
          .from('stores')
          .insert({
            slug: slugify(newName),
            name: newName,
            category_tag: catGroup,
            is_online_only: sheetPayment === 'online',
            created_by: user.id,
          })
          .select()
          .single();
        if (storeErr || !createdStore) throw new Error(storeErr?.message || 'Не удалось создать магазин');
        setStores((prev) => [createdStore, ...prev]);
        storeId = createdStore.id;
      }

      let locationId: string | null = null;
      if (sheetAddress.trim()) {
        const { data: createdLoc } = await supabase
          .from('store_locations')
          .insert({ store_id: storeId, address: sheetAddress.trim(), city: 'Москва' })
          .select()
          .single();
        if (createdLoc) {
          setLocations((prev) => [...prev, createdLoc]);
          locationId = createdLoc.id;
        }
      }

      let screenshotUrl = '';
      if (hasCanvasImage && canvasRef.current) {
        const blob: Blob | null = await new Promise((resolve) =>
          canvasRef.current?.toBlob((b) => resolve(b), 'image/png')
        );
        if (blob) {
          const path = `${user.id}/${Date.now()}.png`;
          const { error: upErr } = await supabase.storage
            .from('screenshots')
            .upload(path, blob, { contentType: 'image/png' });
          if (upErr) throw new Error(`Ошибка загрузки скриншота: ${upErr.message}`);
          screenshotUrl = supabase.storage.from('screenshots').getPublicUrl(path).data.publicUrl;
        }
      }

      const { data: createdRep, error: repErr } = await supabase
        .from('reports')
        .insert({
          store_id: storeId,
          location_id: locationId,
          user_id: user.id,
          mcc_code: sheetMcc,
          payment_method: sheetPayment,
          bank_id: sheetBankId,
          screenshot_url: screenshotUrl || 'https://placehold.co/320x190/1e293b/ffffff?text=Check',
          comment: sheetComment.trim() || null,
        })
        .select()
        .single();

      if (repErr || !createdRep) throw new Error(repErr?.message || 'Не удалось сохранить чек');

      setReports((prev) => [createdRep, ...prev]);
      setSheetOpen(false);
      setSelectedStoreId(storeId);
      setSheetComment('');
      setSheetAddress('');
      setHasCanvasImage(false);
      showToast('Чек сохранён в базе Supabase!');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSheetSubmitting(false);
    }
  }

  function openSheet(preselectStoreId?: string | null) {
    const targetId = preselectStoreId ?? selectedStoreId;
    setSheetStoreId(targetId || null);
    setSheetStoreSearch('');
    setSheetAddress('');
    setSheetComment('');
    setHasCanvasImage(false);
    setSheetOpen(true);
  }

  const activeStore = stores.find((s) => s.id === selectedStoreId) || null;
  const filteredStores = stores.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQ =
      !q || s.name.toLowerCase().includes(q) || s.category_tag.toLowerCase().includes(q);
    const matchesChip = homeChip === 'all' || s.category_tag === homeChip;
    return matchesQ && matchesChip;
  });

  const sheetMatchingStores = stores.filter(
    (s) =>
      !sheetStoreSearch.trim() ||
      s.name.toLowerCase().includes(sheetStoreSearch.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 shadow-2xl flex flex-col relative">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeStore ? (
              <button
                type="button"
                onClick={() => setSelectedStoreId(null)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                ЧК
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-base font-extrabold leading-tight truncate">
                {activeStore
                  ? activeStore.name
                  : activeTab === 'home'
                  ? 'ЧейКэш'
                  : activeTab === 'categories'
                  ? 'Где сработает кешбэк'
                  : 'Мои банки и профиль'}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                {activeStore
                  ? activeStore.category_tag
                  : user
                  ? `Вы вошли: ${user.email}`
                  : 'Какая категория сработает на кассе'}
              </p>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 pb-24 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400">Загружаем базу ЧейКэш...</div>
          ) : activeStore ? (
            /* ================= STORE VIEW ================= */
            (() => {
              const storeLocs = locations.filter((l) => l.store_id === activeStore.id);
              const stats = computeStoreStats(
                activeStore.id,
                reports,
                votes,
                mccs,
                selectedLocationId,
                selectedPayment
              );
              return (
                <div className="space-y-4">
                  <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <StoreLogo store={activeStore} size="lg" />
                        <div className="min-w-0">
                          <h2 className="text-base font-extrabold truncate">{activeStore.name}</h2>
                          <p className="text-xs text-slate-500">
                            Последний чек: {formatDaysAgo(stats.freshestDate)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          stats.reliability.tone === 'emerald'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : stats.reliability.tone === 'amber'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {stats.reliability.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <select
                        value={selectedLocationId}
                        onChange={(e) => setSelectedLocationId(e.target.value)}
                        className="flex-1 min-w-0 text-xs font-semibold bg-slate-100 rounded-xl px-3 py-2"
                      >
                        <option value="all">Вся сеть ({storeLocs.length} адр.)</option>
                        {storeLocs.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.address}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => openSheet(activeStore.id)}
                        className="shrink-0 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                      >
                        + Уточнить
                      </button>
                    </div>
                  </div>

                  {stats.top && (
                    <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Как засчитают ваши банки
                      </h3>
                      {banks
                        .filter((b) => selectedBankIds.includes(b.id))
                        .map((bank) => {
                          const map = getBankCategory(bank.slug, stats.top!.mcc, mccs);
                          return (
                            <div
                              key={bank.id}
                              className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-100"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center"
                                  style={{ backgroundColor: bank.color_hex, color: bank.text_hex }}
                                >
                                  {bank.short_label}
                                </span>
                                <span className="text-xs font-semibold">{bank.name}</span>
                              </div>
                              <span
                                className={`text-xs font-bold ${
                                  map.excluded ? 'text-rose-600' : 'text-emerald-600'
                                }`}
                              >
                                {map.excluded ? 'Исключение (0%)' : map.cat}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  )}

                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold">Категории по отзывам</h3>
                      <span className="text-[11px] text-slate-400">{stats.reports.length} чек.</span>
                    </div>
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                      {Object.entries(PAYMENT_LABELS).map(([k, label]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setSelectedPayment(k)}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                            selectedPayment === k
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {stats.breakdown.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-3">
                        Пока нет чеков. Нажмите «+ Уточнить», чтобы добавить первый!
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {stats.breakdown.map((item, idx) => (
                          <div key={item.mcc} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="font-bold">{item.title}</span>
                              <span className="font-extrabold text-indigo-600">{item.percent}%</span>
                            </div>
                            <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  idx === 0 ? 'bg-indigo-600' : 'bg-slate-400'
                                }`}
                                style={{ width: `${item.percent}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="text-sm font-bold">Лента подтверждений ({stats.reports.length})</h3>
                    {stats.reports.map((r) => {
                      const bank = banks.find((b) => b.id === r.bank_id);
                      const catLabel = getBankCategory(bank?.slug, r.mcc_code, mccs).cat;
                      const confirms = votes.filter(
                        (v) => v.report_id === r.id && v.vote === 'confirm'
                      ).length;
                      return (
                        <div
                          key={r.id}
                          className="bg-white rounded-2xl p-3.5 border border-slate-200 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700">
                                {catLabel}
                              </span>
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600">
                                {PAYMENT_LABELS[r.payment_method]}
                              </span>
                              {bank && (
                                <span
                                  className="text-[11px] font-bold px-2 py-0.5 rounded-lg"
                                  style={{ backgroundColor: bank.color_hex, color: bank.text_hex }}
                                >
                                  {bank.name}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-slate-400">
                              {formatDaysAgo(r.created_at)}
                            </span>
                          </div>
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => setLightboxUrl(r.screenshot_url)}
                              className="w-24 h-16 rounded-xl overflow-hidden border border-slate-200 shrink-0"
                            >
                              <img
                                src={r.screenshot_url}
                                alt="Чек"
                                className="w-full h-full object-cover"
                              />
                            </button>
                            <p className="text-xs text-slate-700 leading-relaxed">
                              {r.comment || 'Подтверждение скриншотом из банка'}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() => handleVote(r.id, 'confirm')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-xs font-semibold text-slate-700"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" /> У меня так же ({confirms})
                            </button>
                            <button
                              type="button"
                              onClick={() => handleVote(r.id, 'outdated')}
                              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600"
                            >
                              <Flag className="w-3 h-3" /> Устарело
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()
          ) : activeTab === 'home' ? (
            /* ================= HOME TAB ================= */
            <div className="space-y-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Магазин, кофейня или категория..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {['all', 'Супермаркеты', 'Кофейни', 'Аптеки', 'Красота', 'Маркетплейсы'].map(
                  (ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setHomeChip(ch)}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                        homeChip === ch
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {ch === 'all' ? 'Все' : ch}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-100 rounded-2xl px-3.5 py-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-xs font-semibold text-indigo-900 shrink-0">Мои банки:</span>
                  {banks
                    .filter((b) => selectedBankIds.includes(b.id))
                    .map((b) => (
                      <span
                        key={b.id}
                        className="px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0"
                        style={{ backgroundColor: b.color_hex, color: b.text_hex }}
                      >
                        {b.name}
                      </span>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="text-xs font-semibold text-indigo-600 shrink-0 ml-2"
                >
                  Изменить
                </button>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">Места и магазины ({filteredStores.length})</h2>
                  <button
                    type="button"
                    onClick={() => openSheet(null)}
                    className="text-xs font-semibold text-indigo-600"
                  >
                    + Добавить место
                  </button>
                </div>

                {filteredStores.map((store) => {
                  const stats = computeStoreStats(store.id, reports, votes, mccs);
                  return (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => {
                        setSelectedStoreId(store.id);
                        setSelectedLocationId('all');
                        setSelectedPayment('all');
                      }}
                      className="w-full text-left bg-white hover:bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 shadow-sm space-y-2.5 transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <StoreLogo store={store} />
                          <div className="min-w-0">
                            <div className="font-bold text-sm truncate">{store.name}</div>
                            <div className="text-xs text-slate-500">
                              {store.category_tag} · {store.is_online_only ? 'Онлайн' : 'Офлайн'}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            stats.reliability.tone === 'emerald'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : stats.reliability.tone === 'amber'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {stats.reliability.label}
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                        {stats.top ? (
                          <span className="font-bold text-slate-800">
                            {stats.top.percent}% — {stats.top.title}
                          </span>
                        ) : (
                          <span className="text-slate-400">Пока нет чеков — отметьте первым</span>
                        )}
                        <span className="text-[11px] text-slate-400">
                          {formatDaysAgo(stats.freshestDate)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : activeTab === 'categories' ? (
            /* ================= CATEGORIES TAB ================= */
            (() => {
              const revBank = banks.find((b) => b.id === reverseBankId);
              const cats = Array.from(
                new Set(mccs.map((m) => getBankCategory(revBank?.slug, m.code, mccs).cat))
              );
              const matchingMccs = mccs
                .filter((m) => getBankCategory(revBank?.slug, m.code, mccs).cat === reverseCategory)
                .map((m) => m.code);
              const matchingStores = stores
                .map((store) => {
                  const st = computeStoreStats(store.id, reports, votes, mccs);
                  const pct = st.breakdown
                    .filter((b) => matchingMccs.includes(b.mcc))
                    .reduce((acc, b) => acc + b.percent, 0);
                  return { store, pct };
                })
                .filter((x) => x.pct > 0)
                .sort((a, b) => b.pct - a.pct);

              return (
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase mb-2">
                        1. Выберите банк
                      </span>
                      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                        {banks.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setReverseBankId(b.id)}
                            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold ${
                              reverseBankId === b.id ? 'ring-2 ring-indigo-500' : 'opacity-75'
                            }`}
                            style={{ backgroundColor: b.color_hex, color: b.text_hex }}
                          >
                            {b.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-slate-400 uppercase mb-2">
                        2. Выпавшая категория кешбэка
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cats.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setReverseCategory(c)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                              reverseCategory === c
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-sm font-bold">Проверенные места ({matchingStores.length})</h2>
                    {matchingStores.length === 0 ? (
                      <div className="bg-white rounded-2xl p-5 text-center text-xs text-slate-500 border border-slate-200">
                        Пока нет подтверждённых чеков для категории «{reverseCategory}».
                      </div>
                    ) : (
                      matchingStores.map(({ store, pct }) => (
                        <button
                          key={store.id}
                          type="button"
                          onClick={() => setSelectedStoreId(store.id)}
                          className="w-full text-left bg-white rounded-2xl p-3.5 border border-slate-200 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <StoreLogo store={store} />
                            <span className="text-sm font-bold">{store.name}</span>
                          </div>
                          <span className="text-sm font-extrabold text-emerald-600">{pct}%</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })()
          ) : (
            /* ================= PROFILE & BANKS TAB ================= */
            <div className="space-y-4">
              {user ? (
                <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl p-4 text-white flex items-center justify-between">
                  <div>
                    <div className="text-xs text-indigo-100">Аккаунт подключён</div>
                    <div className="text-sm font-bold mt-0.5">{user.email}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => supabase.auth.signOut()}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Выйти
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-4 border border-indigo-200 space-y-2.5">
                  <h2 className="text-sm font-bold">Вход / Регистрация</h2>
                  <p className="text-xs text-slate-500">
                    Нужно, чтобы добавлять новые места, банки и скриншоты в базу.
                  </p>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="Ваш email"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Пароль (от 6 символов)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => handleAuth('signin')}
                      className="py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                    >
                      Войти
                    </button>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={() => handleAuth('signup')}
                      className="py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                    >
                      Регистрация
                    </button>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">Мои банки и карты</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddBank(!showAddBank)}
                    className="text-xs font-semibold text-indigo-600"
                  >
                    {showAddBank ? 'Скрыть' : '+ Добавить'}
                  </button>
                </div>

                {showAddBank && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-indigo-200 space-y-2">
                    <input
                      type="text"
                      value={newBankName}
                      onChange={(e) => setNewBankName(e.target.value)}
                      placeholder="Например: Совкомбанк Халва"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                    />
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1.5">
                        {['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#0ea5e9'].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setNewBankColor(c)}
                            className={`w-6 h-6 rounded-full border-2 ${
                              newBankColor === c ? 'border-slate-900' : 'border-transparent'
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleAddCustomBank}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold"
                      >
                        Сохранить
                      </button>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  {banks.map((b) => {
                    const checked = selectedBankIds.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() =>
                          setSelectedBankIds((prev) =>
                            checked ? prev.filter((id) => id !== b.id) : [...prev, b.id]
                          )
                        }
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border ${
                          checked ? 'bg-indigo-50/70 border-indigo-300' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center"
                            style={{ backgroundColor: b.color_hex, color: b.text_hex }}
                          >
                            {b.short_label}
                          </span>
                          <span className="text-sm font-semibold">{b.name}</span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            checked ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Bottom Tab Bar (Вариант 1: ровный таббар) */}
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-2 pt-2 pb-3 grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => {
              setSelectedStoreId(null);
              setActiveTab('home');
            }}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl text-[11px] font-semibold ${
              !activeStore && activeTab === 'home' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span>Главная</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedStoreId(null);
              setActiveTab('categories');
            }}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl text-[11px] font-semibold ${
              !activeStore && activeTab === 'categories' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span>Категории</span>
          </button>
          <button
            type="button"
            onClick={() => openSheet()}
            className="flex flex-col items-center gap-1 py-1 rounded-xl text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Отметить</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedStoreId(null);
              setActiveTab('profile');
            }}
            className={`flex flex-col items-center gap-1 py-1 rounded-xl text-[11px] font-semibold ${
              !activeStore && activeTab === 'profile' ? 'text-indigo-600' : 'text-slate-500'
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span>Мои банки</span>
          </button>
        </nav>

        {/* Bottom Sheet: Отметить */}
        {sheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl max-h-[90vh] flex flex-col shadow-2xl">
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold">Отметить категорию</h2>
                  <p className="text-xs text-slate-500">Запись сохранится в базу Supabase</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmitReport} className="overflow-y-auto p-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Магазин (поиск или новый)
                  </label>
                  {sheetStoreId ? (
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs">
                      <span className="font-bold text-indigo-900">
                        {stores.find((s) => s.id === sheetStoreId)?.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSheetStoreId(null)}
                        className="text-indigo-600 font-semibold"
                      >
                        Изменить
                      </button>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={sheetStoreSearch}
                        onChange={(e) => setSheetStoreSearch(e.target.value)}
                        placeholder="Введите название магазина..."
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                      />
                      {sheetMatchingStores.length > 0 && (
                        <div className="mt-1 rounded-xl border border-slate-200 max-h-32 overflow-y-auto divide-y divide-slate-100">
                          {sheetMatchingStores.slice(0, 5).map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setSheetStoreId(s.id)}
                              className="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-slate-50"
                            >
                              {s.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Адрес точки (опционально)
                  </label>
                  <input
                    type="text"
                    value={sheetAddress}
                    onChange={(e) => setSheetAddress(e.target.value)}
                    placeholder="Например: ул. Покровка, 28"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 mb-1">
                    Способ оплаты
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['pos', 'self_checkout', 'online', 'delivery', 'sbp'] as const).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setSheetPayment(pm)}
                        className={`py-2 rounded-xl text-xs font-semibold border ${
                          sheetPayment === pm
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {PAYMENT_LABELS[pm]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Банк</label>
                    <select
                      value={sheetBankId}
                      onChange={(e) => setSheetBankId(Number(e.target.value))}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold"
                    >
                      {banks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Категория в чеке
                    </label>
                    <select
                      value={sheetMcc}
                      onChange={(e) => setSheetMcc(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold"
                    >
                      {mccs.map((m) => (
                        <option key={m.code} value={m.code}>
                          {m.label_ru}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" /> Скриншот чека
                    </span>
                    <label className="px-2.5 py-1 rounded-lg bg-slate-200 text-xs font-semibold cursor-pointer">
                      Выбрать файл
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={190}
                    onPointerDown={(e) => {
                      isDrawingRef.current = true;
                      drawRedact(e);
                    }}
                    onPointerMove={(e) => {
                      if (isDrawingRef.current) drawRedact(e);
                    }}
                    onPointerUp={() => {
                      isDrawingRef.current = false;
                    }}
                    className={`w-full rounded-xl border border-slate-200 bg-slate-900 touch-none cursor-crosshair ${
                      hasCanvasImage ? 'block' : 'hidden'
                    }`}
                  />
                  {hasCanvasImage && (
                    <p className="text-[11px] text-slate-500">
                      Проведите мышкой/пальцем по картинке, чтобы замазать сумму или номер карты.
                    </p>
                  )}
                </div>

                <textarea
                  value={sheetComment}
                  onChange={(e) => setSheetComment(e.target.value)}
                  maxLength={140}
                  rows={2}
                  placeholder="Короткая пометка (до 140 символов)..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs resize-none"
                />

                <button
                  type="submit"
                  disabled={sheetSubmitting}
                  className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {sheetSubmitting ? 'Сохраняем...' : 'Опубликовать в базу'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Lightbox */}
        {lightboxUrl && (
          <div
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
          >
            <img src={lightboxUrl} alt="Скриншот" className="max-w-sm w-full rounded-2xl" />
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}