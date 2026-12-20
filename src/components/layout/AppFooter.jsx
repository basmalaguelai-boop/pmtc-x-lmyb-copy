import { useState, useEffect } from "react";
import { Instagram } from "lucide-react";
import { base44 } from "@/api/base44Client";
import LegalModal from "@/components/layout/LegalModal";
import { LEGAL_SECTIONS } from "@/lib/legalContent";

// TikTok n'existe pas dans lucide-react — SVG inline propre.
function TikTokIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.2 0 .4.02.6.06V9.4a6.33 6.33 0 0 0-.72-.04A6.34 6.34 0 1 0 14.4 21.6a6.34 6.34 0 0 0 6.34-6.34V8.66a8.16 8.16 0 0 0 4.77 1.53V6.73a4.85 4.85 0 0 1-.92-.04z" />
    </svg>
  );
}

const SOCIAL_ICONS = [
  { key: "instagram_url", icon: Instagram, label: "Instagram" },
  { key: "tiktok_url", icon: TikTokIcon, label: "TikTok" },
];

export default function AppFooter() {
  const [active, setActive] = useState(null);
  const [social, setSocial] = useState({
    instagram_url: "https://www.instagram.com/prete_moi_ton_cerveau?utm_source=ig_web_button_share_sheet&igsi=ZDNlZDc0MzIxNw==",
    tiktok_url: "https://www.tiktok.com/@prete_moi_ton_cer?is_from_webapp=1&sender_device=pc",
  });

  async function loadSocial() {
    try {
      const recs = await base44.entities.AppConfig.list("-updated_date", 1);
      const rec = recs?.[0] || {};
      setSocial({
        instagram_url: rec.instagram_url || social.instagram_url,
        tiktok_url: rec.tiktok_url || social.tiktok_url,
      });
    } catch {
      /* config non disponible — on garde les liens par défaut */
    }
  }

  useEffect(() => {
    loadSocial();
    function onSocialUpdated() { loadSocial(); }
    window.addEventListener("appconfig-updated", onSocialUpdated);
    return () => window.removeEventListener("appconfig-updated", onSocialUpdated);
  }, []);

  const visibleSocials = SOCIAL_ICONS.filter((s) => social[s.key]);

  return (
    <>
      <footer className="mt-auto border-t border-border bg-card/60 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Réseaux sociaux — déplacés à gauche pour éviter le chevauchement avec le bouton de personnalisation */}
          {visibleSocials.length > 0 && (
            <div className="flex items-center gap-3 order-1 sm:order-1">
              {visibleSocials.map(({ icon: Icon, key, label }) => (
                <a
                  key={key}
                  href={social[key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground transition-all duration-200 hover:scale-110 shadow-sm"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          )}

          {/* Liens légaux */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-500 font-body order-2 sm:order-2">
            <span className="font-semibold text-slate-600">PMTC</span>
            <span className="hidden sm:inline text-slate-300">·</span>
            {Object.entries(LEGAL_SECTIONS).map(([key, sec]) => {
              const Icon = sec.icon;
              return (
                <button
                  key={key}
                  onClick={() => setActive(key)}
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors"
                >
                  <Icon className="w-3.5 h-3.5" />
                  {sec.title}
                </button>
              );
            })}
          </div>

          {/* Espace à droite pour éviter le chevauchement avec le bouton de personnalisation */}
          <div className="order-3 sm:order-3 sm:flex-1 sm:max-w-[120px]" />
        </div>
        <div className="pb-2 text-center text-[10px] text-slate-400 font-body">
          © {new Date().getFullYear()} PMTC — Lycée Français International Georges Pompidou de Dubaï
        </div>
      </footer>

      <LegalModal section={active} onClose={() => setActive(null)} />
    </>
  );
}