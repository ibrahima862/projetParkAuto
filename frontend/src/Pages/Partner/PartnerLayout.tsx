import { useState, useEffect, useCallback } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar, SIDEBAR_FULL, SIDEBAR_MINI } from '../../components/Sidebar'; 
import { DashboardStatus } from '../../components/Partner/Dashbaord/DashboardEmptyState';


/* ── TYPES ── */
interface ParkingItem {
  id: number;
  statut: 'valide' | 'en_attente' | 'rejete';
  nom:string;
}

/* ── MAIN LAYOUT COMPONENT ── */
export function PartnerLayout() {
  const navigate = useNavigate();
  
  // 1. ÉTATS DE L'INTERFACE
  const [collapsed, setCollapsed] = useState(() => {
    return JSON.parse(localStorage.getItem('sidebarCollapsed') ?? 'false');
  });
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // 2. ÉTATS DES DONNÉES (LOGIQUE DE GARDE)
  const [parkings, setParkings] = useState<ParkingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // ── CHARGEMENT DES DONNÉES DE VÉRIFICATION ──
  const checkStatus = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      // Utilisation de ta variable d'environnement corrigée
      const res = await fetch(`http://127.0.0.1:8000/api/partenaire/parkings`, {
        headers: { 
            Authorization: `Bearer ${token}`, 
            Accept: 'application/json' 
        },
      });
      if (res.ok) {
        const data = await res.json();
        setParkings(Array.isArray(data) ? data : data.data ?? []);
      }
    } catch (error) {
      console.error("Erreur lors de la vérification du statut:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── GESTION DU RESPONSIVE ET INITIALISATION ──
  useEffect(() => {
    checkStatus();
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [checkStatus]);

  // ── LOGIQUE DE DÉCISION DU CONTENU (GÉNÉRALISATION) ──
  const renderContent = () => {
   
   
    // Cas B : Parkings existants mais aucun n'est validé (en attente ou rejeté)
   const isApproved = parkings.some(p => p.statut === 'valide');

if (!parkings.length) {
  return null; // or a fallback UI
}

const nom = parkings[0].nom;

if (!isApproved) {
  return <DashboardStatus parkingName={nom} />;
}
    // Cas C : Autorisé à voir les sections (Analytics, Flux, etc.)
    return <Outlet />;
  };

  const dynamicMargin = isMobile ? 0 : (collapsed ? SIDEBAR_MINI : SIDEBAR_FULL);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* ── SIDEBAR (Toujours visible pour permettre la déconnexion/profil) ── */}
      <Sidebar 
        user={user} 
        onCollapseChange={(val) => {
            setCollapsed(val);
            localStorage.setItem('sidebarCollapsed', JSON.stringify(val));
        }}
        initials={user?.name?.substring(0, 2).toUpperCase() || 'SP'}
      />
      
      {/* ── ZONE DE CONTENU PRINCIPALE ── */}
      <div 
        className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out"
        style={{ marginLeft: dynamicMargin }}
      >
        <main className="flex-1">
          <div className="max-w-[1400px] mx-auto min-h-screen relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={loading ? 'loading' : parkings.length === 0 ? 'empty' : 'content'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

export default PartnerLayout;