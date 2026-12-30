import React from 'react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../common/ProductCard';
import { PartnershipsGallery } from '../common/PartnershipsGallery';
import {
  Sun,
  Lightbulb,
  Droplet,
  BatteryCharging,
  Cpu,
  ShieldCheck,
  Wrench,
  ArrowRight,
  FileText,
  ShoppingCart,
  Award,
  Layers,
  MapPin,
  CheckCircle2,
  MessageCircle
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const {
    setActiveTab,
    products,
    projects,
    selectedCountry,
    openSunLuminModal,
    openDiscussionModal,
    isAdminAuthenticated
  } = useApp();

  const featuredProducts = products.filter((p) => p.estPhare).slice(0, 4);

  const categories = [
    {
      id: 'eclairage-solaire',
      titre: 'Éclairage Public Solaire',
      description: 'Lampadaires solaires tout-en-un et split pour voiries, autoroutes et collectivités.',
      icon: Sun,
      count: products.filter((p) => p.categorie === 'eclairage-solaire').length
    },
    {
      id: 'eclairage-electrique',
      titre: 'Éclairage Public Électrique & LED',
      description: 'Luminaires de voirie LED réseau, projecteurs industriels et mâts galvanisés.',
      icon: Lightbulb,
      count: products.filter((p) => p.categorie === 'eclairage-electrique').length
    },
    {
      id: 'pompage-solaire',
      titre: 'Pompes Solaires & Forages',
      description: 'Systèmes immergés et de surface pour forages, adduction d’eau (AEP) et irrigation.',
      icon: Droplet,
      count: products.filter((p) => p.categorie === 'pompage-solaire').length
    },
    {
      id: 'kits-solaires',
      titre: 'Kits Solaires & Stockage',
      description: 'Centrales hybrides avec batteries LiFePO4 pour villas, PME et sites isolés.',
      icon: BatteryCharging,
      count: products.filter((p) => p.categorie === 'kits-solaires').length
    },
    {
      id: 'composants-solaires',
      titre: 'Panneaux, Batteries, Onduleurs & Accessoires',
      description: 'Modules photovoltaïques monocristallins, batteries LiFePO4, onduleurs hybrides MPPT et protections.',
      icon: Cpu,
      count: products.filter((p) => {
        const componentSubs = [
          'Les panneaux photovoltaïques',
          'Les batteries',
          'Les onduleurs',
          'Les régulateurs de charge',
          'Les câbles, protections et accessoires',
          'Schémas & Architecture Système'
        ];
        return (
          p.categorie === 'composants-solaires' ||
          (p.categorie === 'kits-solaires' && componentSubs.includes(p.sousCategorie)) ||
          p.id.startsWith('deb-schema-')
        );
      }).length
    }
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* 1. Hero Section: Cinematic Industrial Solar Infrastructure */}
      <section className="relative bg-slate-950 text-white overflow-hidden border-b border-slate-800">
        <div className="absolute inset-0 z-0 opacity-45">
          <img
            src="./images/hero_diarra_solar_1791734623148.jpg"
            alt="Centrale solaire et éclairage public DIARRA ENERGIE"
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src.includes('images/hero_diarra_solar')) {
                target.src = '/src/assets/images/hero_diarra_solar_1791734623148.jpg';
              }
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#041538] via-[#052B72]/88 to-[#052B72]/25" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <span className="uppercase tracking-widest">Maître d’Œuvre & Fournisseur Énergétique</span>
              <span aria-hidden="true">·</span>
              <span>Afrique de l'Ouest</span>
            </div>

            <h1 className="font-heading font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-tight text-white text-balance">
              L’Énergie Solaire & l’Éclairage Public de Haute Fiabilité.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              DIARRA ENERGIE & BUSINESS accompagne les collectivités territoriales, entreprises du BTP, agriculteurs et particuliers au <strong className="text-white">Sénégal</strong>, au <strong className="text-white">Bénin</strong>, au <strong className="text-white">Togo</strong> et dans toute la sous-région ouest-africaine.
            </p>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-4">
              <button
                onClick={() => setActiveTab('boutique')}
                className="px-6 py-3.5 bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-slate-950 font-bold text-sm rounded-xl flex items-center gap-2 transition-all shadow-lg hover:shadow-amber-500/20 active:scale-95"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Découvrir nos produits</span>
              </button>

              {!isAdminAuthenticated && (
                <button
                  onClick={() => openDiscussionModal()}
                  className="px-6 py-3.5 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 text-amber-950 font-bold text-sm rounded-xl border border-amber-400/80 flex items-center gap-2 transition-all shadow-md active:scale-95"
                  title="Contacter par WhatsApp, Email ou En ligne"
                >
                  <MessageCircle className="w-4 h-4 text-amber-600" />
                  <span>Contacter</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab('devis')}
                className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold text-sm rounded-xl border border-white/20 backdrop-blur-sm flex items-center gap-2 transition-all active:scale-95"
              >
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Demander un devis personnalisé</span>
              </button>
            </div>

            {/* Quick Trust Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/15 text-xs text-slate-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Stocks immédiats Dakar &amp; Sénégal</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Garanties 2 à 25 ans certifiées usine</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Contact Direct Admin : WhatsApp, Email &amp; En ligne</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Présentation de l'Entreprise */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Qui sommes-nous ?
            </div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900 leading-tight">
              Un partenaire technique de référence pour vos infrastructures solaires et électriques.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Fondée pour répondre aux défis spécifiques de l'accès à l'eau et de l'électrification durable en Afrique de l'Ouest, <strong>DIARRA ENERGIE & BUSINESS</strong> intervient de l'étude de dimensionnement préalable jusqu'à la mise en service et la maintenance préventive.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Que ce soit pour l'éclairage de grands axes autoroutiers, l'adduction d'eau potable villageoise par forage solaire, ou l'autonomie énergétique complète d'un complexe industriel, nous fournissons des équipements rigoureusement sélectionnés pour résister aux contraintes de chaleur extrême, de poussière latéritique et d'humidité côtière.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="font-mono text-2xl font-black text-slate-900">+450 kWc</p>
                <p className="text-xs text-slate-500 mt-1">Puissance photovoltaïque déployée</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <p className="font-mono text-2xl font-black text-slate-900">+1 800</p>
                <p className="text-xs text-slate-500 mt-1">Lampadaires solaires en service</p>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setActiveTab('a-propos')}
                className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1.5"
              >
                <span>Découvrir l'histoire et les engagements de l'entreprise</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <div className="rounded-xl overflow-hidden shadow-sm aspect-square bg-slate-100">
                <img
                  src="./images/product_lampadaire_solaire_1791734634193.jpg"
                  alt="Éclairage public solaire All-In-One"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('src/assets/images')) {
                      target.src = '/src/assets/images/product_lampadaire_solaire_1791734634193.jpg';
                    }
                  }}
                />
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs">
                <h4 className="font-bold text-amber-950 mb-1">Qualité Sahélienne Éprouvée</h4>
                <p className="text-amber-900">Composants tropicalisés résistant aux températures supérieures à 45°C.</p>
              </div>
            </div>

            <div className="space-y-4 pt-8">
              <div className="p-4 bg-slate-900 text-white rounded-xl text-xs space-y-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h4 className="font-bold text-white">Bureau d'Ingénierie</h4>
                <p className="text-slate-300">Notes de calcul hydrauliques et photométriques remises sous 48h.</p>
              </div>
              <div className="rounded-xl overflow-hidden shadow-sm aspect-square bg-slate-100">
                <img
                  src="./images/product_pompe_solaire_1791734645113.jpg"
                  alt="Pompe solaire submersible"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('src/assets/images')) {
                      target.src = '/src/assets/images/product_pompe_solaire_1791734645113.jpg';
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Principales Catégories de Produits */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-1">
                Domaines d'Intervention
              </div>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900">
                Nos 5 Pôles d'Équipements Solaires & Électriques
              </h2>
            </div>
            <button
              onClick={() => setActiveTab('boutique')}
              className="text-xs font-semibold text-slate-900 hover:text-amber-600 flex items-center gap-1.5"
            >
              <span>Accéder au catalogue global</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              const tileStyles = [
                'bg-amber-50 group-hover:bg-amber-100 text-amber-700',
                'bg-sky-50 group-hover:bg-sky-100 text-sky-700',
                'bg-emerald-50 group-hover:bg-emerald-100 text-emerald-700'
              ][idx % 3];
              return (
                <div
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id as any)}
                  className="group bg-white p-6 rounded-xl border border-slate-200 hover:border-slate-900/35 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${tileStyles}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-slate-900 text-base group-hover:text-sky-600 transition-colors">
                        {cat.titre}
                      </h3>
                      <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono">{cat.count} références</span>
                    <span className="font-semibold text-amber-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Consulter les fiches <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}

            {/* SunLumin Official Technical Catalog Card (PDF & Solutions) */}
            <div
              onClick={openSunLuminModal}
              className="bg-gradient-to-br from-[#041538] via-[#052B72] to-[#094F95] text-white p-6 rounded-xl border border-amber-400/40 hover:border-amber-400 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all pointer-events-none" />

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/30 group-hover:scale-105 transition-transform">
                    <Sun className="w-6 h-6 text-amber-400" />
                  </div>
                  <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-amber-400 text-slate-950 uppercase tracking-wider">
                    Catalogue 22 Pages
                  </span>
                </div>

                <div>
                  <h3 className="font-heading font-extrabold text-white text-base group-hover:text-amber-300 transition-colors">
                    Solutions Solaires SunLumin (Officiel 2026)
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    Dossier technique complet : Lampadaires SLM-TYN-01 à 04, IoT Smart Lighting 4G/Zigbee, Batteries LiFePO4, Mâts 3m-12m et Références.
                  </p>
                </div>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-700/60 flex items-center justify-between text-xs text-amber-400 font-semibold relative z-10">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Consulter le Dossier Technique</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Sélection de Produits Disponibles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-1">
              Prêt pour Déploiement Immédiat
            </div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900">
              Sélection d'Équipements Phares
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Disponibles en entrepôt à Dakar, Cotonou et Lomé avec fiches techniques téléchargeables.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('boutique')}
            className="text-xs font-semibold text-slate-900 hover:text-amber-600 flex items-center gap-1.5"
          >
            <span>Voir toute la boutique</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. Services d'Installation et Maintenance */}
      <section className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-12">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Accompagnement Clé en Main
            </div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white">
              Nos Prestations d'Installation, Pose et Maintenance
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Au-delà de la vente d'équipements, nous mobilisons nos équipes de techniciens électriciens et hydraulicien sur le terrain.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-4">
              <div className="w-10 h-10 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
                01
              </div>
              <h3 className="font-heading font-bold text-white text-base">
                Études & Dimensionnement
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Calcul précis des débits de forages, études photométriques DIALux pour voiries, et bilan de puissance complet avant tout engagement budgétaire.
              </p>
            </div>

            <div className="p-6 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-4">
              <div className="w-10 h-10 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
                02
              </div>
              <h3 className="font-heading font-bold text-white text-base">
                Pose & Raccordement Certifié
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Massifs de fondation pour candélabres, installation de colonnes d'exhaure inox pour forages, montage de structures solaires et armoires de commande.
              </p>
            </div>

            <div className="p-6 bg-slate-800/80 rounded-xl border border-slate-700/80 space-y-4">
              <div className="w-10 h-10 rounded-lg bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
                03
              </div>
              <h3 className="font-heading font-bold text-white text-base">
                Contrats de Maintenance & SAV
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Visites préventives programmées, nettoyage des panneaux, contrôle de l'état de santé (SOH) des batteries LiFePO4 et astreinte technique d'urgence.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-400">
              Besoin d'une équipe technique pour un marché public ou privé ?
            </span>
            <button
              onClick={() => setActiveTab('services')}
              className="px-5 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-lg transition-colors"
            >
              Voir les détails de nos services
            </button>
          </div>
        </div>
      </section>

      {/* 6. Nos Réalisations et Projets Récents */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-1">
              Preuves & Références
            </div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900">
              Nos Réalisations Internationales & Régionales
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Des déploiements concrets à Dubaï, au Mali, en Malaisie, au Bangladesh, au Nigeria, au Koweït et en Afrique de l'Ouest.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('realisations')}
            className="text-xs font-semibold text-slate-900 hover:text-amber-600 flex items-center gap-1.5"
          >
            <span>Toutes les réalisations</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {projects.slice(0, 3).map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:border-slate-300 hover:shadow-md transition-all"
            >
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={proj.image}
                  alt={proj.titre}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.src.includes('fallbacked')) {
                      const filename = proj.image.split('/').pop();
                      if (filename) {
                        target.src = `./images/${filename}?fallbacked=1`;
                      }
                    }
                  }}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" />
                    <span>{proj.ville} ({proj.pays})</span>
                    <span aria-hidden="true">·</span>
                    <span>{proj.annee}</span>
                  </div>
                  <h3 className="font-heading font-bold text-slate-900 text-sm leading-snug">
                    {proj.titre}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3">
                    {proj.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Capacité :</span>
                    <span className="font-semibold text-slate-900 font-mono">{proj.capaciteInstallee}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>



      {/* 6b. Partenariats Directs & Rencontres en Chine */}
      <PartnershipsGallery />

      {/* 7. Call To Action Final */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#041538] via-[#052B72] to-[#094F95] rounded-2xl p-8 sm:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-8 shadow-xl">
          <div className="absolute top-0 inset-x-0 h-1 diarra-brand-bar" aria-hidden="true" />
          <div className="max-w-xl space-y-3">
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
              Un projet d'éclairage public, de forage solaire ou d'autonomie ?
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Transmettez-nous vos besoins ou votre cahier des charges. Nos ingénieurs vous établissent une proposition technique chiffrée sous 48 heures ouvrées.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              onClick={() => setActiveTab('devis')}
              className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-md"
            >
              Soumettre une demande de devis
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-900 font-bold text-sm rounded-xl transition-all shadow-sm"
            >
              Contacter nos agences
            </button>
          </div>
        </div>
      </section>

      {/* 8. Nos Partenaires & Références */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 block">
            Confiance &amp; Réseau
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900">
            Nos Partenaires &amp; Références
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Organisations et partenaires d'ingénierie associés aux projets fournis par notre équipe.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4 items-stretch">
          {[
            { name: 'UNOPS', src: './images/partners/partner-unops.png' },
            { name: 'The World Bank', src: './images/partners/partner-world-bank.png' },
            { name: 'Aramco', src: './images/partners/partner-aramco.png' },
            { name: 'ABB', src: './images/partners/partner-abb.png' },
            { name: 'Solera Elsewedy', src: './images/partners/partner-solera-elsewedy.png' },
            { name: 'Vinci Elsewedy Electric', src: './images/partners/partner-vinci-elsewedy.png' },
            { name: 'SCL — Société de Cultures Légumières', src: './images/partners/partner-scl.png' }
          ].map((partner) => (
            <div
              key={partner.name}
              title={partner.name}
              className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-center shadow-2xs hover:border-slate-900/40 hover:shadow-md transition-all"
            >
              <img
                src={partner.src}
                alt={partner.name}
                loading="lazy"
                className="w-full h-14 sm:h-16 object-contain"
              />
            </div>
          ))}
        </div>
      </section>

      {/* 9. Nos Certifications & Normes Qualité */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-10">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 block">
            Qualité &amp; Conformité Internationale
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900">
            Nos Certifications &amp; Normes
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Nos équipements et procédés répondent aux standards internationaux de sécurité, de performance et de fiabilité.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-4xl mx-auto items-stretch">
          {[
            { name: 'ISO', label: 'Norme ISO', src: './images/certifications/cert-iso.png' },
            { name: 'CE', label: 'Conformité Européenne (CE)', src: './images/certifications/cert-ce.png' },
            { name: 'NF', label: 'Norme Française (NF)', src: './images/certifications/cert-nf.png' },
            { name: 'SGS', label: 'Contrôle & Inspection SGS', src: './images/certifications/cert-sgs.png' }
          ].map((cert) => (
            <div
              key={cert.name}
              title={cert.label}
              className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 shadow-2xs hover:border-emerald-500/50 hover:shadow-md transition-all"
            >
              <img
                src={cert.src}
                alt={cert.label}
                loading="lazy"
                className="w-full h-16 sm:h-20 object-contain"
              />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                {cert.name}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
