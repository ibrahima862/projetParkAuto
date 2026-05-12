import React, { useState, useEffect, useMemo } from "react";
import { 
  MapPin, LogOut, Menu, X, ChevronDown, User, BellRing 
} from "lucide-react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { NotificationBell } from "./NotificationBell";

/* ─── NAV LINK (Desktop) ─── */
function NavLink({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <Link to={to}
      className={`relative text-[11px] font-black uppercase tracking-widest transition-colors
        ${active ? 'text-orange-500' : 'text-zinc-500 hover:text-zinc-900'}`}>
      {label}
      {active && (
        <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-1 h-0.5 bg-orange-500 rounded-full" />
      )}
    </Link>
  );
}

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const auth = useMemo(() => {
    const token = localStorage.getItem('token');
    const rawUser = localStorage.getItem('user');
    let userData = null;
    try { userData = rawUser ? JSON.parse(rawUser) : null; } catch (e) {}
    return { token, role: userData?.role || localStorage.getItem('role'), user: userData };
  }, [location.pathname]);

  const initials = useMemo(() => {
    if (!auth.user?.name) return 'U';
    return auth.user.name.split(' ').map((w: any) => w[0]).join('').toUpperCase().slice(0, 2);
  }, [auth.user]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // Ferme le menu mobile lors d'un changement de page
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const NAV_LINKS = [
    { to: '/parking-lots', label: 'Trouver un parking' },
    { to: '/becomepartner', label: 'Devenir partenaire' },
    { to: '/help', label: 'Aide' },
  ];

  const dashHref = auth.role === 'admin' ? '/admin/dashboard' : auth.role === 'proprietaireparking' ? '/partner/dashboard' : '/profile';

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans">
      {/* ══ NAV BAR ══ */}
      <nav className={`h-16 px-4 md:px-10 flex items-center justify-between sticky top-0 z-[60] transition-all duration-300 ${
        scrolled ? 'bg-white/90 backdrop-blur-md border-b border-zinc-200 shadow-sm' : 'bg-white border-b border-transparent'
      }`}>
        {/* LOGO */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-blue-900 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
            <MapPin size={14} className="text-white" fill="currentColor"/>
          </div>
          <span className="text-[15px] font-black text-blue-950 tracking-tighter uppercase">
            Senova<span className="text-orange-500">Park</span>
          </span>
        </Link>

        {/* DESKTOP LINKS */}
        <div className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map(l => (
            <NavLink key={l.to} to={l.to} label={l.label} active={location.pathname === l.to} />
          ))}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2 sm:gap-4">
          <NotificationBell />

          {!auth.token ? (
            <Link to="/login" className="hidden sm:flex h-9 px-5 bg-blue-900 text-white text-[11px] font-bold rounded-xl hover:bg-orange-500 transition-all items-center">
              CONNEXION
            </Link>
          ) : (
            <div className="relative group hidden sm:block">
              <button className="flex items-center gap-2 p-1.5 pr-3 rounded-xl border border-zinc-200 bg-white hover:border-blue-300 transition-all">
                <div className="w-7 h-7 rounded-lg bg-blue-900 flex items-center justify-center text-[10px] font-black text-white">
                  {initials}
                </div>
                <ChevronDown size={12} className="text-zinc-400 group-hover:rotate-180 transition-transform" />
              </button>
              <div className="absolute right-0 top-full pt-2 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all w-48">
                <div className="bg-white border border-zinc-100 rounded-2xl shadow-xl p-2">
                  <Link to={dashHref} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-blue-50 text-zinc-600 hover:text-blue-900 transition-colors">
                    <User size={14} /> <span className="text-[12px] font-bold">Mon Compte</span>
                  </Link>
                  <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 text-red-500 transition-colors">
                    <LogOut size={14} /> <span className="text-[12px] font-bold">Déconnexion</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MOBILE BURGER */}
          <button onClick={() => setMenuOpen(true)} className="lg:hidden p-2 bg-zinc-100 rounded-xl text-zinc-600">
            <Menu size={20} />
          </button>
        </div>
      </nav>

      {/* ══ MOBILE MENU OVERLAY ══ */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)} className="fixed inset-0 bg-blue-950/40 backdrop-blur-sm z-[70]" />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25 }}
              className="fixed right-0 top-0 h-full w-[280px] bg-white z-[80] p-6 shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-center mb-10">
                <span className="font-black text-blue-950 uppercase text-sm">Menu</span>
                <button onClick={() => setMenuOpen(false)} className="p-2 bg-zinc-100 rounded-full text-zinc-500"><X size={20}/></button>
              </div>
              <div className="flex flex-col gap-5">
                {NAV_LINKS.map(l => (
                  <Link key={l.to} to={l.to} className={`text-sm font-black uppercase tracking-widest ${location.pathname === l.to ? 'text-orange-500' : 'text-zinc-600'}`}>
                    {l.label}
                  </Link>
                ))}
                <div className="h-px bg-zinc-100 my-2" />
                {auth.token ? (
                  <>
                    <Link to={dashHref} className="flex items-center gap-3 text-zinc-700 font-bold text-sm">
                      <User size={18} /> MON COMPTE
                    </Link>
                    <button onClick={handleLogout} className="flex items-center gap-3 text-red-500 font-bold text-sm text-left">
                      <LogOut size={18} /> DÉCONNEXION
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="w-full py-4 bg-blue-900 text-white text-center rounded-xl font-bold">CONNEXION</Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ══ MAIN CONTENT ══ */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ══ FOOTER ══ */}
      <footer className="bg-[#060F2A] text-zinc-400 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 border-b border-white/5 pb-12">
            <div className="col-span-1 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <MapPin size={16} className="text-orange-500" fill="currentColor" />
                <span className="text-lg font-black text-white uppercase tracking-tighter">SenovaPark</span>
              </div>
              <p className="text-xs leading-relaxed max-w-xs">
                Simplifiez votre stationnement urbain. Trouvez, réservez et payez votre place en quelques clics.
              </p>
            </div>
            <div>
              <h4 className="text-white text-[11px] font-black uppercase tracking-widest mb-5">Explorer</h4>
              <ul className="space-y-3 text-[12px] font-medium">
                <li><Link to="/parking-lots" className="hover:text-orange-500 transition-colors">Parkings disponibles</Link></li>
                <li><Link to="/becomepartner" className="hover:text-orange-500 transition-colors">Espace Propriétaire</Link></li>
                <li><Link to="/help" className="hover:text-orange-500 transition-colors">Centre d'aide</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-[11px] font-black uppercase tracking-widest mb-5">Légal</h4>
              <ul className="space-y-3 text-[12px] font-medium">
                <li><Link to="/cgu" className="hover:text-orange-500 transition-colors">CGU & Vente</Link></li>
                <li><Link to="/privacy" className="hover:text-orange-500 transition-colors">Confidentialité</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-[11px] font-black uppercase tracking-widest mb-5">Contact</h4>
              <p className="text-[12px] mb-2 font-medium">Dakar, Sénégal</p>
              <p className="text-[12px] text-orange-500 font-bold underline">contact@senovapark.sn</p>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
            <span>© 2024 SENOVAPARK S.N.R</span>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white">Twitter</a>
              <a href="#" className="hover:text-white">LinkedIn</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Layout;