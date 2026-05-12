import React, { useState } from "react";
import {
  Search, Car, CreditCard, Clock, MapPin, Shield,
  ChevronDown, ChevronRight, MessageCircle, Phone,
  CheckCircle2, AlertCircle, RefreshCcw, Star, HelpCircle,
  Wallet, CalendarX, Navigation,
} from "lucide-react";

/* ── Tokens directs (pas de CSS variable) ── */
const B   = "#1B3FA0";
const BM  = "#2B52C8";
const BL  = "#EEF2FF";
const BX  = "#F5F7FF";
const O   = "#F97316";
const OL  = "#FFF7ED";
const T   = "#0F172A";
const T2  = "#475569";
const T3  = "#94A3B8";
const BD  = "#E2E8F0";
const BG  = "#F8FAFC";
const W   = "#ffffff";
const GR  = "#10B981";
const GL  = "#ECFDF5";
const GB  = "#A7F3D0";

const CATEGORIES = [
  { key: "reservation", label: "Réservation",    icon: <Car size={15} />,         bg: BL,       color: B   },
  { key: "paiement",    label: "Paiement",        icon: <CreditCard size={15} />,  bg: OL,       color: O   },
  { key: "annulation",  label: "Annulation",      icon: <CalendarX size={15} />,   bg: "#FEF2F2",color:"#DC2626" },
  { key: "navigation",  label: "Navigation",      icon: <Navigation size={15} />,  bg: GL,       color: GR  },
  { key: "securite",    label: "Sécurité",         icon: <Shield size={15} />,      bg: "#F5F3FF",color:"#7C3AED" },
  { key: "contact",     label: "Nous contacter",  icon: <MessageCircle size={15} />,bg: BG,      color: T2  },
];

const STEPS = [
  { num:"01", title:"Choisissez votre parking",   tip:"💡 Filtrez par prix, distance ou type", tipBg:BL, tipColor:B, tipBorder:"rgba(27,63,160,.15)",
    body:"Entrez votre destination. SenovaPark affiche les parkings disponibles autour de vous avec tarifs et disponibilités en temps réel." },
  { num:"02", title:"Sélectionnez vos créneaux",  tip:"⏱ Prolongez depuis l'appli",           tipBg:BL, tipColor:B, tipBorder:"rgba(27,63,160,.15)",
    body:"Indiquez la date, l'heure d'arrivée et la durée. Le tarif total est calculé automatiquement avant confirmation." },
  { num:"03", title:"Confirmez et payez",          tip:"🔒 Paiement 100% sécurisé",            tipBg:GL, tipColor:"#065F46", tipBorder:GB,
    body:"Payez via Wave, Orange Money ou carte. Vous recevez immédiatement un code de confirmation par SMS et email." },
  { num:"04", title:"Arrivez et scannez",          tip:"📱 Code fonctionnel hors connexion",   tipBg:OL, tipColor:"#c2410c", tipBorder:"#fdba74",
    body:"Présentez votre QR code à l'entrée. La barrière s'ouvre automatiquement. Aucune paperasse, aucun guichet." },
];

const FAQS: Record<string, { q: string; a: string }[]> = {
  reservation: [
    { q:"Puis-je modifier l'heure de ma réservation ?", a:"Oui, jusqu'à 30 minutes avant le début de votre créneau depuis 'Mes réservations'." },
    { q:"Que se passe-t-il si je suis en retard ?",     a:"Votre place est maintenue 30 minutes. Au-delà, la réservation peut être annulée si le parking est complet." },
    { q:"Puis-je réserver pour quelqu'un d'autre ?",    a:"Oui, renseignez la plaque du véhicule concerné. Le conducteur recevra le QR code par SMS." },
  ],
  paiement: [
    { q:"Quels moyens de paiement sont acceptés ?", a:"Wave, Orange Money, Free Money, Visa et Mastercard. Paiement entièrement sécurisé." },
    { q:"Puis-je obtenir une facture ?",             a:"Oui, disponible en PDF dans votre espace 'Historique' après chaque paiement." },
    { q:"Y a-t-il des frais cachés ?",               a:"Non. Le prix affiché est le prix final, sans frais de service ni surprise." },
  ],
  annulation: [
    { q:"Comment annuler une réservation ?",          a:"Depuis 'Mes réservations', sélectionnez-la et cliquez 'Annuler'. Gratuit si plus de 2h avant." },
    { q:"Suis-je remboursé ?",                        a:"Oui à 100% si annulation >2h avant. Remboursement sous 24h-48h sur votre moyen de paiement." },
    { q:"Le parking est fermé à mon arrivée ?",       a:"Contactez notre support via le chat. Nous trouvons une alternative ou remboursons intégralement." },
  ],
  navigation: [
    { q:"L'app fonctionne-t-elle hors connexion ?", a:"Le QR code fonctionne hors connexion. La carte et la recherche nécessitent une connexion." },
    { q:"Comment naviguer vers le parking ?",        a:"Appuyez sur 'M'y rendre' pour ouvrir Google Maps ou Waze directement depuis l'appli." },
  ],
  securite: [
    { q:"Mes données bancaires sont-elles sécurisées ?", a:"SenovaPark ne stocke jamais vos données bancaires. Paiements traités par prestataires certifiés PCI-DSS." },
    { q:"Mon véhicule est-il assuré ?",                   a:"Chaque parking partenaire dispose d'une assurance RC. Consultez la fiche parking pour les détails." },
  ],
  contact: [],
};

function FAQ({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      {items.map((item, i) => (
        <div key={i} style={{ background:W, border:`1px solid ${open===i ? "rgba(27,63,160,.25)" : BD}`, borderRadius:12, overflow:"hidden", transition:"border-color .13s" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 18px", cursor:"pointer", gap:12 }}
            onClick={() => setOpen(open === i ? null : i)}>
            <span style={{ fontSize:14, fontWeight:600, color:T, flex:1 }}>{item.q}</span>
            <div style={{ width:26, height:26, borderRadius:6, background: open===i ? BL : BG, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, color: open===i ? B : T3, transition:"all .2s", transform: open===i ? "rotate(180deg)" : "none" }}>
              <ChevronDown size={14} strokeWidth={2.5} />
            </div>
          </div>
          {open === i && (
            <div style={{ fontSize:13, color:T2, lineHeight:1.75, padding:"0 18px 16px", borderTop:`1px solid ${BD}` }}>{item.a}</div>
          )}
        </div>
      ))}
    </div>
  );
}

function SectionHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <h2 style={{ fontFamily:"'Sora',sans-serif", fontSize:22, fontWeight:800, color:T, margin:"0 0 6px", letterSpacing:"-.02em" }}>{title}</h2>
      <p style={{ fontSize:14, color:T3, margin:0 }}>{sub}</p>
    </div>
  );
}

function InfoCard({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const [hov, setHov] = useState(false);
  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background:W, border:`1px solid ${hov ? "rgba(27,63,160,.2)" : BD}`, borderRadius:12, padding:18, transition:"all .13s", boxShadow: hov ? "0 4px 16px rgba(27,63,160,.07)" : "none", ...style }}>
      {children}
    </div>
  );
}

export function HelpPage() {
  const [active, setActive] = useState("reservation");
  const [search, setSearch] = useState("");

  return (
    <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", background:BG, minHeight:"100vh", color:T }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');`}</style>


      {/* Hero */}
      <div style={{ background:`linear-gradient(135deg,${B} 0%,${BM} 100%)`, padding:"4rem 1.5rem 3rem" }}>
        <div style={{ maxWidth:680, margin:"0 auto", textAlign:"center" }}>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:36, fontWeight:800, color:"#fff", margin:"0 0 12px", letterSpacing:"-.025em" }}>
            Comment pouvons-nous <span style={{ color:"#fbbf24" }}>vous aider ?</span>
          </h1>
          <p style={{ fontSize:16, color:"rgba(255,255,255,.75)", margin:"0 0 2rem", lineHeight:1.7 }}>
            Réponses sur les réservations, paiements, annulations et bien plus.
          </p>
          <div style={{ display:"flex", alignItems:"center", background:W, borderRadius:12, padding:"6px 6px 6px 16px", boxShadow:"0 8px 32px rgba(0,0,0,.15)" }}>
            <Search size={16} color={T3} style={{ marginRight:8, flexShrink:0 }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher… ex: annuler une réservation"
              style={{ flex:1, border:"none", outline:"none", fontSize:15, fontFamily:"inherit", color:T, background:"transparent" }} />
            <button style={{ padding:"10px 20px", background:O, color:"#fff", border:"none", borderRadius:8, fontFamily:"inherit", fontSize:14, fontWeight:700, cursor:"pointer", display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
              <Search size={14} /> Rechercher
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth:1100, margin:"0 auto", padding:"3rem 1.5rem 5rem", display:"grid", gridTemplateColumns:"240px 1fr", gap:"2.5rem", alignItems:"start" }}>

        {/* Sidebar */}
        <aside style={{ position:"sticky", top:80, display:"flex", flexDirection:"column", gap:4 }}>
          <div style={{ fontSize:11, fontWeight:700, color:T3, textTransform:"uppercase", letterSpacing:".07em", padding:"0 10px", marginBottom:4 }}>Catégories</div>
          {CATEGORIES.map(cat => {
            const isActive = active === cat.key;
            return (
              <button key={cat.key} onClick={() => setActive(cat.key)}
                style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 12px", borderRadius:9, border:"none", background: isActive ? BL : "none", cursor:"pointer", width:"100%", textAlign:"left", fontFamily:"inherit", fontSize:14, fontWeight: isActive ? 600 : 500, color: isActive ? B : T2, transition:"all .12s" }}>
                <div style={{ width:30, height:30, borderRadius:7, background: isActive ? cat.bg : "transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {React.cloneElement(cat.icon as React.ReactElement)}
                </div>
                {cat.label}
              </button>
            );
          })}
        </aside>

        {/* Content */}
        <div style={{ display:"flex", flexDirection:"column", gap:"2rem" }}>

          {active === "reservation" && (<>
            <SectionHead title="Comment réserver un parking ?" sub="Suivez ces 4 étapes pour réserver votre place en moins de 2 minutes." />
            <div style={{ background:W, border:`1px solid ${BD}`, borderRadius:14, overflow:"hidden" }}>
              {STEPS.map((s, i) => (
                <div key={i} style={{ display:"flex", gap:16, padding:"20px 22px", borderBottom: i < STEPS.length-1 ? `1px solid ${BD}` : "none" }}>
                  <div style={{ width:32, height:32, borderRadius:8, background:BL, color:B, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontFamily:"'Sora',sans-serif", fontSize:13, fontWeight:800 }}>{s.num}</div>
                  <div>
                    <h4 style={{ fontSize:15, fontWeight:700, color:T, margin:"0 0 4px" }}>{s.title}</h4>
                    <p style={{ fontSize:13, color:T2, margin:0, lineHeight:1.65 }}>{s.body}</p>
                    <span style={{ display:"inline-flex", alignItems:"center", gap:5, marginTop:8, fontSize:11, fontWeight:600, padding:"3px 9px", borderRadius:99, background:s.tipBg, color:s.tipColor, border:`1px solid ${s.tipBorder}` }}>{s.tip}</span>
                  </div>
                </div>
              ))}
            </div>
            <div>
              <h3 style={{ fontFamily:"'Sora',sans-serif", fontSize:17, fontWeight:700, margin:"0 0 14px" }}>Questions fréquentes</h3>
              <FAQ items={FAQS.reservation} />
            </div>
          </>)}

          {active === "paiement" && (<>
            <SectionHead title="Paiements & Facturation" sub="Tout sur les moyens de paiement acceptés et la facturation." />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { emoji:"💳", title:"Carte bancaire", body:"Visa & Mastercard. Paiement sécurisé 3D Secure.", bg:BL },
                { emoji:"🌊", title:"Wave",           body:"Paiement instantané depuis votre compte Wave.", bg:BL },
                { emoji:"🟠", title:"Orange Money",   body:"Direct depuis votre portefeuille Orange Money.", bg:OL },
                { emoji:"🟡", title:"Free Money",     body:"Compatible tous les comptes Free Money.",        bg:"#FEFCE8" },
              ].map((m, i) => (
                <InfoCard key={i} style={{ background:m.bg }}>
                  <div style={{ fontSize:28 }}>{m.emoji}</div>
                  <h4 style={{ fontSize:14, fontWeight:700, color:T, margin:"10px 0 5px" }}>{m.title}</h4>
                  <p style={{ fontSize:13, color:T2, margin:0, lineHeight:1.6 }}>{m.body}</p>
                </InfoCard>
              ))}
            </div>
            <FAQ items={FAQS.paiement} />
          </>)}

          {active === "annulation" && (<>
            <SectionHead title="Annulations & Remboursements" sub="Notre politique d'annulation est transparente et juste." />
            <div style={{ background:W, border:`1px solid ${BD}`, borderRadius:14, overflow:"hidden" }}>
              {[
                { time:"Plus de 2h avant",         refund:"Remboursement 100%", bg:GL,   color:"#065F46", border:GB,        icon:<CheckCircle2 size={16} color={GR} /> },
                { time:"Entre 30min et 2h avant",  refund:"Remboursement 50%",  bg:OL,   color:"#c2410c", border:"#fdba74", icon:<AlertCircle size={16} color={O} /> },
                { time:"Moins de 30min avant",     refund:"Non remboursable",   bg:BL,   color:B,         border:"rgba(27,63,160,.15)", icon:<RefreshCcw size={16} color={B} /> },
              ].map((r, i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"18px 22px", borderBottom: i < 2 ? `1px solid ${BD}` : "none" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                    {r.icon}
                    <span style={{ fontSize:14, fontWeight:600, color:T }}>{r.time}</span>
                  </div>
                  <span style={{ display:"inline-flex", alignItems:"center", gap:5, fontSize:11, fontWeight:600, padding:"3px 9px", borderRadius:99, background:r.bg, color:r.color, border:`1px solid ${r.border}` }}>{r.refund}</span>
                </div>
              ))}
            </div>
            <FAQ items={FAQS.annulation} />
          </>)}

          {active === "navigation" && (<>
            <SectionHead title="Navigation & Application" sub="Trouvez et rejoignez votre parking sans stress." />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { icon:<Navigation size={20} color={B} />,  bg:BL,        title:"GPS intégré",      body:"Lancez la navigation depuis l'app en un seul tap." },
                { icon:<Star size={20} color={O} />,         bg:OL,        title:"Parkings favoris", body:"Enregistrez vos parkings préférés pour réserver plus vite." },
                { icon:<Clock size={20} color={GR} />,       bg:GL,        title:"Historique",       body:"Toutes vos réservations passées et futures au même endroit." },
                { icon:<HelpCircle size={20} color="#7C3AED"/>,bg:"#F5F3FF",title:"Notifications",   body:"Rappels SMS et push avant le début de votre stationnement." },
              ].map((c, i) => (
                <InfoCard key={i}>
                  <div style={{ width:40, height:40, borderRadius:10, background:c.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>{c.icon}</div>
                  <h4 style={{ fontSize:14, fontWeight:700, color:T, margin:"10px 0 5px" }}>{c.title}</h4>
                  <p style={{ fontSize:13, color:T2, margin:0, lineHeight:1.6 }}>{c.body}</p>
                </InfoCard>
              ))}
            </div>
            <FAQ items={FAQS.navigation} />
          </>)}

          {active === "securite" && (<>
            <SectionHead title="Sécurité & Confidentialité" sub="Votre sécurité et celle de vos données sont notre priorité." />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { emoji:"🔒", title:"Chiffrement SSL",   body:"Toutes les communications sont chiffrées de bout en bout.", bg:BL },
                { emoji:"🛡️", title:"PCI-DSS certifié",  body:"Prestataires de paiement aux plus hauts standards de sécurité.", bg:GL },
                { emoji:"👁️", title:"Vidéosurveillance", body:"Chaque parking partenaire est vérifié et surveillé.", bg:OL },
                { emoji:"📋", title:"RGPD compliant",    body:"Vos données ne sont jamais vendues ni partagées.", bg:"#F5F3FF" },
              ].map((c, i) => (
                <InfoCard key={i} style={{ background:c.bg }}>
                  <div style={{ fontSize:28 }}>{c.emoji}</div>
                  <h4 style={{ fontSize:14, fontWeight:700, color:T, margin:"10px 0 5px" }}>{c.title}</h4>
                  <p style={{ fontSize:13, color:T2, margin:0, lineHeight:1.6 }}>{c.body}</p>
                </InfoCard>
              ))}
            </div>
            <FAQ items={FAQS.securite} />
          </>)}

          {active === "contact" && (<>
            <SectionHead title="Contactez notre équipe" sub="Support disponible 7j/7 pour vous aider." />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12 }}>
              {[
                { icon:<MessageCircle size={20} color={B} />, bg:BL, label:"Chat en direct", sub:"Réponse en moins de 5 min", cta:<div style={{ marginTop:14, padding:"8px 16px", background:B, color:"#fff", borderRadius:8, fontSize:13, fontWeight:700, cursor:"pointer" }}>Ouvrir le chat</div> },
                { icon:<Phone size={20} color={O} />,         bg:OL, label:"Téléphone",      sub:"Lun-Ven · 8h - 20h",        cta:<div style={{ marginTop:14, fontFamily:"'Sora',sans-serif", fontSize:16, fontWeight:700, color:O }}>+221 33 800 00 00</div> },
                { icon:<Wallet size={20} color={GR} />,       bg:GL, label:"Email support",  sub:"Réponse sous 24h",           cta:<div style={{ marginTop:14, fontSize:13, fontWeight:600, color:GR }}>support@senovapark.sn</div> },
              ].map((c, i) => (
                <div key={i} style={{ background:W, border:`1px solid ${BD}`, borderRadius:12, padding:20, textAlign:"center", cursor:"pointer", transition:"all .13s" }}>
                  <div style={{ width:44, height:44, borderRadius:12, background:c.bg, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 12px" }}>{c.icon}</div>
                  <div style={{ fontSize:14, fontWeight:700, color:T, marginBottom:4 }}>{c.label}</div>
                  <div style={{ fontSize:12, color:T3 }}>{c.sub}</div>
                  {c.cta}
                </div>
              ))}
            </div>
            <div style={{ background:W, border:`1px solid ${BD}`, borderRadius:14, padding:24, display:"flex", gap:16, alignItems:"flex-start" }}>
              <div style={{ width:44, height:44, borderRadius:12, background:BL, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <Star size={20} color={B} />
              </div>
              <div>
                <h3 style={{ fontFamily:"'Sora',sans-serif", fontSize:16, fontWeight:700, margin:"0 0 5px" }}>Satisfaction garantie</h3>
                <p style={{ fontSize:13, color:T2, margin:0, lineHeight:1.7 }}>98% de nos utilisateurs sont satisfaits. Si votre problème n'est pas résolu sous 24h, vous êtes remboursé intégralement.</p>
              </div>
            </div>
          </>)}

        </div>
      </div>
    </div>
  );
}

export default HelpPage;