import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Search, MapPin, Car, ShieldCheck, AlertCircle, Eye, Clock,
  TrendingUp, Download, X, CheckCircle2, Zap, LayoutGrid, List,
  Flame, AlertTriangle, RefreshCw, Plus, ChevronDown, ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { usePagination } from '../../hook/usePagination';
import { Pagination } from '../../components/Admin/parkings/Pagination';

interface AdminParking {
  id: number; nom: string; proprietaire: string; localisation: string;
  capacite: number; occupe: number; statut: 'valide' | 'en_attente' | 'suspendu';
  ca_total: number;
}
type ViewMode     = 'grid' | 'table';
type StatusFilter = 'all' | 'valide' | 'en_attente' | 'suspendu';
type OccupFilter  = 'all' | 'critical' | 'high' | 'normal';
interface LiveEvent { id: number; type: 'added' | 'pending' | 'full' | 'validated' | 'alert'; parking: string; time: string; msg: string; }

const fmt      = (n: number) => n.toLocaleString('fr-FR');
const occColor = (p: number) => p >= 90 ? '#ef4444' : p >= 70 ? '#f97316' : '#1d4ed8';
const occLabel = (p: number) => p >= 90 ? 'Critique' : p >= 70 ? 'Élevé' : 'Normal';
const spark    = (base: number) => Array.from({ length: 7 }, (_, i) => Math.max(0, base * (0.5 + Math.random() * 0.5) * (0.4 + (i / 6) * 0.6)));
const initials = (s: string) => s.substring(0, 2).toUpperCase();

const FEED: LiveEvent[] = [
  { id: 1, type: 'full',      parking: 'Almadies Sea Side', time: 'Il y a 2 min',  msg: 'Capacité à 100% — aucune place disponible' },
  { id: 2, type: 'pending',   parking: 'Parking Plateau 2', time: 'Il y a 5 min',  msg: 'En attente de validation admin' },
  { id: 3, type: 'validated', parking: 'Liberté 6 Center',  time: 'Il y a 12 min', msg: 'Parking validé et publié' },
  { id: 4, type: 'alert',     parking: 'Ouakam Nord',       time: 'Il y a 18 min', msg: 'Occupation à 87% — alerte capacité' },
  { id: 5, type: 'added',     parking: 'Mermoz Business',   time: 'Il y a 31 min', msg: 'Nouveau parking ajouté par M. Diallo' },
];

const FEED_CFG: Record<string, { Icon: any; color: string; bg: string }> = {
  added:     { Icon: Plus,          color: '#1d4ed8', bg: 'bg-blue-50'   },
  pending:   { Icon: Clock,         color: '#f97316', bg: 'bg-orange-50' },
  full:      { Icon: Flame,         color: '#ef4444', bg: 'bg-red-50'    },
  validated: { Icon: CheckCircle2,  color: '#16a34a', bg: 'bg-emerald-50'},
  alert:     { Icon: AlertTriangle, color: '#f97316', bg: 'bg-orange-50' },
};

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  valide:     { label: 'Vérifié',    cls: 'bg-blue-50   text-blue-700   border-blue-200'   },
  en_attente: { label: 'En attente', cls: 'bg-orange-50 text-orange-700 border-orange-200' },
  suspendu:   { label: 'Suspendu',   cls: 'bg-red-50    text-red-700    border-red-200'    },
};

function Sparkline({ data, color = '#1d4ed8' }: { data: number[]; color?: string }) {
  const W = 72, H = 28, max = Math.max(...data, 1);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * W},${H - (v / max) * H * 0.85}`).join(' ');
  const area = `M ${pts.split(' ').join(' L ').replace('M ', '')} L ${W} ${H} L 0 ${H} Z`;
  const id = `sg${color.replace('#', '')}`;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.15" />
          <stop offset="100%" stopColor={color} stopOpacity="0"    />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <polyline points={pts} stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CircularGauge({ pct }: { pct: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const r = 22, circ = 2 * Math.PI * r, color = occColor(pct);
  return (
    <div ref={ref} className="relative w-14 h-14 shrink-0">
      <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#f1f5f9" strokeWidth="6" />
        <motion.circle cx="28" cy="28" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={circ} initial={{ strokeDashoffset: circ }}
          animate={inView ? { strokeDashoffset: circ - (pct / 100) * circ } : {}}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.2 }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[11px] font-bold font-mono" style={{ color }}>{pct}%</span>
      </div>
    </div>
  );
}

function AnimBar({ pct }: { pct: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const color = occColor(pct);
  return (
    <div ref={ref} className="min-w-[80px]">
      <div className="flex justify-between items-center mb-1">
        <span className="text-[10px] font-bold font-mono" style={{ color }}>{pct}%</span>
        {pct >= 90 && (
          <motion.span animate={{ opacity: [1, .3, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}
            className="text-[9px] text-red-500">🔥</motion.span>
        )}
      </div>
      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <motion.div className="h-full rounded-full" style={{ backgroundColor: color }}
          initial={{ width: 0 }} animate={inView ? { width: `${pct}%` } : {}}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </div>
    </div>
  );
}
function ParkingTableRow({ parking, index, onView }: { parking: AdminParking; index: number; onView: () => void }) {
  const pct = parking.capacite > 0 ? Math.round((parking.occupe / parking.capacite) * 100) : 0;
  return (
    <motion.tr initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}
      onClick={onView} className="border-b border-slate-100 cursor-pointer hover:bg-blue-50/30 transition-colors">
      <td className="px-5 py-3.5">
        <p className="text-[13px] font-bold text-slate-800">{parking.nom}</p>
        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5"><MapPin size={9} />{parking.localisation}</div>
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500">{initials(parking.proprietaire)}</div>
          <span className="text-[12px] text-slate-600">{parking.proprietaire}</span>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <AnimBar pct={pct} />
        <p className="text-[10px] text-slate-400 mt-1 font-mono">{parking.occupe} / {parking.capacite}</p>
      </td>
      <td className="px-5 py-3.5">
        <span className="text-[13px] font-bold text-slate-800 font-mono">{fmt(parking.ca_total)} F</span>
      </td>
      <td className="px-5 py-3.5">
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_CFG[parking.statut].cls}`}>
          {STATUS_CFG[parking.statut].label}
        </span>
      </td>
      <td className="px-5 py-3.5 text-right">
        <button onClick={e => { e.stopPropagation(); onView(); }}
          className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-700 hover:border-blue-200 hover:bg-blue-50 transition-colors ml-auto">
          <Eye size={12} strokeWidth={2} />
        </button>
      </td>
    </motion.tr>
  );
}

export function AdminParkings() {
  const navigate = useNavigate();
  const [parkings,      setParkings]      = useState<AdminParking[]>([]);
  const [loading,       setLoading]       = useState(true);
  const [refreshing,    setRefreshing]    = useState(false);
  const [search,        setSearch]        = useState('');
  const [viewMode,      setViewMode]      = useState<ViewMode>('grid');
  const [statusFilter,  setStatusFilter]  = useState<StatusFilter>('all');
  const [occupFilter,   setOccupFilter]   = useState<OccupFilter>('all');
  const [feedOpen,      setFeedOpen]      = useState(true);


  const fetchParc = useCallback(async (silent = false) => {
    if (!silent) setLoading(true); else setRefreshing(true);
    try {
      const res = await fetch(`${(import.meta as any).env.VITE_API_URL}/api/admin/parkings`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      if (res.ok) setParkings(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { fetchParc(); }, [fetchParc]);

  const totalCap   = parkings.reduce((a, p) => a + p.capacite, 0);
  const totalOccup = parkings.reduce((a, p) => a + p.occupe, 0);
  const tauxGlobal = totalCap > 0 ? Math.round((totalOccup / totalCap) * 100) : 0;
  const caGlobal   = parkings.reduce((a, p) => a + Number(p.ca_total), 0);
  const enAttente  = parkings.filter(p => p.statut === 'en_attente').length;
  const critiques  = parkings.filter(p => p.capacite > 0 && (p.occupe / p.capacite) >= 0.9).length;

  const filtered = useMemo(() => parkings.filter(p => {
    const pct = p.capacite > 0 ? (p.occupe / p.capacite) * 100 : 0;
    return (
      (!search || p.nom.toLowerCase().includes(search.toLowerCase()) || p.localisation.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter === 'all' || p.statut === statusFilter) &&
      (occupFilter === 'all' || (occupFilter === 'critical' ? pct >= 90 : occupFilter === 'high' ? pct >= 70 && pct < 90 : pct < 70))
    );
  }), [parkings, search, statusFilter, occupFilter]);
 
  const { page, setPage, totalPages, paginated, reset, total } = usePagination(filtered,7);
  useEffect(() => { reset(); }, [search, statusFilter, occupFilter]);
  if (loading) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
      <RefreshCw size={26} className="animate-spin text-blue-400" />
      <p className="text-[13px] text-slate-400">Chargement du parc automobile…</p>
    </div>
  );

  const METRICS = [
    { label: 'Occupation globale', value: `${tauxGlobal}%`, icon: Car,        color: '#1d4ed8', sub: `${totalOccup} / ${totalCap} places`,     alert: critiques > 0 ? `${critiques} proche saturation` : undefined },
    { label: "Chiffre d'affaires", value: `${fmt(caGlobal)} F`, icon: TrendingUp, color: '#16a34a', trend: '+11%' },
    { label: 'En attente',         value: enAttente,            icon: Clock,      color: '#f97316', sub: enAttente > 0 ? 'Validation requise' : 'Aucun en attente' },
    { label: 'Total parkings',     value: parkings.length,      icon: MapPin,     color: '#7c3aed', sub: `${parkings.filter(p => p.statut === 'valide').length} vérifiés` },
  ];

  const STATUS_FILTERS = [
    { k: 'all' as const,       l: 'Tous',         active: 'bg-slate-800 border-slate-800 text-white'   },
    { k: 'valide' as const,    l: '✓ Vérifiés',   active: 'bg-blue-700  border-blue-700  text-white'   },
    { k: 'en_attente' as const,l: '⏳ En attente', active: 'bg-orange-500 border-orange-500 text-white' },
    { k: 'suspendu' as const,  l: '⊘ Suspendus',  active: 'bg-red-600   border-red-600   text-white'   },
  ];

  const OCCUP_FILTERS = [
    { k: 'critical' as const, l: '🔥 Critique', active: 'bg-red-600    border-red-600    text-white' },
    { k: 'high'     as const, l: 'Élevée',      active: 'bg-orange-500 border-orange-500 text-white' },
    { k: 'normal'   as const, l: 'Normale',     active: 'bg-blue-700   border-blue-700   text-white' },
  ];

  return (
    <div className="min-h-screen bg-blue-50/40 font-sans">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 mb-2">
              <motion.span className="w-1.5 h-1.5 rounded-full bg-blue-600"
                animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest">Live Network</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Parc <span className="text-blue-700">Automobile</span>
            </h1>
            <p className="text-[12px] text-slate-500 mt-1">
              {parkings.length} infrastructure{parkings.length > 1 ? 's' : ''} supervisées
              {critiques > 0 && <span className="text-red-500 font-semibold ml-2">· {critiques} critique{critiques > 1 ? 's' : ''}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button onClick={() => fetchParc(true)} disabled={refreshing}
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-400 hover:border-blue-300 transition-colors disabled:opacity-40">
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} strokeWidth={2.5} />
            </button>
            <button className="flex items-center gap-1.5 h-9 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-[12px] font-bold transition-colors active:scale-95">
              <Download size={12} className="text-orange-400" strokeWidth={2.5} /> Export
            </button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {METRICS.map((m, i) => (
            <motion.div key={m.label}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className="bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-200 hover:shadow-[0_4px_16px_-4px_rgba(29,78,216,0.08)] transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${m.color}15` }}>
                  <m.icon size={14} strokeWidth={2} style={{ color: m.color }} />
                </div>
                {m.trend && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <TrendingUp size={9} /> {m.trend}
                  </span>
                )}
              </div>
              <p className="text-[22px] font-bold text-slate-900 font-mono leading-none">{m.value}</p>
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest mt-1.5">{m.label}</p>
              {m.sub && <p className="text-[11px] text-slate-400 mt-1.5 pt-1.5 border-t border-slate-100">{m.sub}</p>}
              {m.alert && (
                <p className="text-[10px] text-orange-600 font-bold mt-1.5 flex items-center gap-1">
                  <AlertTriangle size={9} /> {m.alert}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_248px] gap-5 items-start">

          {/* Left */}
          <div className="flex flex-col gap-4">

            {/* Search + filters */}
            <div className="flex flex-col gap-3">
              <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={13} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un parking ou une zone…"
                  className="w-full h-9 pl-9 pr-8 rounded-xl border border-slate-200 bg-white text-[13px] text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-slate-300" />
                {search && <X onClick={() => setSearch('')} size={11} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-slate-600" />}
              </div>

              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut</span>
                {STATUS_FILTERS.map(({ k, l, active }) => (
                  <button key={k} onClick={() => setStatusFilter(k)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors active:scale-95 whitespace-nowrap ${statusFilter === k ? active : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    {l}
                  </button>
                ))}
                <div className="w-px h-4 bg-slate-200" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Occupation</span>
                {OCCUP_FILTERS.map(({ k, l, active }) => (
                  <button key={k} onClick={() => setOccupFilter(occupFilter === k ? 'all' : k)}
                    className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-colors active:scale-95 whitespace-nowrap ${occupFilter === k ? active : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                    {l}
                  </button>
                ))}
              </div>

              <p className="text-[11px] text-slate-400 font-medium">
                {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
                {(statusFilter !== 'all' || occupFilter !== 'all' || search) ? ' · filtré' : ''}
              </p>
            </div>

            {/* Empty */}
            {filtered.length === 0 && (
              <div className="bg-white border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center py-16 gap-4 text-center">
                <div className="w-12 h-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center">
                  <Car size={22} className="text-blue-400" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-[14px] font-bold text-slate-700 mb-1">Aucun parking trouvé</p>
                  <p className="text-[12px] text-slate-400">Ajoutez votre premier espace pour commencer.</p>
                </div>
                <button onClick={() => navigate('/admin/parkings/add')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-[13px] font-bold transition-colors active:scale-95">
                  <Plus size={13} strokeWidth={2.5} /> Ajouter un parking
                </button>
              </div>
            )}

            {/* Grid / Table */}
            <AnimatePresence mode="wait">
              { filtered.length > 0 && (
                <motion.div key="table" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                          {['Parking & Zone', 'Propriétaire', 'Occupation', "Chiffre d'affaires", 'Statut', ''].map(h => (
                            <th key={h} className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {paginated.map((p, i) => (
                          <ParkingTableRow key={p.id} parking={p} index={i} onView={() => navigate(`/admin/parkings/${p.id}`)} />
                        ))}
                        <Pagination page={page} totalPages={totalPages} total={total} pageSize={12} onPage={setPage} />
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-4 lg:sticky lg:top-4">

            {/* Live feed */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <motion.span className="w-2 h-2 rounded-full bg-emerald-500"
                    animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 1.8 }} />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Activité en direct</span>
                </div>
                <button onClick={() => setFeedOpen(v => !v)}
                  className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
                  <ChevronDown size={11} className={`transition-transform duration-200 ${feedOpen ? '' : '-rotate-90'}`} />
                </button>
              </div>
              <AnimatePresence>
                {feedOpen && (
                  <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                    transition={{ duration: 0.25 }} className="overflow-hidden">
                    <div className="px-4">
                      {FEED.map((ev, i) => {
                        const cfg = FEED_CFG[ev.type];
                        return (
                          <div key={ev.id} className={`flex gap-2.5 py-3 ${i < FEED.length - 1 ? 'border-b border-slate-100' : ''}`}>
                            <div className={`w-6 h-6 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0 mt-0.5`}>
                              <cfg.Icon size={11} strokeWidth={2.5} style={{ color: cfg.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] font-semibold text-slate-800 truncate">{ev.parking}</p>
                              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{ev.msg}</p>
                              <p className="text-[10px] text-slate-300 mt-0.5 font-mono">{ev.time}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="px-4 py-2.5 border-t border-slate-100">
                      <button className="text-[11px] font-bold text-blue-700 flex items-center gap-1 hover:gap-2 transition-all">
                        Voir tout l'historique <ChevronRight size={10} strokeWidth={3} />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Critical alerts */}
            {critiques > 0 && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                    <AlertTriangle size={12} className="text-red-600" strokeWidth={2.5} />
                  </motion.div>
                  <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest">Alertes réseau</span>
                </div>
                {parkings.filter(p => p.capacite > 0 && (p.occupe / p.capacite) >= 0.9).slice(0, 3).map((p, i, a) => {
                  const pct = Math.round((p.occupe / p.capacite) * 100);
                  return (
                    <div key={p.id} className={`flex items-center justify-between py-2.5 ${i < a.length - 1 ? 'border-b border-red-100' : ''}`}>
                      <div>
                        <p className="text-[12px] font-bold text-red-800">{p.nom}</p>
                        <p className="text-[10px] text-red-500">{p.localisation}</p>
                      </div>
                      <span className="text-[11px] font-black text-red-600 font-mono">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Network summary */}
            <div className="bg-blue-900 rounded-xl p-4">
              <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-3">Réseau global</p>
              {[
                { label: 'Vérifiés',   count: parkings.filter(p => p.statut === 'valide').length,     dot: 'bg-emerald-400', color: 'text-emerald-400' },
                { label: 'En attente', count: parkings.filter(p => p.statut === 'en_attente').length, dot: 'bg-orange-400',  color: 'text-orange-400'  },
                { label: 'Suspendus',  count: parkings.filter(p => p.statut === 'suspendu').length,   dot: 'bg-red-400',     color: 'text-red-400'     },
              ].map((row, i) => (
                <div key={row.label} className={`flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/[.07] border border-white/10 ${i < 2 ? 'mb-1.5' : ''}`}>
                  <div className="flex items-center gap-2.5">
                    <motion.div className={`w-2 h-2 rounded-full ${row.dot}`}
                      animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.5 }} />
                    <span className="text-[12px] font-semibold text-white">{row.label}</span>
                  </div>
                  <span className={`text-[12px] font-black font-mono ${row.color}`}>{row.count}</span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}