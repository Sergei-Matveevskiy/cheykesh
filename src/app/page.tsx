'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  BankRow,
  LocationRow,
  MccRow,
  MonthlyCashbackMap,
  PAYMENT_LABELS,
  ProfileRow,
  ReportRow,
  StoreRow,
  VoteRow,
  computeBestBankHint,
  computeStoreStats,
  distanceMeters,
  formatDaysAgo,
  getBankCategory,
  getFaviconUrl,
  getKarmaLevel,
  getMonthKey,
  getMonthNameRu,
  normalizeAddress,
  normalizeStoreName,
  slugify,
} from '@/lib/cheykesh';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Check,
  Compass,
  Crosshair,
  Flag,
  Layers,
  LogOut,
  MapPin,
  Pencil,
  PlusCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  ThumbsUp,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';

const LocationMap = dynamic(() => import('@/components/LocationMap'), { ssr: false });

function StoreLogo({ store, size = 'md' }: { store: StoreRow; size?: 'md' | 'lg' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const cls = size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const customImg = !imgFailed ? store.logo_url || getFaviconUrl(store.website) : null;

  if (customImg) {
    return (
      <div className={`${cls} rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm shrink-0 flex items-center justify-center`}>
        <img
          src={customImg}
          alt={store.name}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-1"
        />
      </div>
    );
  }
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

type NominatimHit = { display: string; lat: number; lng: number };

export default function CheyKeshApp() {
  const [user, setUser] = useState<User | null>(null);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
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
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [selectedBankIds, setSelectedBankIds] = useState<number[]>([]);
  const [favoriteStoreIds, setFavoriteStoreIds] = useState<string[]>([]);
  const [monthlyCashback, setMonthlyCashback] = useState<MonthlyCashbackMap>({});
  const [showMonthlyPrompt, setShowMonthlyPrompt] = useState(false);
  const [showCashbackEditor, setShowCashbackEditor] = useState(false);
  const [cbEditorBankId, setCbEditorBankId] = useState<number>(1);
  const [cbEditorMcc, setCbEditorMcc] = useState<string>('5411');
  const [cbEditorPercent, setCbEditorPercent] = useState<number>(5);

  const [reverseBankId, setReverseBankId] = useState<number>(1);
  const [reverseCategory, setReverseCategory] = useState<string>('Супермаркеты и продукты');
  const [toast, setToast] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Auth form
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Add custom bank
  const [showAddBank, setShowAddBank] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newBankColor, setNewBankColor] = useState('#6366f1');

  // Edit / merge / delete store modal
  const [editingStore, setEditingStore] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCategoryTag, setEditCategoryTag] = useState('');
  const [editWebsite, setEditWebsite] = useState('');
  const [editLogoFile, setEditLogoFile] = useState<File | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Bottom sheet ("Отметить")
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetStoreSearch, setSheetStoreSearch] = useState('');
  const [sheetStoreId, setSheetStoreId] = useState<string | null>(null);
  const [sheetNewWebsite, setSheetNewWebsite] = useState('');
  const [sheetNewLogoFile, setSheetNewLogoFile] = useState<File | null>(null);
  const [sheetAddress, setSheetAddress] = useState('');
  const [sheetCoords, setSheetCoords] = useState<{ lat: number; lng: number }>({
    lat: 55.759978,
    lng: 37.64975,
  });
  const [addrSuggestions, setAddrSuggestions] = useState<NominatimHit[]>([]);
  const [sheetPayment, setSheetPayment] = useState<ReportRow['payment_method']>('pos');
  const [sheetBankId, setSheetBankId] = useState<number>(1);
  const [sheetMcc, setSheetMcc] = useState<string>('5411');
  const [sheetComment, setSheetComment] = useState('');
  const [sheetSubmitting, setSheetSubmitting] = useState(false);
  const [hasCanvasImage, setHasCanvasImage] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const monthKey = getMonthKey();
  const monthName = getMonthNameRu();

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  // Load persisted local preferences immediately
  useEffect(() => {
    try {
      const savedBanks = localStorage.getItem('cheykesh_selected_banks');
      if (savedBanks) setSelectedBankIds(JSON.parse(savedBanks));
      const savedFavs = localStorage.getItem('cheykesh_favorites');
      if (savedFavs) setFavoriteStoreIds(JSON.parse(savedFavs));
      const savedCb = localStorage.getItem('cheykesh_monthly_cb');
      if (savedCb) setMonthlyCashback(JSON.parse(savedCb));

      // 1-го числа каждого месяца спрашиваем о заполнении повышенного кешбэка
      const today = new Date();
      if (today.getDate() === 1) {
        const answeredMonth = localStorage.getItem('cheykesh_cb_prompt_month');
        const snoozeUntil = Number(localStorage.getItem('cheykesh_cb_snooze_until') || '0');
        if (answeredMonth !== monthKey && Date.now() >= snoozeUntil) {
          setShowMonthlyPrompt(true);
        }
      }
    } catch (_) {}
  }, [monthKey]);

  async function loadAllData() {
    setLoading(true);
    const [sRes, lRes, bRes, mRes, rRes, vRes, pRes] = await Promise.all([
      supabase.from('stores').select('*').order('name'),
      supabase.from('store_locations').select('*'),
      supabase.from('banks').select('*').order('id'),
      supabase.from('mcc_codes').select('*').order('code'),
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('report_votes').select('*'),
      supabase.from('profiles').select('*'),
    ]);

    if (sRes.data) setStores(sRes.data);
    if (lRes.data) setLocations(lRes.data);
    if (bRes.data) {
      setBanks(bRes.data);
      if (bRes.data.length > 0) {
        setReverseBankId((prev) => prev || bRes.data[0].id);
        setSheetBankId((prev) => prev || bRes.data[0].id);
        setCbEditorBankId((prev) => prev || bRes.data[0].id);
        setSelectedBankIds((prev) => {
          if (prev.length > 0) return prev;
          try {
            const ls = localStorage.getItem('cheykesh_selected_banks');
            if (ls) {
              const parsed = JSON.parse(ls);
              if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
          } catch (_) {}
          return bRes.data.slice(0, 2).map((b: BankRow) => b.id);
        });
      }
    }
    if (mRes.data) setMccs(mRes.data);
    if (rRes.data) setReports(rRes.data);
    if (vRes.data) setVotes(vRes.data);
    if (pRes.data) setProfiles(pRes.data);
    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null);
    });
    loadAllData();
    return () => sub.subscription.unsubscribe();
  }, []);

  // Sync profile preferences from Supabase when logged in
  const myProfile = useMemo(
    () => profiles.find((p) => p.id === user?.id) || null,
    [profiles, user]
  );

  useEffect(() => {
    if (!myProfile) return;
    if (myProfile.selected_bank_ids && myProfile.selected_bank_ids.length > 0) {
      setSelectedBankIds(myProfile.selected_bank_ids);
      try {
        localStorage.setItem('cheykesh_selected_banks', JSON.stringify(myProfile.selected_bank_ids));
      } catch (_) {}
    }
    if (myProfile.favorite_store_ids && myProfile.favorite_store_ids.length > 0) {
      setFavoriteStoreIds(myProfile.favorite_store_ids);
      try {
        localStorage.setItem('cheykesh_favorites', JSON.stringify(myProfile.favorite_store_ids));
      } catch (_) {}
    }
    if (myProfile.monthly_cashback && Object.keys(myProfile.monthly_cashback).length > 0) {
      setMonthlyCashback(myProfile.monthly_cashback);
      try {
        localStorage.setItem('cheykesh_monthly_cb', JSON.stringify(myProfile.monthly_cashback));
      } catch (_) {}
    }
  }, [myProfile]);

  // Nominatim address autocomplete (debounced)
  useEffect(() => {
    if (!sheetOpen) return;
    const q = sheetAddress.trim();
    if (q.length < 4) {
      setAddrSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=ru&limit=4&q=${encodeURIComponent(q)}`
        );
        const data = await res.json();
        if (Array.isArray(data)) {
          const formatted: NominatimHit[] = data.map((item: {
            lat: string;
            lon: string;
            display_name: string;
            address?: Record<string, string>;
          }) => {
            const a = item.address || {};
            const city = a.city || a.town || a.village || '';
            const road = a.road || a.pedestrian || '';
            const house = a.house_number ? `д. ${a.house_number}` : '';
            const parts = [city ? `г. ${city}` : '', road, house].filter(Boolean);
            return {
              display: parts.length >= 2 ? parts.join(', ') : item.display_name.split(',').slice(0, 3).join(','),
              lat: Number(item.lat),
              lng: Number(item.lon),
            };
          });
          setAddrSuggestions(formatted);
        }
      } catch (_) {
        setAddrSuggestions([]);
      }
    }, 550);
    return () => clearTimeout(timer);
  }, [sheetAddress, sheetOpen]);

  // Persist selected banks
  async function toggleBankSelection(bankId: number) {
    const next = selectedBankIds.includes(bankId)
      ? selectedBankIds.filter((id) => id !== bankId)
      : [...selectedBankIds, bankId];
    setSelectedBankIds(next);
    try {
      localStorage.setItem('cheykesh_selected_banks', JSON.stringify(next));
    } catch (_) {}
    if (user) {
      await supabase.from('profiles').update({ selected_bank_ids: next }).eq('id', user.id);
    }
  }

  // Persist favorites
  async function toggleFavorite(storeId: string) {
    const next = favoriteStoreIds.includes(storeId)
      ? favoriteStoreIds.filter((id) => id !== storeId)
      : [...favoriteStoreIds, storeId];
    setFavoriteStoreIds(next);
    try {
      localStorage.setItem('cheykesh_favorites', JSON.stringify(next));
    } catch (_) {}
    if (user) {
      await supabase.from('profiles').update({ favorite_store_ids: next }).eq('id', user.id);
    }
    showToast(next.includes(storeId) ? 'Добавлено в избранное' : 'Убрано из избранного');
  }

  // Persist monthly cashback
  async function saveMonthlyCashback(next: MonthlyCashbackMap) {
    setMonthlyCashback(next);
    try {
      localStorage.setItem('cheykesh_monthly_cb', JSON.stringify(next));
    } catch (_) {}
    if (user) {
      await supabase.from('profiles').update({ monthly_cashback: next }).eq('id', user.id);
    }
  }

  function handleAddMonthlyEntry() {
    const curMonth = { ...(monthlyCashback[monthKey] || {}) };
    const bankEntries = [...(curMonth[String(cbEditorBankId)] || [])].filter(
      (e) => e.mcc !== cbEditorMcc
    );
    bankEntries.push({ mcc: cbEditorMcc, percent: cbEditorPercent });
    curMonth[String(cbEditorBankId)] = bankEntries;
    saveMonthlyCashback({ ...monthlyCashback, [monthKey]: curMonth });
    showToast('Категория на месяц сохранена');
  }

  function handleRemoveMonthlyEntry(bankId: string, mcc: string) {
    const curMonth = { ...(monthlyCashback[monthKey] || {}) };
    curMonth[bankId] = (curMonth[bankId] || []).filter((e) => e.mcc !== mcc);
    saveMonthlyCashback({ ...monthlyCashback, [monthKey]: curMonth });
  }

  // Geolocation helper
  function requestGeo(onGot: (lat: number, lng: number) => void) {
    if (!navigator.geolocation) {
      showToast('Геолокация не поддерживается браузером');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        onGot(coords.lat, coords.lng);
        showToast('Местоположение определено');
      },
      () => showToast('Не удалось получить доступ к геолокации'),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }

  // Auth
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
    if (res.error) showToast(res.error.message);
    else {
      showToast(mode === 'signup' ? 'Аккаунт создан!' : 'Вы вошли в аккаунт');
      setAuthPassword('');
      loadAllData();
    }
  }

  // Add custom bank
  async function handleAddCustomBank() {
    if (!user) {
      showToast('Сначала войдите в аккаунт');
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

    if (error) showToast(`Ошибка: ${error.message}`);
    else if (data) {
      setBanks((prev) => [...prev, data]);
      toggleBankSelection(data.id);
      setNewBankName('');
      setShowAddBank(false);
      showToast(`Банк «${name}» добавлен!`);
    }
  }

  // Vote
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
    showToast(vote === 'confirm' ? 'Подтверждено! (+2 кармы)' : 'Отмечено как устаревшее');
  }

  // Upload logo helper
  async function uploadLogoFile(file: File): Promise<string | null> {
    if (!user) return null;
    const ext = file.name.split('.').pop() || 'png';
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('logos').upload(path, file);
    if (error) {
      showToast(`Ошибка загрузки логотипа: ${error.message}`);
      return null;
    }
    return supabase.storage.from('logos').getPublicUrl(path).data.publicUrl;
  }

  // High-resolution proportional screenshot canvas (fixes blur/squish bug!)
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const maxW = 1000;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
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
    const radius = Math.max(14, canvas.width * 0.032);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Submit new report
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
        let logoUrl: string | null = null;
        if (sheetNewLogoFile) logoUrl = await uploadLogoFile(sheetNewLogoFile);

        const catGroup = mccs.find((m) => m.code === sheetMcc)?.group_name || 'Новое место';
        const { data: createdStore, error: storeErr } = await supabase
          .from('stores')
          .insert({
            slug: slugify(newName),
            name: newName,
            category_tag: catGroup,
            logo_url: logoUrl,
            website: sheetNewWebsite.trim() || null,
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
        const normNew = normalizeAddress(sheetAddress);
        const existingLoc = locations.find(
          (l) => l.store_id === storeId && normalizeAddress(l.address) === normNew
        );
        if (existingLoc) {
          locationId = existingLoc.id;
        } else {
          const { data: createdLoc } = await supabase
            .from('store_locations')
            .insert({
              store_id: storeId,
              address: sheetAddress.trim(),
              city: 'РФ',
              lat: sheetCoords.lat,
              lng: sheetCoords.lng,
            })
            .select()
            .single();
          if (createdLoc) {
            setLocations((prev) => [...prev, createdLoc]);
            locationId = createdLoc.id;
          }
        }
      }

      let screenshotUrl = '';
      if (hasCanvasImage && canvasRef.current) {
        const blob: Blob | null = await new Promise((resolve) =>
          canvasRef.current?.toBlob((b) => resolve(b), 'image/jpeg', 0.88)
        );
        if (blob) {
          const path = `${user.id}/${Date.now()}.jpg`;
          const { error: upErr } = await supabase.storage
            .from('screenshots')
            .upload(path, blob, { contentType: 'image/jpeg' });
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
          screenshot_url: screenshotUrl || 'https://placehold.co/400x220/1e293b/ffffff?text=Check',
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
      setSheetNewWebsite('');
      setSheetNewLogoFile(null);
      setHasCanvasImage(false);
      showToast('Чек опубликован! (+10 кармы)');
      loadAllData();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSheetSubmitting(false);
    }
  }

  // Edit / merge / delete store
  async function handleSaveStoreEdit() {
    if (!activeStore) return;
    let logoUrl = activeStore.logo_url || null;
    if (editLogoFile) {
      const uploaded = await uploadLogoFile(editLogoFile);
      if (uploaded) logoUrl = uploaded;
    }
    const { data, error } = await supabase
      .from('stores')
      .update({
        name: editName.trim() || activeStore.name,
        category_tag: editCategoryTag.trim() || activeStore.category_tag,
        website: editWebsite.trim() || null,
        logo_url: logoUrl,
      })
      .eq('id', activeStore.id)
      .select()
      .single();

    if (error) showToast(error.message);
    else if (data) {
      setStores((prev) => prev.map((s) => (s.id === data.id ? data : s)));
      setEditingStore(false);
      setEditLogoFile(null);
      showToast('Карточка обновлена');
    }
  }

  async function handleMergeStore() {
    if (!activeStore || !mergeTargetId) return;
    await supabase.from('reports').update({ store_id: mergeTargetId }).eq('store_id', activeStore.id);
    await supabase.from('stores').delete().eq('id', activeStore.id);
    setEditingStore(false);
    setSelectedStoreId(mergeTargetId);
    showToast('Дубль объединён, все чеки перенесены');
    loadAllData();
  }

  async function handleDeleteStore() {
    if (!activeStore) return;
    const { error } = await supabase.from('stores').delete().eq('id', activeStore.id);
    if (error) showToast(error.message);
    else {
      setStores((prev) => prev.filter((s) => s.id !== activeStore.id));
      setEditingStore(false);
      setConfirmDelete(false);
      setSelectedStoreId(null);
      showToast('Карточка удалена');
    }
  }

  function openSheet(preselectStoreId?: string | null, prefillName = '') {
    const targetId = preselectStoreId !== undefined ? preselectStoreId : selectedStoreId;
    setSheetStoreId(targetId || null);
    setSheetStoreSearch(prefillName);
    setSheetAddress('');
    setSheetNewWebsite('');
    setSheetNewLogoFile(null);
    setSheetComment('');
    setHasCanvasImage(false);
    setAddrSuggestions([]);
    if (userCoords) setSheetCoords(userCoords);
    setSheetOpen(true);
  }

  const activeStore = stores.find((s) => s.id === selectedStoreId) || null;
  const isAdmin = (myProfile?.trust_level || 1) >= 3;
  const canEditActiveStore = useMemo(() => {
    if (!activeStore || !user) return false;
    if (isAdmin) return true;
    if (activeStore.created_by !== user.id) return false;
    const otherPeopleReports = reports.filter(
      (r) => r.store_id === activeStore.id && r.user_id !== user.id
    );
    return otherPeopleReports.length === 0;
  }, [activeStore, user, isAdmin, reports]);

  // Smart store search on home (with fuzzy matching, favorites & nearby sort)
  const filteredStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const normQ = normalizeStoreName(q);
    let list = stores.filter((s) => {
      const matchesQ =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.category_tag.toLowerCase().includes(q) ||
        (normQ.length >= 3 && normalizeStoreName(s.name).includes(normQ));
      if (!matchesQ) return false;
      if (homeChip === 'favorites') return favoriteStoreIds.includes(s.id);
      if (homeChip === 'nearby') return !s.is_online_only;
      if (homeChip !== 'all') return s.category_tag === homeChip;
      return true;
    });
    if (homeChip === 'nearby' && userCoords) {
      list = [...list].sort((a, b) => {
        const locA = locations.find((l) => l.store_id === a.id && l.lat && l.lng);
        const locB = locations.find((l) => l.store_id === b.id && l.lat && l.lng);
        const dA = locA ? distanceMeters(userCoords.lat, userCoords.lng, locA.lat!, locA.lng!) : 999999;
        const dB = locB ? distanceMeters(userCoords.lat, userCoords.lng, locB.lat!, locB.lng!) : 999999;
        return dA - dB;
      });
    }
    return list;
  }, [stores, searchQuery, homeChip, favoriteStoreIds, userCoords, locations]);

  // Fuzzy duplicate detection in sheet
  const sheetMatchingStores = useMemo(() => {
    const q = sheetStoreSearch.trim().toLowerCase();
    const normQ = normalizeStoreName(q);
    if (!q) return stores.slice(0, 5);
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (normQ.length >= 3 && normalizeStoreName(s.name).includes(normQ))
    );
  }, [stores, sheetStoreSearch]);

  // Existing DB address match ("Вы имели в виду...")
  const dbAddressMatch = useMemo(() => {
    if (!sheetStoreId || sheetAddress.trim().length < 3) return null;
    const normInput = normalizeAddress(sheetAddress);
    if (normInput.length < 3) return null;
    return (
      locations.find(
        (l) =>
          l.store_id === sheetStoreId &&
          l.address.toLowerCase() !== sheetAddress.trim().toLowerCase() &&
          (normalizeAddress(l.address).includes(normInput) || normInput.includes(normalizeAddress(l.address)))
      ) || null
    );
  }, [sheetStoreId, sheetAddress, locations]);

  const karmaInfo = getKarmaLevel(myProfile?.karma || 0);
  const currentMonthCb = monthlyCashback[monthKey] || {};

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex justify-center">
      <div className="w-full max-w-md min-h-screen bg-slate-50 shadow-2xl flex flex-col relative">
        {/* Единая шапка сервиса во всех основных вкладках */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {activeStore ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedStoreId(null);
                  setEditingStore(false);
                }}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 shrink-0"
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
                {activeStore ? activeStore.name : 'ЧейКэш'}
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                {activeStore ? activeStore.category_tag : 'Какая категория сработает на кассе'}
              </p>
            </div>
          </div>
          {activeStore && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleFavorite(activeStore.id)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center"
                aria-label="В избранное"
              >
                <Star
                  className={`w-4 h-4 ${
                    favoriteStoreIds.includes(activeStore.id)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-400'
                  }`}
                />
              </button>
              {canEditActiveStore && (
                <button
                  type="button"
                  onClick={() => {
                    setEditName(activeStore.name);
                    setEditCategoryTag(activeStore.category_tag);
                    setEditWebsite(activeStore.website || '');
                    setMergeTargetId('');
                    setConfirmDelete(false);
                    setEditingStore(!editingStore);
                  }}
                  className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                  aria-label="Редактировать"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </header>

        {/* Main */}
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
              const myBanksList = banks.filter((b) => selectedBankIds.includes(b.id));
              const bestBankHint = computeBestBankHint(
                myBanksList,
                stats.reports,
                votes,
                mccs,
                currentMonthCb
              );

              return (
                <div className="space-y-4">
                  {/* Панель редактирования / объединения / удаления */}
                  {editingStore && (
                    <div className="bg-white rounded-2xl p-4 border-2 border-indigo-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold">Редактировать карточку</h3>
                        <button type="button" onClick={() => setEditingStore(false)}>
                          <X className="w-4 h-4 text-slate-400" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Название магазина"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={editCategoryTag}
                        onChange={(e) => setEditCategoryTag(e.target.value)}
                        placeholder="Группа (например, Пекарня, Кофейни)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <input
                        type="text"
                        value={editWebsite}
                        onChange={(e) => setEditWebsite(e.target.value)}
                        placeholder="Сайт для автологотипа (напр. xlebnica.ru)"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                      <label className="block text-xs text-indigo-600 font-semibold cursor-pointer">
                        {editLogoFile ? `Выбран логотип: ${editLogoFile.name}` : '+ Загрузить картинку логотипа'}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setEditLogoFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={handleSaveStoreEdit}
                        className="w-full py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                      >
                        Сохранить изменения
                      </button>

                      {isAdmin && (
                        <div className="pt-2 border-t border-slate-100 space-y-2">
                          <span className="block text-[11px] font-bold text-slate-500">
                            Объединить дубль (перенести чеки в другую карточку):
                          </span>
                          <div className="flex gap-2">
                            <select
                              value={mergeTargetId}
                              onChange={(e) => setMergeTargetId(e.target.value)}
                              className="flex-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs"
                            >
                              <option value="">Выберите целевой магазин...</option>
                              {stores
                                .filter((s) => s.id !== activeStore.id)
                                .map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                            </select>
                            <button
                              type="button"
                              disabled={!mergeTargetId}
                              onClick={handleMergeStore}
                              className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-semibold disabled:opacity-40"
                            >
                              Слить
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-100">
                        {!confirmDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            className="text-xs font-semibold text-rose-600 flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Удалить карточку
                          </button>
                        ) : (
                          <div className="flex items-center justify-between bg-rose-50 p-2.5 rounded-xl">
                            <span className="text-xs font-semibold text-rose-700">Удалить навсегда?</span>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmDelete(false)}
                                className="px-2.5 py-1 rounded-lg bg-white text-xs font-semibold"
                              >
                                Отмена
                              </button>
                              <button
                                type="button"
                                onClick={handleDeleteStore}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                              >
                                Да, удалить
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Hero Card */}
                  <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-sm space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <StoreLogo store={activeStore} size="lg" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h2 className="text-base font-extrabold truncate">{activeStore.name}</h2>
                            {activeStore.is_verified && (
                              <BadgeCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500">
                            {activeStore.is_verified ? 'Проверенная сеть' : 'Добавлено сообществом'} ·{' '}
                            {formatDaysAgo(stats.freshestDate)}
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

                  {/* Фича 1: Подсказка по личному повышенному кешбэку на месяц */}
                  {bestBankHint && (
                    <div className="rounded-2xl p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-xs font-bold leading-snug">{bestBankHint}</span>
                    </div>
                  )}

                  {/* Фича 2: Аккуратная плашка «Ловушка кешбэка» */}
                  {stats.trapWarning && (
                    <div className="rounded-2xl px-3.5 py-2.5 bg-amber-50/90 border border-amber-200 text-amber-900 flex items-center gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="text-xs leading-snug">{stats.trapWarning}</span>
                    </div>
                  )}

                  {/* Честный расчёт по каждому банку отдельно с процентами */}
                  <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Как засчитают ваши банки
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStoreId(null);
                          setActiveTab('profile');
                        }}
                        className="text-[11px] font-semibold text-indigo-600"
                      >
                        Настроить
                      </button>
                    </div>
                    {myBanksList.length === 0 ? (
                      <p className="text-xs text-slate-500">Выберите ваши банки во вкладке «Мои банки».</p>
                    ) : (
                      myBanksList.map((bank) => {
                        const bankReports = stats.reports.filter((r) => r.bank_id === bank.id);
                        const bankBreakdown = stats.calcBreakdown(bankReports, bank.slug);
                        return (
                          <div
                            key={bank.id}
                            className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100"
                          >
                            <div className="flex items-center gap-2 shrink-0">
                              <span
                                className="w-6 h-6 rounded-lg text-xs font-extrabold flex items-center justify-center"
                                style={{ backgroundColor: bank.color_hex, color: bank.text_hex }}
                              >
                                {bank.short_label}
                              </span>
                              <span className="text-xs font-semibold">{bank.name}</span>
                            </div>
                            {bankBreakdown.length === 0 ? (
                              <span className="text-xs text-slate-400 font-medium">Нет чеков</span>
                            ) : (
                              <div className="text-right">
                                <div className="text-xs font-bold text-emerald-700">
                                  {bankBreakdown[0].title} · {bankBreakdown[0].percent}%
                                </div>
                                <div className="text-[10px] text-slate-400">
                                  {bankReports.length} чек.
                                  {bankBreakdown.length > 1
                                    ? ` (ещё: ${bankBreakdown[1].title} ${bankBreakdown[1].percent}%)`
                                    : ''}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Общая статистика категорий */}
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

                  {/* Лента подтверждений */}
                  <div className="space-y-2.5">
                    <h3 className="text-sm font-bold">Лента подтверждений ({stats.reports.length})</h3>
                    {stats.reports.map((r) => {
                      const bank = banks.find((b) => b.id === r.bank_id);
                      const catLabel = getBankCategory(bank?.slug, r.mcc_code, mccs).cat;
                      const confirms = votes.filter(
                        (v) => v.report_id === r.id && v.vote === 'confirm'
                      ).length;
                      const authorProf = profiles.find((p) => p.id === r.user_id);
                      const authorLvl = getKarmaLevel(authorProf?.karma || 0);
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
                              className="w-24 h-20 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0"
                            >
                              <img
                                src={r.screenshot_url}
                                alt="Чек"
                                className="w-full h-full object-cover"
                              />
                            </button>
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="text-xs text-slate-700 leading-relaxed">
                                {r.comment || 'Подтверждение скриншотом из банка'}
                              </p>
                              <div className="text-[10px] text-slate-400">
                                {authorProf?.display_name || 'Участник'} ·{' '}
                                <span className="text-indigo-500 font-semibold">{authorLvl.name}</span>
                              </div>
                            </div>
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
                {[
                  { id: 'all', label: 'Все' },
                  { id: 'favorites', label: '⭐ Избранное' },
                  { id: 'nearby', label: '📍 Рядом' },
                  { id: 'Супермаркеты', label: 'Супермаркеты' },
                  { id: 'Кофейни', label: 'Кофейни' },
                  { id: 'Аптеки', label: 'Аптеки' },
                  { id: 'Красота', label: 'Красота' },
                  { id: 'Маркетплейсы', label: 'Маркетплейсы' },
                ].map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setHomeChip(ch.id);
                      if (ch.id === 'nearby' && !userCoords) requestGeo(() => {});
                    }}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                      homeChip === ch.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {ch.label}
                  </button>
                ))}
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

                {filteredStores.length === 0 ? (
                  <div className="bg-white rounded-2xl p-5 border border-slate-200 text-center space-y-2.5">
                    <p className="text-sm font-bold">
                      {searchQuery.trim()
                        ? `Магазин «${searchQuery.trim()}» не найден`
                        : 'Здесь пока пусто'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {searchQuery.trim()
                        ? 'Создадим новую карточку с вашим названием и сохраним первый чек.'
                        : 'Добавьте магазины в избранное звёздочкой или выберите другую категорию.'}
                    </p>
                    {searchQuery.trim() && (
                      <button
                        type="button"
                        onClick={() => openSheet(null, searchQuery.trim())}
                        className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                      >
                        + Создать «{searchQuery.trim()}»
                      </button>
                    )}
                  </div>
                ) : (
                  filteredStores.map((store) => {
                    const stats = computeStoreStats(store.id, reports, votes, mccs);
                    const isFav = favoriteStoreIds.includes(store.id);
                    const loc = locations.find((l) => l.store_id === store.id && l.lat && l.lng);
                    const dist =
                      userCoords && loc
                        ? distanceMeters(userCoords.lat, userCoords.lng, loc.lat!, loc.lng!)
                        : null;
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
                              <div className="flex items-center gap-1">
                                <span className="font-bold text-sm truncate">{store.name}</span>
                                {store.is_verified && (
                                  <BadgeCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                                )}
                                {isFav && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                              </div>
                              <div className="text-xs text-slate-500">
                                {store.category_tag}
                                {dist !== null
                                  ? ` · ${dist < 1000 ? `${dist} м` : `${(dist / 1000).toFixed(1)} км`}`
                                  : store.is_online_only
                                  ? ' · Онлайн'
                                  : ''}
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
                  })
                )}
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
                  const bankOnlyReports = reports.filter(
                    (r) => r.store_id === store.id && r.bank_id === reverseBankId && r.status === 'active'
                  );
                  const st = computeStoreStats(store.id, bankOnlyReports, votes, mccs);
                  const pct = st.breakdown
                    .filter((b) => matchingMccs.includes(b.mcc))
                    .reduce((acc, b) => acc + b.percent, 0);
                  return { store, pct };
                })
                .filter((x) => x.pct > 0)
                .sort((a, b) => b.pct - a.pct);

              return (
                <div className="space-y-4">
                  <h2 className="text-lg font-extrabold tracking-tight">Где сработает кешбэк</h2>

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
                    <h3 className="text-sm font-bold">Проверенные места ({matchingStores.length})</h3>
                    {matchingStores.length === 0 ? (
                      <div className="bg-white rounded-2xl p-5 text-center text-xs text-slate-500 border border-slate-200">
                        Пока нет подтверждённых чеков по этому банку для категории «{reverseCategory}».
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
              <h2 className="text-lg font-extrabold tracking-tight">Мои банки и профиль</h2>

              {/* Карма и уровни */}
              {user ? (
                <div className="bg-gradient-to-br from-indigo-600 to-violet-600 rounded-3xl p-4 text-white space-y-3 shadow-lg shadow-indigo-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-indigo-100">{user.email}</div>
                      <div className="text-lg font-extrabold mt-0.5">
                        {karmaInfo.name} {isAdmin ? '· Админ' : ''}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-extrabold">{myProfile?.karma || 0}</div>
                      <div className="text-[11px] text-indigo-100">карма</div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                      <div
                        className="h-full bg-white rounded-full transition-all"
                        style={{ width: `${karmaInfo.progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-indigo-100">
                      <span>+10 за чек · +2 за подтверждение</span>
                      <span>Цель: {karmaInfo.next}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => supabase.auth.signOut()}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Выйти
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-4 border border-indigo-200 space-y-2.5">
                  <h3 className="text-sm font-bold">Вход / Регистрация</h3>
                  <p className="text-xs text-slate-500">
                    Нужно, чтобы добавлять чеки, новые места, банки и копить карму.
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

              {/* Баннер ручного заполнения повышенного кешбэка на месяц */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      Повышенный кешбэк на {monthName}
                    </div>
                    <p className="text-[11px] text-emerald-800/80 mt-0.5">
                      Необязательно — если заполните, в карточках магазинов появится подсказка, какой картой выгоднее платить.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCashbackEditor(!showCashbackEditor)}
                    className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                  >
                    {showCashbackEditor ? 'Скрыть' : 'Заполнить'}
                  </button>
                </div>

                {showCashbackEditor && (
                  <div className="bg-white rounded-xl p-3 border border-emerald-200 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={cbEditorBankId}
                        onChange={(e) => setCbEditorBankId(Number(e.target.value))}
                        className="px-2 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        {banks.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={cbEditorMcc}
                        onChange={(e) => setCbEditorMcc(e.target.value)}
                        className="px-2 py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                      >
                        {mccs.map((m) => (
                          <option key={m.code} value={m.code}>
                            {m.label_ru}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={cbEditorPercent}
                        onChange={(e) => setCbEditorPercent(Number(e.target.value))}
                        className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold"
                      />
                      <span className="text-xs text-slate-500">% кешбэка</span>
                      <button
                        type="button"
                        onClick={handleAddMonthlyEntry}
                        className="ml-auto px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        + Добавить
                      </button>
                    </div>

                    {Object.entries(currentMonthCb).map(([bId, entries]) => {
                      const b = banks.find((x) => String(x.id) === bId);
                      if (!b || entries.length === 0) return null;
                      return (
                        <div key={bId} className="pt-2 border-t border-slate-100 space-y-1">
                          <div className="text-[11px] font-bold text-slate-600">{b.name}:</div>
                          <div className="flex flex-wrap gap-1.5">
                            {entries.map((e) => (
                              <span
                                key={e.mcc}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-[11px] font-semibold"
                              >
                                {getBankCategory(b.slug, e.mcc, mccs).cat} · {e.percent}%
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMonthlyEntry(bId, e.mcc)}
                                  className="text-emerald-600 hover:text-rose-600"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Список банков */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">Мои банки и карты</h3>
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
                        onClick={() => toggleBankSelection(b.id)}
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

        {/* Ровный нижний таббар */}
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

        {/* Модалка 1-го числа месяца: заполнить повышенный кешбэк? */}
        {showMonthlyPrompt && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl space-y-3.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-extrabold">
                Заполнить категории кешбэка на {monthName}?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Если укажете повышенные категории ваших банков, ЧейКэш будет подсказывать в карточке магазина, какой картой платить выгоднее.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.setItem('cheykesh_cb_prompt_month', monthKey);
                    } catch (_) {}
                    setShowMonthlyPrompt(false);
                    setSelectedStoreId(null);
                    setActiveTab('profile');
                    setShowCashbackEditor(true);
                  }}
                  className="py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  Да
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.setItem('cheykesh_cb_snooze_until', String(Date.now() + 3600000));
                    } catch (_) {}
                    setShowMonthlyPrompt(false);
                  }}
                  className="py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Позже
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.setItem('cheykesh_cb_prompt_month', monthKey);
                    } catch (_) {}
                    setShowMonthlyPrompt(false);
                  }}
                  className="py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold"
                >
                  Нет
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Sheet: Отметить */}
        {sheetOpen && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 backdrop-blur-[2px]">
            <div className="w-full max-w-md bg-white rounded-t-3xl max-h-[92vh] flex flex-col shadow-2xl">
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
                {/* Магазин + защита от дублей + сообщение если не найден */}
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
                      {sheetMatchingStores.length > 0 ? (
                        <div className="mt-1.5 rounded-xl border border-slate-200 max-h-36 overflow-y-auto divide-y divide-slate-100">
                          {sheetStoreSearch.trim() && (
                            <div className="px-3 py-1.5 bg-amber-50 text-[11px] font-semibold text-amber-800">
                              Похожие места уже в базе — проверьте перед созданием:
                            </div>
                          )}
                          {sheetMatchingStores.slice(0, 5).map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setSheetStoreId(s.id)}
                              className="w-full text-left px-3 py-2 text-xs font-semibold hover:bg-slate-50 flex items-center justify-between"
                            >
                              <span>{s.name}</span>
                              <span className="text-[10px] text-slate-400">{s.category_tag}</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        sheetStoreSearch.trim() && (
                          <div className="mt-1.5 p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 space-y-2">
                            <div className="font-semibold">
                              Магазин «{sheetStoreSearch.trim()}» не найден — создадим новую карточку с вашим названием.
                            </div>
                            <input
                              type="text"
                              value={sheetNewWebsite}
                              onChange={(e) => setSheetNewWebsite(e.target.value)}
                              placeholder="Сайт для логотипа (опционально, напр. xlebnica.ru)"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-indigo-200 text-xs"
                            />
                            <label className="inline-block text-[11px] font-semibold text-indigo-700 cursor-pointer">
                              {sheetNewLogoFile
                                ? `Логотип выбран: ${sheetNewLogoFile.name}`
                                : '+ Или прикрепить файл логотипа'}
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setSheetNewLogoFile(e.target.files?.[0] || null)}
                                className="hidden"
                              />
                            </label>
                          </div>
                        )
                      )}
                    </>
                  )}
                </div>

                {/* Адрес + автодополнение + «Вы имели в виду...» + бесплатная карта */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600">
                      Адрес точки (опционально)
                    </label>
                    <button
                      type="button"
                      onClick={() => requestGeo((lat, lng) => setSheetCoords({ lat, lng }))}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600"
                    >
                      <Crosshair className="w-3.5 h-3.5" /> Моё местоположение
                    </button>
                  </div>
                  <input
                    type="text"
                    value={sheetAddress}
                    onChange={(e) => setSheetAddress(e.target.value)}
                    placeholder="Начните вводить: Ярославль, Урицкого 27..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                  />

                  {dbAddressMatch && (
                    <button
                      type="button"
                      onClick={() => {
                        setSheetAddress(dbAddressMatch.address);
                        if (dbAddressMatch.lat && dbAddressMatch.lng) {
                          setSheetCoords({ lat: dbAddressMatch.lat, lng: dbAddressMatch.lng });
                        }
                        setAddrSuggestions([]);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900"
                    >
                      Вы имели в виду: <strong className="underline">{dbAddressMatch.address}</strong>?
                    </button>
                  )}

                  {addrSuggestions.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                      {addrSuggestions.map((hit, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setSheetAddress(hit.display);
                            setSheetCoords({ lat: hit.lat, lng: hit.lng });
                            setAddrSuggestions([]);
                          }}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 truncate"
                        >
                          📍 {hit.display}
                        </button>
                      ))}
                    </div>
                  )}

                  <LocationMap
                    lat={sheetCoords.lat}
                    lng={sheetCoords.lng}
                    onSelect={(lat, lng) => setSheetCoords({ lat, lng })}
                  />
                </div>

                {/* Способ оплаты */}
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

                {/* Банк и категория */}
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

                {/* Скриншот без потери качества + замазывание */}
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
                    className={`w-full h-auto max-h-72 object-contain rounded-xl border border-slate-200 bg-slate-900 touch-none cursor-crosshair ${
                      hasCanvasImage ? 'block' : 'hidden'
                    }`}
                  />
                  {hasCanvasImage && (
                    <p className="text-[11px] text-slate-500">
                      Проведите пальцем или мышкой по чеку, чтобы замазать сумму или номер карты.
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
                  {sheetSubmitting ? 'Сохраняем...' : 'Опубликовать (+10 кармы)'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Полноэкранный чёткий лайтбокс без обрезки */}
        {lightboxUrl && (
          <div
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4"
          >
            <img
              src={lightboxUrl}
              alt="Скриншот чека"
              className="max-h-[85vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />
          </div>
        )}

        {/* Toast */}
        {toast && (
          <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-lg text-center max-w-[90%]">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}