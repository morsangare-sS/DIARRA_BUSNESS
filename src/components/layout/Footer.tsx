import React from 'react';
import { useApp } from '../../context/AppContext';
import { COMPANY_CONTACTS } from '../../data/mockData';
import { Phone, MapPin, Shield, Zap, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { WhatsAppLogoIcon } from '../common/BrandChannelIcons';

export const Footer: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800">
      <div className="h-1 w-full diarra-brand-bar" aria-hidden="true" />
      {/* Regional Commitment & Value Proposition Strip */}
      <div className="border-b border-slate-800/70 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-slate-300">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white text-xs uppercase tracking-wider">Matériel Certifié & Garanti</p>
                <p className="text-xs text-slate-400 mt-1">Normes IEC, CE, TÜV. Garanties directes usine de 2 à 25 ans.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white text-xs uppercase tracking-wider">Bureau d'Études Dédié</p>
                <p className="text-xs text-slate-400 mt-1">Dimensionnement solaire & hydraulique certifié avant chaque projet.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white text-xs uppercase tracking-wider">Commande Directe Admin</p>
                <p className="text-xs text-slate-400 mt-1">Contact direct sans paiement en ligne via WhatsApp, Email ou Messagerie.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white text-xs uppercase tracking-wider">Présence Nationale Active</p>
                <p className="text-xs text-slate-400 mt-1">Siège à Dakar & équipes de pose / SAV dans les 14 régions du Sénégal.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links - Structure (18 rubriques) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1: Identity & Regional Hubs */}
          <div className="lg:col-span-2 space-y-4">
            <div className="inline-flex bg-white px-2.5 py-1.5 rounded-lg">
              <img
                src="/assets/aistudio/logo_c0088f0e.png"
                alt="DIARRA ENERGIE & BUSINESS"
                className="h-12 sm:h-14 w-auto object-contain"
              />
            </div>
            <p className="text-xs leading-relaxed text-slate-400 max-w-sm">
              Maître d'œuvre et fournisseur d'équipements solaires, éclairage public photovoltaïque et électrique, systèmes de pompage pour forages et kits d'autonomie énergétique en Afrique de l'Ouest.
            </p>

            <div className="space-y-2 pt-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>+86 138 1314 2896</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <a
                  href="https://mail.google.com/mail/u/0/?view=cm&to=abdou@diarraenergiebtp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-amber-400 transition-colors"
                >
                  abdou@diarraenergiebtp.com
                </a>
              </div>
            </div>

            {/* Direct Admin Contact Channels */}
            <div className="pt-3">
              <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold mb-2.5 flex items-center gap-1.5">
                <span>Contact Direct Administration</span>
                <span className="text-[9px] bg-emerald-950 text-emerald-400 px-1.5 py-0.2 rounded border border-emerald-800/80">Réponse Rapide</span>
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="https://wa.me/8613813142896"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/50 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  <WhatsAppLogoIcon className="w-4 h-4" />
                  <span className="text-xs font-bold text-emerald-300 tracking-tight">WhatsApp Direct</span>
                </a>
                <a
                  href="https://mail.google.com/mail/u/0/?view=cm&to=abdou@diarraenergiebtp.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/40 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  <span className="text-xs font-bold text-sky-300 tracking-tight">Email Direct</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-xs font-bold text-amber-300 tracking-tight">En ligne</span>
                </button>
              </div>
            </div>
          </div>

          {/* Col 2: Solutions Énergétiques (Rubriques 3, 4, 5, 6, 7) */}
          <div className="space-y-3">
            <p className="text-white font-semibold text-xs uppercase tracking-wider">Nos Solutions</p>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setActiveTab('eclairage-solaire')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  3. Éclairage public solaire
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('eclairage-electrique')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  4. Éclairage public électrique & LED
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('pompage-solaire')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  5. Pompes solaires & Forages
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('kits-solaires')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  6. Kits solaires & Autonomie
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('composants-solaires')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  7. Panneaux, batteries & onduleurs
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Métiers & Projets (Rubriques 8, 9, 10, 11, 12) */}
          <div className="space-y-3">
            <p className="text-white font-semibold text-xs uppercase tracking-wider">Expertise & E-Commerce</p>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setActiveTab('services')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  8. Nos services d'ingénierie
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('realisations')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  9. Nos réalisations & références
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('boutique')}
                  className="hover:text-amber-400 transition-colors text-left text-amber-400 font-medium"
                >
                  10. Boutique en ligne
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('devis')}
                  className="hover:text-amber-400 transition-colors text-left text-amber-400 font-medium"
                >
                  11. Demande de devis technique
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('actualites')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  12. Actualités et conseils
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Cadre Légal */}
          <div className="space-y-3">
            <p className="text-white font-semibold text-xs uppercase tracking-wider">Contact &amp; Légal</p>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => setActiveTab('contact')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  13. Contact & Nos Agences
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('compte')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  14. Mes Favoris &amp; Produits Aimés
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('devis')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  15. Demande directe &amp; devis
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('cgv')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  16. Conditions Générales de Vente
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('confidentialite')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  17. Politique de confidentialité
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('livraison')}
                  className="hover:text-amber-400 transition-colors text-left"
                >
                  18. Politique de livraison et retour
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © 2026 DIARRA ENERGIE & BUSINESS. Tous droits réservés. Registre OHADA.
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'a-propos' && (
              <>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="text-slate-500 hover:text-amber-400 font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                  title="Accès Direction & Administration DIARRA ENERGIE"
                >
                  <Lock className="w-3 h-3 text-slate-500 hover:text-amber-400" />
                  <span>Administration</span>
                </button>
                <span aria-hidden="true" className="text-slate-700">·</span>
              </>
            )}
            <span>Dakar, Sénégal</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
