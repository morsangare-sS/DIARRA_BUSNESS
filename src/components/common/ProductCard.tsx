import React, { useState, useEffect } from 'react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { Eye, Scale, MessageCircle, Edit, Heart } from 'lucide-react';
import { EmailLogoIcon, WhatsAppLogoIcon } from './BrandChannelIcons';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    setSpecModalProduct,
    comparisonList,
    toggleCompare,
    openDiscussionModal,
    isAdminAuthenticated,
    openAdminProductEditor,
    isFavorite,
    toggleFavorite
  } = useApp();

  const [imgError, setImgError] = useState(false);
  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  // Consolidated unique list of all interfaces / images for this product
  const allImages = React.useMemo(() => {
    const list = [product.imagePrincipale, ...(product.galerie || [])].filter(Boolean);
    return Array.from(new Set(list));
  }, [product.imagePrincipale, product.galerie]);

  useEffect(() => {
    setImgError(false);
    setCurrentImgIndex(0);
  }, [product.imagePrincipale, product.galerie]);

  const activeImage = allImages[currentImgIndex] || product.imagePrincipale;
  const isCompared = comparisonList.some((p) => p.id === product.id);
  const liked = isFavorite(product.id);

  return (
    <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:border-slate-900/35 hover:shadow-md transition-all duration-200">
      {/* Product Image Area */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        {!imgError ? (
          <img
            src={activeImage}
            alt={`${product.nom} - Interface ${currentImgIndex + 1}`}
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (activeImage && !target.src.includes('fallbacked')) {
                const filename = activeImage.split('/').pop();
                if (filename) {
                  target.src = `./images/${filename}?fallbacked=1`;
                  return;
                }
              }
              setImgError(true);
            }}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300 cursor-pointer"
            onClick={() => setSpecModalProduct(product)}
          />
        ) : (
          <div
            onClick={() => setSpecModalProduct(product)}
            className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 cursor-pointer"
          >
            <span className="text-3xl mb-1">⚡</span>
            <span className="text-xs font-medium text-slate-700 text-center">{product.nom}</span>
          </div>
        )}

        {/* Multi-interface badge & navigation dots */}
        {allImages.length > 1 && (
          <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-xs px-2 py-1 rounded-full text-[10px] text-white shadow-xs">
            <span className="font-bold text-[9px] text-amber-300">📸 {allImages.length} vues</span>
            <div className="flex items-center gap-1">
              {allImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentImgIndex(idx);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    currentImgIndex === idx
                      ? 'bg-amber-400 w-3'
                      : 'bg-white/60 hover:bg-white w-1.5'
                  }`}
                  title={`Voir l'interface n°${idx + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Next / Prev buttons for multi-interface */}
        {allImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev > 0 ? prev - 1 : allImages.length - 1));
              }}
              className="absolute left-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
              title="Interface précédente"
              aria-label="Interface précédente"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCurrentImgIndex((prev) => (prev < allImages.length - 1 ? prev + 1 : 0));
              }}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs font-bold"
              title="Interface suivante"
              aria-label="Interface suivante"
            >
              ›
            </button>
          </>
        )}

        {/* Favorite / Like Heart Button (Top-left, always accessible) */}
        {!isAdminAuthenticated && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(product);
            }}
            className={`absolute top-2.5 left-2.5 z-10 px-2 py-1.5 rounded-full backdrop-blur-sm shadow-sm transition-all flex items-center gap-1 text-[11px] font-bold cursor-pointer ${
              liked
                ? 'bg-rose-500 text-white hover:bg-rose-600'
                : 'bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600'
            }`}
            title={liked ? 'Retirer de mes favoris' : "J'aime · Ajouter aux favoris"}
            aria-label={liked ? 'Retirer des favoris' : 'Aimer ce produit'}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-white text-white' : ''}`} />
            <span className="hidden xs:inline">{liked ? 'Aimé' : "J'aime"}</span>
          </button>
        )}

        {/* Quick View Spec Button overlay */}
        <button
          onClick={() => setSpecModalProduct(product)}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-white/90 backdrop-blur-sm text-slate-700 hover:text-slate-950 hover:bg-white shadow-sm transition-all opacity-0 group-hover:opacity-100"
          title="Consulter la fiche technique"
        >
          <Eye className="w-4 h-4" />
        </button>

        {/* Compare quick toggle */}
        <button
          onClick={() => toggleCompare(product)}
          className={`absolute bottom-2.5 right-2.5 px-2 py-1 rounded text-[11px] font-medium backdrop-blur-sm transition-all flex items-center gap-1 ${
            isCompared
              ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
              : 'bg-white/90 text-slate-700 hover:bg-white shadow-sm opacity-0 group-hover:opacity-100'
          }`}
          title="Comparer cet équipement"
        >
          <Scale className="w-3 h-3" />
          <span>{isCompared ? 'Comparé' : 'Comparer'}</span>
        </button>
      </div>

      {/* Product Details Area */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Clean Unboxed Metadata with Typographic Separator */}
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-600">
              {product.reference}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="truncate">{product.sousCategorie}</span>
          </div>

          {/* Product Title */}
          <h3
            onClick={() => setSpecModalProduct(product)}
            className="font-heading font-semibold text-slate-900 text-sm leading-snug line-clamp-2 hover:text-sky-600 cursor-pointer transition-colors"
          >
            {product.nom}
          </h3>

          {/* Key Specs snippet (unboxed text) */}
          <div className="mt-2 text-xs text-slate-600 space-y-0.5">
            {product.specs.specsKitsStockage?.puissancePanneaux && (
              <p className="truncate">
                <span className="text-slate-400">Panneaux :</span> {product.specs.specsKitsStockage.puissancePanneaux}
              </p>
            )}
            {product.specs.specsKitsStockage?.puissanceOnduleur && (
              <p className="truncate">
                <span className="text-slate-400">Onduleur :</span> {product.specs.specsKitsStockage.puissanceOnduleur}
              </p>
            )}
            {product.specs.specsKitsStockage?.capaciteBatterie && (
              <p className="truncate">
                <span className="text-slate-400">Batterie :</span> <strong className="text-emerald-700 font-mono">{product.specs.specsKitsStockage.capaciteBatterie}</strong>
              </p>
            )}
            {product.specs.puissance && !product.specs.specsKitsStockage?.puissanceOnduleur && (
              <p className="truncate">
                <span className="text-slate-400">Puissance :</span> {product.specs.puissance}
              </p>
            )}
            {product.specs.debitMax && (
              <p className="truncate">
                <span className="text-slate-400">Débit max :</span> {product.specs.debitMax}
              </p>
            )}
            {product.specs.fluxLumineux && (
              <p className="truncate">
                <span className="text-slate-400">Flux :</span> {product.specs.fluxLumineux}
              </p>
            )}
            {product.specs.batterieCapacite && !product.specs.specsKitsStockage?.capaciteBatterie && (
              <p className="truncate">
                <span className="text-slate-400">Batterie :</span> {product.specs.batterieCapacite}
              </p>
            )}
            {product.specs.tensionFonctionnement && (
              <p className="truncate">
                <span className="text-slate-400">Tension :</span> {product.specs.tensionFonctionnement}
              </p>
            )}
            <p className="truncate text-slate-500">
              <span className="text-slate-400">Garantie :</span> {product.specs.garantie}
            </p>
          </div>
        </div>

        {/* Availability & Direct Admin Inquiry Status (No client prices) */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-emerald-700 block">
              {product.stockDisponible > 0 ? `Disponible en stock (${product.stockDisponible})` : 'Disponible sur commande'}
            </span>
            <span className="text-[10px] text-slate-500 block">
              Demande & tarif direct via l&apos;Admin
            </span>
          </div>

          <span className="text-[10px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
            {product.reference}
          </span>
        </div>

        {/* Action Buttons: Direct Contact (hidden in Admin mode) + Fiche Technique */}
        <div className="mt-2.5 flex flex-col gap-1.5 w-full min-w-0">
          {!isAdminAuthenticated && (
            <button
              onClick={() => openDiscussionModal(product, 1)}
              className="w-full py-2 px-2.5 text-xs font-bold rounded-lg bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-slate-950 flex items-center justify-center gap-1.5 transition-all shadow-2xs active:scale-95 text-center"
              title="Contacter via WhatsApp, Email ou En ligne avec la fiche du produit"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Contacter</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSpecModalProduct(product)}
            className="w-full py-1.5 px-2.5 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center gap-1.5 transition-all text-center"
            title="Voir les caractéristiques techniques détaillées"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">Fiche technique complète</span>
          </button>

          {!isAdminAuthenticated && (
            <div className="flex items-center justify-center gap-3 pt-0.5 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <WhatsAppLogoIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <EmailLogoIcon className="w-3.5 h-3.5" />
                <span>Email</span>
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="w-3 h-3 text-amber-600" />
                <span>En ligne</span>
              </span>
            </div>
          )}

          {/* Bouton réservé à l'Admin connecté : Modification en 1 clic de ce produit */}
          {isAdminAuthenticated && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openAdminProductEditor(product);
              }}
              className="w-full py-1.5 px-2.5 text-xs font-bold rounded-lg bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white flex items-center justify-center gap-1.5 transition-all shadow-2xs active:scale-95 text-center mt-0.5 border border-emerald-800"
              title="Modifier immédiatement le nom, le prix, l'image et les options de cet équipement"
            >
              <Edit className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span className="truncate">Modifier ce produit (Admin)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
