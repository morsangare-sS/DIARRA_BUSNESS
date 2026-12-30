import React, { useState } from 'react';
import { Handshake, Users, MapPin, X, ZoomIn } from 'lucide-react';

interface GalleryPhoto {
  src: string;
  title: string;
  caption: string;
  location: string;
  imageClass: string;
}

const DIRECTION_PHOTOS: GalleryPhoto[] = [
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_20.27.46_e1b6d1ba.jpeg',
    title: '',
    caption:
      'Échange direct lors du salon professionnel de l’énergie solaire et de l’éclairage public en Chine pour sélectionner des équipements fiables et certifiés.',
    location: 'Salon International · Chine',
    imageClass: 'w-full h-full object-contain bg-slate-50'
  },
  {
    src: '/assets/aistudio/WhatsApp_Image_2026-12-30_at_20.27.46__1__186e58be.jpeg',
    title: '',
    caption:
      'Rencontre officielle et poignée de main consolidant notre partenariat stratégique sur les solutions d’éclairage solaire.',
    location: 'Direction Générale · Chine',
    imageClass: 'w-full h-full object-cover object-[50%_38%]'
  }
];

const CHINA_MEETING_PHOTOS: GalleryPhoto[] = [
  {
    src: '/assets/aistudio/image_2d9c5ecb.png',
    title: 'Réunion de travail avec l’équipe en Chine',
    caption:
      'Alignement technique et commercial autour des gammes de lampadaires solaires, du contrôle qualité et des délais de livraison.',
    location: 'Salle de réunion · Chine',
    imageClass: 'w-full h-full object-cover object-center'
  },
  {
    src: '/assets/aistudio/image_6846e62f.png',
    title: 'Session technique & suivi projets',
    caption:
      'Étude des spécifications techniques, dimensionnement et préparation des offres pour les marchés publics et privés.',
    location: 'Bureau d’ingénierie · Chine',
    imageClass: 'w-full h-full object-cover object-center'
  },
  {
    src: '/assets/aistudio/image_4491e18b.png',
    title: 'Coordination partenariale & logistique',
    caption:
      'Validation des standards de fabrication, conditionnement et suivi d’expédition vers le Sénégal et l’Afrique de l’Ouest.',
    location: 'Usine partenaire · Chine',
    imageClass: 'w-full h-full object-cover object-center'
  }
];

export const PartnershipsGallery: React.FC = () => {
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Section Header */}
      <div className="space-y-2 max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 block">
          Partenariats Directs Usine &amp; Direction
        </span>
        <h2 className="font-heading font-bold text-2xl sm:text-3xl text-slate-900">
          Nos Rencontres &amp; Coopération Industrielle en Chine
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          DIARRA ENERGIE &amp; BUSINESS collabore directement avec les dirigeants et équipes d’ingénierie de ses usines partenaires en Chine afin de garantir la qualité, la traçabilité et les meilleurs prix d’usine.
        </p>
      </div>

      {/* BLOC 1 : Les deux premières photos (Direction) */}
      <div className="space-y-5">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/70">
            <Handshake className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base sm:text-lg text-slate-900">
              Rencontres de Direction &amp; Partenariats
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Échanges directs avec nos partenaires industriels en Chine.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DIRECTION_PHOTOS.map((photo) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setSelectedPhoto(photo)}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:border-amber-300 hover:shadow-lg transition-all text-left flex flex-col"
            >
              <div className="relative h-[360px] sm:h-[420px] w-full overflow-hidden bg-slate-100">
                <img
                  src={photo.src}
                  alt={photo.location}
                  loading="lazy"
                  className={`${photo.imageClass} group-hover:scale-[1.02] transition-transform duration-300`}
                />
                <div className="absolute bottom-3 right-3 bg-slate-950/70 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </div>
              </div>
              <div className="p-5 space-y-1.5 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{photo.location}</span>
                </div>
                {photo.title && (
                  <h4 className="font-heading font-bold text-base text-slate-900">
                    {photo.title}
                  </h4>
                )}
                <p className="text-xs text-slate-600 leading-relaxed">
                  {photo.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* BLOC 2 : Séparé — Réunions d'équipe avec les partenaires chinois */}
      <div className="space-y-5 pt-4">
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base sm:text-lg text-slate-900">
              Réunions d’Équipe &amp; Sessions de Travail en Chine
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Séances de coordination technique, commerciale et qualité avec les équipes chinoises partenaires.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CHINA_MEETING_PHOTOS.map((photo) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setSelectedPhoto(photo)}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:border-amber-300 hover:shadow-lg transition-all text-left flex flex-col"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={photo.src}
                  alt={photo.title}
                  loading="lazy"
                  className={`${photo.imageClass} group-hover:scale-[1.03] transition-transform duration-300`}
                />
                <div className="absolute bottom-3 right-3 bg-slate-950/70 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </div>
              </div>
              <div className="p-4 space-y-1.5 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{photo.location}</span>
                </div>
                <h4 className="font-heading font-bold text-sm text-slate-900">
                  {photo.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {photo.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal for Full Image View */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Fermer l'image"
              className="absolute top-3 right-3 z-10 bg-slate-950/80 hover:bg-slate-950 text-white p-2 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-slate-950 flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={selectedPhoto.src}
                alt={selectedPhoto.title || selectedPhoto.location}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="p-5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <MapPin className="w-3.5 h-3.5" />
                <span>{selectedPhoto.location}</span>
              </div>
              {selectedPhoto.title && (
                <h4 className="font-heading font-bold text-base text-slate-900">
                  {selectedPhoto.title}
                </h4>
              )}
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedPhoto.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
