import React, { useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight, Loader2, Eye, EyeOff, AlertCircle,
  CheckCircle2, ShieldCheck, Sparkles, Upload, X, ChevronLeft,
} from "lucide-react";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
.r{--b:#1B3FA0;--bm:#2B52C8;--bl:#EEF2FF;--o:#F97316;--ol:#FFF7ED;--t:#0F172A;--t2:#475569;--t3:#94A3B8;--bd:#E2E8F0;--bg:#F8FAFC;--w:#fff;font-family:'Plus Jakarta Sans',sans-serif;background:var(--w);min-height:100vh;color:var(--t)}
.page{max-width:1100px;margin:0 auto;padding:3rem 1.5rem 5rem}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:start}
@media(max-width:860px){.grid{grid-template-columns:1fr;gap:2rem}}
.hero{display:flex;flex-direction:column;gap:1.75rem;position:sticky;top:5rem}
.badge{display:inline-flex;align-items:center;gap:6px;background:var(--ol);color:#c2410c;font-size:12px;font-weight:600;padding:5px 12px;border-radius:99px;border:1.5px solid #fdba74;width:fit-content}
.dot{width:6px;height:6px;border-radius:50%;background:var(--o);animation:p 2s infinite}
@keyframes p{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.3)}}
.feats{display:flex;flex-direction:column;gap:1px;background:var(--bd);border-radius:14px;overflow:hidden;border:1px solid var(--bd)}
.feat{display:flex;align-items:flex-start;gap:12px;padding:16px 18px;background:var(--w);transition:background .12s}
.feat:hover{background:var(--bl)}
.ficon{width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.card{background:var(--w);border:1px solid var(--bd);border-radius:16px;padding:2rem;box-shadow:0 4px 24px rgba(27,63,160,.07)}
.prog{display:flex;gap:5px;margin-bottom:1.75rem}
.step{height:4px;border-radius:99px;flex:1;transition:background .3s}
.sl{font-size:11px;font-weight:700;color:var(--bm);text-transform:uppercase;letter-spacing:.08em;display:flex;align-items:center;gap:9px;margin:1.4rem 0 .9rem}
.sl::after{content:'';flex:1;height:1px;background:var(--bd)}
.fg{display:flex;flex-direction:column;gap:12px}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.f{display:flex;flex-direction:column;gap:5px}
.f label{font-size:13px;font-weight:600;color:var(--t)}
.f input,.f textarea{width:100%;padding:10px 13px;border:1.5px solid var(--bd);border-radius:8px;font-size:14px;color:var(--t);font-family:inherit;outline:none;transition:all .13s}
.f input:focus,.f textarea:focus{border-color:var(--bm);background:var(--w);box-shadow:0 0 0 4px rgba(43,82,200,.1)}
.f input::placeholder,.f textarea::placeholder{color:var(--t3)}
.f textarea{resize:none;min-height:85px}
.pr{position:relative}
.pt{position:absolute;right:11px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--t3);padding:0;display:flex}
.btn{width:100%;margin-top:1.25rem;padding:13px;background:var(--b);color:#fff;border:none;border-radius:8px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all .14s}
.btn:hover:not(:disabled){background:var(--bm);transform:translateY(-1px);box-shadow:0 6px 20px rgba(27,63,160,.28)}
.btn:disabled{opacity:.55;cursor:not-allowed}
.btn-o{background:var(--o)}.btn-o:hover:not(:disabled){background:#ea6c0a;box-shadow:0 6px 20px rgba(249,115,22,.28)}
.err{display:flex;align-items:center;gap:9px;background:#fef2f2;border:1px solid #fecaca;color:#dc2626;padding:11px 13px;border-radius:8px;font-size:13px;font-weight:500;margin-bottom:1rem}
.terms{font-size:12px;color:var(--t3);text-align:center;margin-top:10px;line-height:1.6}
.terms a{color:var(--b);text-decoration:none;font-weight:500}
.cin-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.cz{border:2px dashed var(--bd);border-radius:12px;min-height:155px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;transition:all .15s;background:var(--bg);position:relative;overflow:hidden}
.cz:hover,.cz.drag{border-color:var(--bm);background:var(--bl)}
.cz.filled{border-style:solid;border-color:var(--bm);background:var(--bl)}
.cz img{width:100%;height:100%;object-fit:cover;position:absolute;inset:0;border-radius:10px}
.cz-ov{position:absolute;inset:0;background:rgba(27,63,160,.5);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .15s;border-radius:10px}
.cz.filled:hover .cz-ov{opacity:1}
.cz-rm{position:absolute;top:7px;right:7px;width:24px;height:24px;background:rgba(15,23,42,.65);border:none;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;z-index:2}
.tip{display:flex;gap:10px;padding:12px 14px;background:var(--bl);border:1px solid rgba(27,63,160,.15);border-radius:9px}
.bk{display:inline-flex;align-items:center;gap:6px;background:none;border:none;cursor:pointer;font-size:13px;font-weight:600;color:var(--t2);padding:0;margin-bottom:1.5rem;transition:color .12s}
.bk:hover{color:var(--t)}
`;

function CINZone({ label, file, onChange, onRemove }: {
  label: string; file: File | null;
  onChange: (f: File) => void; onRemove: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const preview = file ? URL.createObjectURL(file) : null;
  return (
    <div
      className={`cz${file ? " filled" : ""}${drag ? " drag" : ""}`}
      onClick={() => !file && ref.current?.click()}
      onDragOver={e => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) onChange(f); }}
    >
      <input ref={ref} type="file" accept="image/*,capture=camera" style={{ display: "none" }}
        onChange={e => { const f = e.target.files?.[0]; if (f) onChange(f); }} />
      {preview ? (
        <>
          <img src={preview} alt={label} />
          <div className="cz-ov"><CheckCircle2 size={28} color="#fff" strokeWidth={2.5} /></div>
          <button className="cz-rm" onClick={e => { e.stopPropagation(); onRemove(); }}><X size={12} /></button>
        </>
      ) : (
        <>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "var(--bl)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Upload size={18} color="var(--b)" strokeWidth={2} />
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--t2)" }}>{label}</div>
            <div style={{ fontSize: 11, color: "var(--t3)", marginTop: 2 }}>Photo ou glisser-déposer</div>
          </div>
        </>
      )}
    </div>
  );
}

export function BecomePartner() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPwd, setShowPwd] = useState(false);
  const [cinRecto, setCinRecto] = useState<File | null>(null);
  const [cinVerso, setCinVerso] = useState<File | null>(null);

  const stored = useMemo(() => { try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch { return {}; } }, []);
  const [form, setForm] = useState({
    name: stored.name || "", email: stored.email || "", telephone: stored.telephone || "",
    password: "", password_confirmation: "", nomParking: "", quartier: "", capacite: "", description: "",
    role:'proprietaireparking',longitude:'',latitude:'',rectoCIN:'',versoCIN:''
  });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cinRecto || !cinVerso) { setError("Veuillez fournir les deux faces de votre CIN."); return; }
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("rectoCIN", cinRecto); fd.append("versoCIN", cinVerso);
      const res = await fetch(token ? `${(import.meta as any).env.VITE_API_URL}/api/parking` :  `${(import.meta as any).env.VITE_API_URL}/api/register`, {
        method: "POST", headers: {"Accept": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}),}, body: fd,
      });
      const data = await res.json();
      if (!res.ok) setError(data.message || "Une erreur est survenue.");
      else navigate("/dashboard-partner");
    } catch { setError("Impossible de contacter le serveur."); }
    finally { setLoading(false);}
  };

  const FEATS = [
    { icon: <CheckCircle2 size={17} color="var(--b)" />, bg: "var(--bl)", title: "Inscription 100% gratuite", sub: "Commission uniquement sur réservations réussies." },
    { icon: <ShieldCheck size={17} color="var(--o)" />, bg: "var(--ol)", title: "Paiements sécurisés", sub: "Wave & Orange Money chaque semaine." },
    { icon: <Sparkles size={17} color="#059669" />, bg: "#ECFDF5", title: "Support 24/7", sub: "Équipe dédiée à votre réussite." },
  ];

  return (
    <div className="r">
      <style>{CSS}</style>
      <main className="page">
        <div className="grid">
          {/* ── HERO ── */}
          <section className="hero">
            <div>
              <div className="badge"><span className="dot" /> Partenaires actifs à Dakar</div>
              <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: 36, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-.025em", margin: "12px 0 0" }}>
                Publiez votre parking sur{" "}
                <span style={{ color: "var(--b)" }}>Senova</span><span style={{ color: "var(--o)" }}>Park</span>
              </h1>
              <p style={{ fontSize: 15, color: "var(--t2)", lineHeight: 1.75, marginTop: 12 }}>
                Rejoignez des centaines de propriétaires et transformez votre espace en revenus passifs.
              </p>
            </div>
            <div className="feats">
              {FEATS.map((f, i) => (
                <div key={i} className="feat">
                  <div className="ficon" style={{ background: f.bg }}>{f.icon}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>{f.title}</div>
                    <div style={{ fontSize: 13, color: "var(--t2)", lineHeight: 1.5 }}>{f.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── CARD ── */}
          <aside className="card">
            {/* Progress */}
            <div className="prog">
              <div className="step" style={{ background: "var(--b)" }} />
              <div className="step" style={{ background: step === 2 ? "var(--o)" : "var(--bd)" }} />
              <div className="step" style={{ background: "var(--bd)" }} />
            </div>

            {step === 1 ? (
              <>
                <div style={{ marginBottom: "1.5rem" }}>
                  <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 21, fontWeight: 800, margin: "0 0 4px" }}>Créer mon annonce</h2>
                  <p style={{ fontSize: 14, color: "var(--t2)", margin: 0 }}>Quelques informations pour démarrer.</p>
                </div>
                {error && <div className="err"><AlertCircle size={15} />{error}</div>}
                <form onSubmit={e => { e.preventDefault(); setError(null); setStep(2); }}>
                  {!token && (
                    <>
                      <div className="sl">Profil</div>
                      <div className="fg">
                        <div className="f"><label>Nom complet</label><input name="name" required placeholder="Matar Faye" value={form.name} onChange={set} /></div>
                        <div className="g2">
                          <div className="f"><label>Email</label><input name="email" type="email" required placeholder="contact@email.com" value={form.email} onChange={set} /></div>
                          <div className="f"><label>Téléphone</label><input name="telephone" type="tel" required placeholder="77 000 00 00" value={form.telephone} onChange={set} /></div>
                        </div>
                        <div className="g2">
                          <div className="f"><label>Mot de passe</label>
                            <div className="pr">
                              <input name="password" type={showPwd ? "text" : "password"} required placeholder="••••••••" value={form.password} onChange={set} />
                              <button type="button" className="pt" onClick={() => setShowPwd(v => !v)}>{showPwd ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                            </div>
                          </div>
                          <div className="f"><label>Confirmation</label><input name="password_confirmation" type="password" required placeholder="••••••••" value={form.password_confirmation} onChange={set} /></div>
                        </div>
                      </div>
                    </>
                  )}
                  <div className="sl">Votre parking</div>
                  <div className="fg">
                    <div className="f"><label>Nom du parking</label><input name="nomParking" required placeholder="Parking Teranga" value={form.nomParking} onChange={set} /></div>
                    <div className="g2">
                      <div className="f"><label>Quartier / Ville</label><input name="quartier" required placeholder="Dakar Plateau" value={form.quartier} onChange={set} /></div>
                      <div className="f"><label>Nombre de places</label><input name="capacite" type="number" required min="1" placeholder="10" value={form.capacite} onChange={set} /></div>
                      <div className="f"><label>longitude</label><input name="latitude" type="number"required placeholder="14.64" value={form.latitude} onChange={set} /></div>
                      <div className="f"><label>latitude</label><input name="longitude" type="number" required  placeholder="-17.64" value={form.longitude} onChange={set} /></div>
                    
                    </div>
                    <div className="f"><label>Description</label><textarea name="description" placeholder="Sécurité 24h, vidéosurveillance..." value={form.description} onChange={set} /></div>
                  </div>
                  <button type="submit" className="btn btn-o">Continuer <ArrowRight size={17} /></button>
                  <p className="terms">En continuant, vous acceptez les <a href="/conditions-partenaires">Conditions Partenaires</a>.</p>
                </form>
              </>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <button type="button" className="bk" onClick={() => setStep(1)}><ChevronLeft size={15} /> Retour</button>
                <div>
                  <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: 21, fontWeight: 800, margin: "0 0 6px" }}>Vérification d'identité</h2>
                  <p style={{ fontSize: 14, color: "var(--t2)", margin: 0, lineHeight: 1.65 }}>
                    Importez ou photographiez les deux faces de votre CIN. Vos données sont chiffrées.
                  </p>
                </div>
                {error && <div className="err"><AlertCircle size={15} />{error}</div>}
                <div className="cin-grid">
                  <CINZone label="Recto" file={cinRecto} onChange={setCinRecto} onRemove={() => setCinRecto(null)} />
                  <CINZone label="Verso" file={cinVerso} onChange={setCinVerso} onRemove={() => setCinVerso(null)} />
                </div>
                <div className="tip">
                  <ShieldCheck size={15} color="var(--b)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <p style={{ fontSize: 12, color: "var(--t2)", margin: 0, lineHeight: 1.65 }}>
                    Vos documents sont utilisés uniquement pour la vérification de votre compte et ne seront jamais partagés.
                  </p>
                </div>
                <button type="submit" disabled={loading || !cinRecto || !cinVerso} className="btn">
                  {loading ? <Loader2 size={17} className="animate-spin" /> : <><CheckCircle2 size={17} /> Soumettre ma demande</>}
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

export default BecomePartner;