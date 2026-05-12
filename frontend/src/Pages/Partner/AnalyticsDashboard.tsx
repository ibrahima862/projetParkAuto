import { useState, useEffect, useRef, useCallback } from 'react';
import {
    ArrowUpRight, ArrowDownRight, RefreshCw,
    Zap, TrendingUp, TrendingDown, AlertTriangle,
    DollarSign, Activity, Percent, Users,
} from 'lucide-react';
import { motion, useInView } from 'framer-motion';

interface Stats {
    ca_total: number;
    reservations: number;
    occupation: number;
    nouveaux_clients: number;
    revenus_mois: number[];
    heures_pointe: number[];
    taux_semaine: number[];
    revenus_detail: { label: string; value: number; pct: number }[];
}

const fmt = (n: number) => n.toLocaleString('fr-FR');
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'];
const DAYS_S = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DAYS_F = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const HOURS = ['8h', '10h', '12h', '14h', '16h', '18h', '20h', '22h'];

const heatColor = (v: number, max: number) => {
    const t = v / max;
    if (t > 0.85) return '#1d4ed8';
    if (t > 0.65) return '#3b82f6';
    if (t > 0.4) return '#93c5fd';
    if (t > 0.2) return '#dbeafe';
    return '#f1f5f9';
};

function AnimatedNum({ target, suffix = '' }: { target: number; suffix?: string }) {
    const [val, setVal] = useState(0);
    const started = useRef(false);
    const ref = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const obs = new IntersectionObserver(([e]) => {
            if (!e.isIntersecting || started.current) return;
            started.current = true;
            let n = 0; const step = target / 60;
            const t = setInterval(() => { n += step; if (n >= target) { setVal(target); clearInterval(t); } else setVal(Math.floor(n)); }, 16);
            obs.disconnect();
        }, { threshold: 0.1 });
        if (ref.current) obs.observe(ref.current);
        return () => obs.disconnect();
    }, [target]);
    return <span ref={ref}>{fmt(val)}{suffix}</span>;
}

function KpiCard({ title, value, suffix = '', trend, up, icon: Icon, accent }: {
    title: string; value: number; suffix?: string; trend: string;
    up: boolean; icon: any; accent: 'blue' | 'orange' | 'emerald' | 'slate';
}) {
    const c = {
        blue: { bg: 'bg-blue-50', icon: 'text-blue-700', border: 'border-blue-100' },
        orange: { bg: 'bg-orange-50', icon: 'text-orange-600', border: 'border-orange-100' },
        emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'border-emerald-100' },
        slate: { bg: 'bg-slate-100', icon: 'text-slate-600', border: 'border-slate-200' },
    }[accent];

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 hover:border-slate-300 hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] transition-all duration-200">
            <div className="flex items-center justify-between">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c.bg} border ${c.border}`}>
                    <Icon size={14} strokeWidth={2.5} className={c.icon} />
                </div>
                <span className={`flex items-center gap-0.5 text-[11px] font-bold px-2 py-1 rounded-lg ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                    {up ? <ArrowUpRight size={11} strokeWidth={3} /> : <ArrowDownRight size={11} strokeWidth={3} />}
                    {trend}
                </span>
            </div>
            <div>
                <div className="text-[26px] font-bold text-slate-900 leading-none tracking-tight font-mono">
                    <AnimatedNum target={value} suffix={suffix} />
                </div>
                <p className="text-[11px] font-semibold text-slate-400 mt-1.5 uppercase tracking-widest">{title}</p>
            </div>
        </div>
    );
}

function TrendChart({ data }: { data: number[] }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const [hov, setHov] = useState<number | null>(null);
    const W = 500; const H = 90; const pad = 8;
    const max = Math.max(...data, 1); const min = Math.min(...data);
    const pts = data.map((v, i) => ({
        x: (i / (data.length - 1)) * (W - 2 * pad) + pad,
        y: H - pad - ((v - min) / (max - min || 1)) * (H - 2 * pad), v,
    }));
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const area = `${path} L ${pts.at(-1)!.x} ${H} L ${pts[0].x} ${H} Z`;
    const peak = data.indexOf(Math.max(...data));

    return (
        <div ref={ref} className="w-full">
            <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ height: 'clamp(56px, 10vw, 90px)', overflow: 'visible' }}>
                <defs>
                    <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.12" />
                        <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
                    </linearGradient>
                    <clipPath id="tc">
                        <motion.rect x="0" y="0" width={W} height={H}
                            initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}}
                            style={{ transformOrigin: 'left' }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} />
                    </clipPath>
                </defs>
                <path d={area} fill="url(#tg)" clipPath="url(#tc)" />
                <path d={path} stroke="#1d4ed8" strokeWidth="2" fill="none" strokeLinecap="round" clipPath="url(#tc)" />
                {inView && (
                    <g>
                        <circle cx={pts[peak].x} cy={pts[peak].y} r="4" fill="#1d4ed8" />
                        <circle cx={pts[peak].x} cy={pts[peak].y} r="8" fill="#1d4ed8" fillOpacity="0.15" />
                        <rect x={pts[peak].x - 22} y={pts[peak].y - 22} width="44" height="14" rx="3" fill="#1d4ed8" />
                        <text x={pts[peak].x} y={pts[peak].y - 11} textAnchor="middle" fill="white" fontSize="7" fontWeight="700">PEAK</text>
                    </g>
                )}
                {pts.map((p, i) => (
                    <g key={i}>
                        <rect x={p.x - W / data.length / 2} y={0} width={W / data.length} height={H} fill="transparent" className="cursor-pointer"
                            onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} />
                        {hov === i && (
                            <>
                                <line x1={p.x} y1={0} x2={p.x} y2={H} stroke="#1d4ed8" strokeWidth="1" strokeDasharray="3,3" opacity="0.3" />
                                <circle cx={p.x} cy={p.y} r="3.5" fill="#1d4ed8" />
                                <rect x={p.x - 30} y={p.y - 25} width="60" height="18" rx="4" fill="#0f172a" />
                                <text x={p.x} y={p.y - 12} textAnchor="middle" fill="white" fontSize="8" fontWeight="700">{fmt(p.v)} F</text>
                            </>
                        )}
                    </g>
                ))}
            </svg>
        </div>
    );
}

function OccupancyRing({ value }: { value: number }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const r = 34; const circ = 2 * Math.PI * r;
    const color = value >= 85 ? '#f97316' : '#1d4ed8';
    return (
        <div ref={ref} className="relative w-20 h-20 shrink-0">
            <svg width="100%" height="100%" viewBox="0 0 80 80" className="-rotate-90">
                <circle cx="40" cy="40" r={r} fill="none" stroke="#f1f5f9" strokeWidth="7" />
                <motion.circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={inView ? { strokeDashoffset: circ - (value / 100) * circ } : {}}
                    transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.2 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[15px] font-bold text-slate-900 leading-none font-mono">{value}%</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                    {value >= 85 ? 'Critique' : value >= 70 ? 'Élevé' : 'Normal'}
                </span>
            </div>
        </div>
    );
}

function Heatmap({ data }: { data: number[] }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-30px' });
    const grid = DAYS_F.map((_, d) => data.map(v => Math.max(0, v + Math.sin(d * 0.9 + v * 0.1) * 15)));
    const max = Math.max(...grid.flat());

    return (
        <div ref={ref} className="w-full">
            <div className="flex gap-1 ml-9 mb-1">
                {HOURS.map((h, i) => (
                    <div key={h} className={`flex-1 text-center text-[8px] font-bold text-slate-300 ${i % 2 !== 0 ? 'hidden sm:block' : ''}`}>{h}</div>
                ))}
            </div>
            {grid.map((row, d) => (
                <div key={d} className="flex items-center gap-1 mb-0.5">
                    <div className="w-9 text-[8px] font-bold text-slate-400 text-right pr-1.5 shrink-0">
                        <span className="sm:hidden">{DAYS_S[d]}</span>
                        <span className="hidden sm:inline">{DAYS_F[d]}</span>
                    </div>
                    {row.map((v, h) => (
                        <motion.div key={h}
                            className="flex-1 h-5 rounded-[3px] cursor-pointer relative group"
                            style={{ backgroundColor: inView ? heatColor(v, max) : '#f1f5f9' }}
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={inView ? { opacity: 1, scale: 1 } : {}}
                            transition={{ duration: 0.2, delay: (d * 8 + h) * 0.006 }}
                            whileHover={{ scale: 1.2, zIndex: 10 }}
                        >
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 bg-slate-900 text-white text-[9px] font-bold px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                                {DAYS_F[d]} {HOURS[h]} — {Math.round(v)}%
                            </div>
                        </motion.div>
                    ))}
                </div>
            ))}
            <div className="flex items-center gap-1.5 ml-9 mt-2.5">
                <span className="text-[9px] font-bold text-slate-300">Faible</span>
                {['#f1f5f9', '#dbeafe', '#93c5fd', '#3b82f6', '#1d4ed8'].map((c, i) => (
                    <div key={i} className="w-3 h-2 rounded-sm" style={{ backgroundColor: c }} />
                ))}
                <span className="text-[9px] font-bold text-slate-300">Fort</span>
            </div>
        </div>
    );
}

type InsightType = 'up' | 'down' | 'warning' | 'tip';
const INSIGHT_CFG: Record<InsightType, { Icon: any; color: string; bg: string; border: string }> = {
    up: { Icon: TrendingUp, color: 'text-blue-700', bg: 'bg-blue-50/60', border: 'border-blue-100' },
    down: { Icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50/60', border: 'border-red-100' },
    warning: { Icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50/60', border: 'border-orange-100' },
    tip: { Icon: Zap, color: 'text-emerald-600', bg: 'bg-emerald-50/60', border: 'border-emerald-100' },
};

function Insight({ type, headline, body }: { type: InsightType; headline: string; body: string }) {
    const { Icon, color, bg, border } = INSIGHT_CFG[type];
    return (
        <div className={`${bg} border ${border} rounded-xl p-3.5 flex gap-2.5`}>
            <Icon size={13} strokeWidth={2.2} className={`${color} shrink-0 mt-0.5`} />
            <div>
                <p className="text-[12px] font-bold text-slate-800 leading-tight mb-1">{headline}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">{body}</p>
            </div>
        </div>
    );
}
const StatRow = ({ item, index }: { item: any; index: number }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06 }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
        >
            <span className="text-[12px] font-semibold text-slate-600 w-24 truncate shrink-0">
                {item.label}
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                    className="h-full bg-blue-700 rounded-full"
                    initial={{ width: 0 }}
                    animate={inView ? { width: `${item.pct}%` } : {}}
                    transition={{ duration: 0.8, delay: index * 0.08 + 0.2 }}
                />
            </div>
            <span className={`text-[11px] font-bold shrink-0 ${item.pct > 40 ? 'text-blue-700' : 'text-slate-400'}`}>
                {item.pct}%
            </span>
        </motion.div>
    );
};
export function AnalyticsDashboard() {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<Stats | null>(null);
    const [period, setPeriod] = useState('30');
    const [refreshing, setRefreshing] = useState(false);

    const fetchAnalytics = useCallback(async (silent = false) => {
        if (!silent) setLoading(true); else setRefreshing(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${(import.meta as any).env.VITE_API_URL}/api/partenaire/analytics?days=${period}`, {
                headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
            });
            setStats(await res.json());
        } catch { }
        finally { setLoading(false); setRefreshing(false); }
    }, [period]);

    useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

    if (loading || !stats) return (
        <div className="p-6 flex flex-col gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
    );

    const weekendAvg = (stats.taux_semaine[5] + stats.taux_semaine[6]) / 2;
    const weekdayAvg = stats.taux_semaine.slice(0, 5).reduce((a, b) => a + b, 0) / 5;
    const weekendBoost = weekdayAvg > 0 ? Math.round(((weekendAvg - weekdayAvg) / weekdayAvg) * 100) : 0;
    const peakHour = HOURS[stats.heures_pointe.indexOf(Math.max(...stats.heures_pointe))] ?? '12h';

    const insights: { type: InsightType; headline: string; body: string }[] = [
        ...(weekendBoost > 20 ? [{ type: 'tip' as const, headline: `Week-end +${weekendBoost}% de trafic`, body: 'Activez la tarification dynamique le week-end pour maximiser votre marge.' }] : []),
        ...(stats.occupation >= 85 ? [{ type: 'warning' as const, headline: `Occupation critique — ${stats.occupation}%`, body: 'Vos parkings approchent la saturation. Envisagez une extension ou limitez les réservations.' }] : []),
        { type: 'up' as const, headline: `Pic à ${peakHour} — votre heure d'or`, body: `L'affluence maximale se concentre à ${peakHour}. Assurez-vous d'avoir du personnel disponible.` },
    ].slice(0, 3);

    return (
        <div className="flex flex-col gap-5 px-4 sm:px-6 py-6 max-w-6xl mx-auto bg-slate-50 min-h-screen">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2 mb-1.5">
                        <motion.span className="w-1.5 h-1.5 rounded-full bg-emerald-500"
                            animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 2 }} />
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Analytics</span>
                    </div>
                    <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                        Tableau <span className="text-blue-700">analytique</span>
                    </h1>
                    <p className="text-[12px] text-slate-400 mt-0.5">Données des {period} derniers jours</p>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <div className="flex bg-slate-900 p-1 rounded-xl gap-0.5">
                        {(['7', '30', '90'] as const).map(p => (
                            <button key={p} onClick={() => setPeriod(p)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${period === p ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}>
                                {p}j
                            </button>
                        ))}
                    </div>
                    <button onClick={() => fetchAnalytics(true)}
                        className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:border-blue-300 transition-colors">
                        <RefreshCw size={13} className={`${refreshing ? 'animate-spin' : ''} text-slate-500`} strokeWidth={2.5} />
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <KpiCard title="Revenus nets" value={stats.ca_total} suffix=" F" trend="+12%" up icon={DollarSign} accent="blue" />
                <KpiCard title="Réservations" value={stats.reservations} trend="+5%" up icon={Activity} accent="orange" />
                <KpiCard title="Occupation" value={stats.occupation} suffix="%" trend="+2%" up icon={Percent} accent="slate" />
                <KpiCard title="Nouveaux clients" value={stats.nouveaux_clients} trend="+18%" up icon={Users} accent="emerald" />
            </div>

            {/* Insights */}
            <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                    <Zap size={12} className="text-orange-500" strokeWidth={2.5} />
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Insights actionnables</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {insights.map((ins, i) => <Insight key={i} {...ins} />)}
                </div>
            </div>

            {/* Heatmap + Occupation */}
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <div>
                            <p className="text-[13px] font-bold text-slate-800">Carte d'affluence</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">Intensité par heure et jour</p>
                        </div>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-lg">Heatmap</span>
                    </div>
                    <div className="p-4 overflow-x-auto"><Heatmap data={stats.heures_pointe} /></div>
                </div>

                <div className="flex flex-col gap-3">
                    <div className="bg-white border border-slate-200 rounded-xl p-4 flex-1">
                        <div className="flex items-center gap-4 mb-4">
                            <OccupancyRing value={stats.occupation} />
                            <div>
                                <p className="text-[13px] font-bold text-slate-800">Taux d'occupation</p>
                                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                                    {stats.occupation >= 85 ? 'Saturation imminente — action requise.' : 'Capacité encore disponible.'}
                                </p>
                            </div>
                        </div>
                        <div className="border-t border-slate-100 pt-3">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">Par jour</p>
                            <div className="flex gap-1 items-end h-12">
                                {stats.taux_semaine.map((v, i) => (
                                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                        <motion.div
                                            className={`w-full rounded-sm ${i >= 5 ? 'bg-orange-500' : 'bg-blue-700'}`}
                                            initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                                            style={{ transformOrigin: 'bottom', height: `${v}%`, opacity: 0.3 + (v / 100) * 0.7 }}
                                            transition={{ delay: 0.5 + i * 0.05 }} />
                                        <span className={`text-[8px] font-bold ${i >= 5 ? 'text-orange-500' : 'text-slate-400'}`}>{DAYS_S[i]}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
                        <div className="flex items-center gap-2 mb-2.5">
                            <Zap size={12} className="text-orange-500 fill-orange-500" />
                            <span className="text-[10px] font-black text-white uppercase tracking-wider">Signal IA</span>
                        </div>
                        <p className="text-[12px] leading-relaxed text-slate-400">
                            Le samedi {peakHour} est votre{' '}
                            <strong className="text-orange-400">créneau le plus lucratif</strong>.
                            Augmentez votre tarif de <strong className="text-white">+25%</strong> pour capturer la demande.
                        </p>
                    </div>
                </div>
            </div>

            {/* Trend + Distribution */}
            <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-4">
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <div>
                            <p className="text-[13px] font-bold text-slate-800">Évolution du chiffre d'affaires</p>
                            <p className="text-[11px] text-slate-400 mt-0.5">6 derniers mois · FCFA</p>
                        </div>
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                            <TrendingUp size={11} /> +12%
                        </span>
                    </div>
                    <div className="p-4 sm:p-5">
                        <TrendChart data={stats.revenus_mois} />
                        <div className="flex gap-1.5 mt-3">
                            {MONTHS.map((m, i) => (
                                <div key={m} className="flex-1 flex flex-col items-center gap-1">
                                    <div className={`w-full h-1 rounded-full ${i === 5 ? 'bg-blue-700' : 'bg-slate-100'}`} />
                                    <span className={`text-[9px] font-bold ${i === 5 ? 'text-blue-700' : 'text-slate-400'}`}>{m}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2">
                            {[
                                { label: 'Mois record', value: `${fmt(Math.max(...stats.revenus_mois))} F`, color: 'text-blue-700' },
                                { label: 'Mois en cours', value: `${fmt(stats.revenus_mois[5])} F`, color: 'text-slate-800' },
                                { label: 'Moy. mensuelle', value: `${fmt(Math.round(stats.revenus_mois.reduce((a, b) => a + b, 0) / 6))} F`, color: 'text-slate-500' },
                            ].map(s => (
                                <div key={s.label} className="bg-slate-50 rounded-xl p-3">
                                    <p className={`text-[12px] font-bold font-mono ${s.color} truncate`}>{s.value}</p>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1">{s.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/50">
                        <p className="text-[13px] font-bold text-slate-800">Répartition par parking</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Contribution au CA total</p>
                    </div>
                    <div className="p-2">
                        {stats.revenus_detail?.map((r, i) => (
                            <StatRow key={i} item={r} index={i} />
                        ))}
                    </div>
                    {stats.revenus_detail[0] && (
                        <div className="mx-4 mb-4 p-3 bg-blue-50/60 border border-blue-100 rounded-xl">
                            <p className="text-[11px] text-blue-800 leading-relaxed">
                                <strong>{stats.revenus_detail[0].label}</strong> concentre{' '}
                                <strong className="text-blue-700">{stats.revenus_detail[0].pct}%</strong> du CA total. Protégez ce parking en priorité.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AnalyticsDashboard;