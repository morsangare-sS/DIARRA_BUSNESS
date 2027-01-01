import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
  Package,
  Mail,
  Send,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon
} from 'lucide-react';
import { EmailLogoIcon, WhatsAppLogoIcon } from './BrandChannelIcons';
import { buildGmailComposeUrl } from '../../lib/gmail';

const PROFESSIONAL_RECIPIENTS = [
  { email: 'abdou@diarraenergiebtp.com', label: 'abdou@diarraenergiebtp.com — Sénégal (Direction)' },
  { email: 'alhasane@diarraenergiebtp.com', label: 'alhasane@diarraenergiebtp.com — Sénégal (Direction)' },
  { email: 'ibrahima@diarraenergiebtp.com', label: 'ibrahima@diarraenergiebtp.com — Sénégal (Direction)' },
  { email: 'ibrahimambaye@diarraenergiebtp.com', label: 'ibrahimambaye@diarraenergiebtp.com — Sénégal (Direction)' },
  { email: 'kathy@diarraenergiebtp.com', label: 'kathy@diarraenergiebtp.com — Chine (Usine & International)' }
];

export const DiscussionChoiceModal: React.FC = () => {
  const {
    isDiscussionChoiceOpen,
    closeDiscussionChoice,
    activeDiscussionProduct,
    discussionQuantity,
    setDiscussionQuantity,
    openOnlineChatModal,
    buildProductContactPayload,
    sendProductInquiryToAdmin,
    currentClient,
    selectedCountry
  } = useApp();

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailSentSuccess, setEmailSentSuccess] = useState(false);
  const [clientNom, setClientNom] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientTelephone, setClientTelephone] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [selectedRecipient, setSelectedRecipient] = useState('abdou@diarraenergiebtp.com');

  useEffect(() => {
    if (isDiscussionChoiceOpen) {
      setShowEmailForm(false);
      setEmailSentSuccess(false);
      setClientNom(currentClient?.nomComplet || '');
      setClientEmail(currentClient?.email || '');
      setClientTelephone(currentClient?.telephone || '');
      setCustomMessage('');
      setSelectedRecipient('abdou@diarraenergiebtp.com');
    }
  }, [isDiscussionChoiceOpen, currentClient, activeDiscussionProduct]);

  if (!isDiscussionChoiceOpen) return null;

  const currentDisplayPhone = '+86 138 1314 2896';
  const adminEmail = 'abdou@diarraenergiebtp.com';
  const payload = buildProductContactPayload(
    activeDiscussionProduct,
    discussionQuantity,
    customMessage
  );
  const fullEmailBody = [
    payload.emailBody,
    clientNom.trim() ? `Nom : ${clientNom.trim()}` : '',
    clientTelephone.trim() ? `Téléphone / WhatsApp : ${clientTelephone.trim()}` : '',
    clientEmail.trim() ? `Email client : ${clientEmail.trim()}` : ''
  ]
    .filter(Boolean)
    .join('\n');
  const selectedGmailUrl = buildGmailComposeUrl(
    selectedRecipient,
    payload.emailSubject,
    fullEmailBody
  );
  const selectedMailtoUrl = `mailto:${selectedRecipient}?subject=${encodeURIComponent(
    payload.emailSubject
  )}&body=${encodeURIComponent(fullEmailBody.slice(0, 1200))}`;

  const handleWhatsAppClick = () => {
    sendProductInquiryToAdmin({
      canal: 'whatsapp',
      product: activeDiscussionProduct,
      quantity: discussionQuantity,
      message: customMessage || undefined,
      clientNom: clientNom || undefined,
      clientEmail: clientEmail || undefined,
      clientTelephone: clientTelephone || undefined
    });
    closeDiscussionChoice();
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendProductInquiryToAdmin({
      canal: 'email',
      product: activeDiscussionProduct,
      quantity: discussionQuantity,
      message: `[Destinataire : ${selectedRecipient}] ${customMessage || 'Demande directe par Email concernant cet équipement.'}`,
      clientNom: clientNom || 'Client Email',
      clientEmail: clientEmail || 'Non renseigné',
      clientTelephone: clientTelephone || undefined
    });
    setEmailSentSuccess(true);
  };

  const handleChooseOnline = () => {
    openOnlineChatModal(activeDiscussionProduct || undefined);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-sm">
              <MessageCircle className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="font-heading font-extrabold text-base text-white">
                Contacter pour ce produit
              </h3>
              <p className="text-xs text-amber-300 font-medium">
                DIARRA ENERGIE &amp; BUSINESS · {selectedCountry}
              </p>
            </div>
          </div>

          <button
            onClick={closeDiscussionChoice}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Attached Product Context (Full Product Summary + Image — NO PRICE) */}
        {activeDiscussionProduct && (
          <div className="bg-amber-50/90 border-b border-amber-200 p-3.5 sm:p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                {activeDiscussionProduct.imagePrincipale ? (
                  <img
                    src={activeDiscussionProduct.imagePrincipale}
                    alt={activeDiscussionProduct.nom}
                    className="w-16 h-16 rounded-xl object-cover border border-amber-300 bg-white shrink-0 shadow-2xs"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (activeDiscussionProduct.imagePrincipale && !target.src.includes('fallbacked')) {
                        const filename = activeDiscussionProduct.imagePrincipale.split('/').pop();
                        if (filename) {
                          target.src = `./images/${filename}?fallbacked=1`;
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0">
                    <Package className="w-7 h-7" />
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-amber-900 bg-amber-200/70 px-2 py-0.5 rounded uppercase tracking-wider">
                      Fiche transmise à l&apos;Admin
                    </span>
                    <span className="font-mono text-[10px] text-slate-600 bg-white px-1.5 py-0.5 rounded border border-amber-200">
                      Réf: {activeDiscussionProduct.reference}
                    </span>
                  </div>
                  <h4 className="font-heading font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                    {activeDiscussionProduct.nom}
                  </h4>
                  <p className="text-[11px] text-slate-600 line-clamp-1">
                    {activeDiscussionProduct.sousCategorie}
                    {activeDiscussionProduct.specs?.puissance ? ` · ${activeDiscussionProduct.specs.puissance}` : ''}
                    {activeDiscussionProduct.specs?.fluxLumineux ? ` · ${activeDiscussionProduct.specs.fluxLumineux}` : ''}
                    {activeDiscussionProduct.specs?.debitMax ? ` · ${activeDiscussionProduct.specs.debitMax}` : ''}
                  </p>
                </div>
              </div>

              {/* Quantity picker */}
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-[10px] font-semibold text-slate-500">Quantité</span>
                <div className="flex items-center border border-amber-300 rounded-lg bg-white">
                  <button
                    type="button"
                    onClick={() => setDiscussionQuantity(Math.max(1, discussionQuantity - 1))}
                    className="px-2 py-1 text-xs font-bold text-slate-700 hover:bg-amber-50 rounded-l-lg"
                  >
                    -
                  </button>
                  <span className="px-2.5 py-1 text-xs font-mono font-bold text-slate-900">
                    {discussionQuantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDiscussionQuantity(discussionQuantity + 1)}
                    className="px-2 py-1 text-xs font-bold text-slate-700 hover:bg-amber-50 rounded-r-lg"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-lg">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Nom exact, référence, caractéristiques techniques, quantité et <strong>image du produit</strong> sont automatiquement joints à votre envoi.
              </span>
            </div>
          </div>
        )}

        {/* Modal Body: 3 Direct Channels or Email Form */}
        <div className="p-5 sm:p-6 space-y-4">
          {!showEmailForm ? (
            <>
              <div className="text-center sm:text-left space-y-1">
                <h4 className="font-heading font-extrabold text-sm sm:text-base text-slate-900">
                  Choisissez votre canal pour contacter :
                </h4>
                <p className="text-xs text-slate-500">
                  Aucune transaction en ligne requise : échangez directement avec notre direction.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                {/* Channel 1: WhatsApp */}
                <a
                  href={payload.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleWhatsAppClick}
                  className="w-full text-left p-4 rounded-xl border-2 border-emerald-500 hover:border-emerald-600 bg-emerald-50/40 hover:bg-emerald-50 transition-all flex items-center justify-between gap-3 group shadow-xs hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <WhatsAppLogoIcon className="w-11 h-11 rounded-xl shadow-sm group-hover:scale-105 transition-transform" />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading font-extrabold text-sm text-slate-900 group-hover:text-emerald-800">
                          Contacter via WhatsApp
                        </span>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                          Réponse immédiate
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Ouvre WhatsApp avec toutes les infos et le lien image de l&apos;équipement, et alerte instantanément le tableau de bord Admin.
                      </p>
                      <div className="text-[11px] font-mono font-bold text-emerald-700 pt-0.5">
                        Ligne directe : {currentDisplayPhone}
                      </div>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-white border border-emerald-300 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </div>
                </a>

                {/* Channel 2: Email Direct */}
                <button
                  type="button"
                  onClick={() => setShowEmailForm(true)}
                  className="w-full text-left p-4 rounded-xl border-2 border-sky-500 hover:border-sky-600 bg-sky-50/40 hover:bg-sky-50 transition-all flex items-center justify-between gap-3 group shadow-xs hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-white border border-sky-200 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform p-1.5">
                      <EmailLogoIcon className="w-full h-full" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading font-extrabold text-sm text-slate-900 group-hover:text-sky-900">
                          Contacter par Email
                        </span>
                        <span className="bg-sky-100 text-sky-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-300">
                          Demande écrite officielle
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Transmettez votre demande complète (nom du produit, fiche technique et image) directement à l&apos;adresse Admin et dans sa boîte de réception.
                      </p>
                      <div className="text-[11px] font-mono font-bold text-sky-700 pt-0.5">
                        Email Admin : {adminEmail}
                      </div>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-white border border-sky-300 flex items-center justify-center text-sky-600 shrink-0 group-hover:bg-sky-600 group-hover:text-white transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>

                {/* Channel 3: En ligne (Chat Web Direct) */}
                <button
                  type="button"
                  onClick={handleChooseOnline}
                  className="w-full text-left p-4 rounded-xl border-2 border-slate-900 hover:border-amber-500 bg-slate-50 hover:bg-amber-50/50 transition-all flex items-center justify-between gap-3 group shadow-xs hover:shadow-md cursor-pointer"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center font-bold shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                      <MessageCircle className="w-5 h-5 text-amber-400" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-heading font-extrabold text-sm text-slate-900 group-hover:text-amber-900">
                          Discuter en Ligne
                        </span>
                        <span className="bg-slate-900 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Chat Direct Site Web
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Échangez directement sur le site : l&apos;administrateur reçoit immédiatement la photo, le nom complet et toutes les caractéristiques du produit.
                      </p>
                      <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5 pt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Messagerie en ligne active · Aucun compte obligatoire</span>
                      </div>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-white border border-slate-300 flex items-center justify-center text-slate-700 shrink-0 group-hover:bg-amber-400 group-hover:text-slate-950 group-hover:border-amber-400 transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              </div>
            </>
          ) : emailSentSuccess ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-extrabold text-base text-slate-900">
                  Demande Email transmise à l&apos;Administration !
                </h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Toutes les informations du produit{activeDiscussionProduct ? ` (« ${activeDiscussionProduct.nom} »)` : ''} et son image ont bien été envoyées à l&apos;Admin.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
                <a
                  href={selectedGmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center justify-center gap-2"
                >
                  <EmailLogoIcon className="w-4 h-4" />
                  <span>Ouvrir dans Gmail</span>
                </a>
                <a
                  href={selectedMailtoUrl}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>App Mail / Mobile</span>
                </a>
                <button
                  type="button"
                  onClick={closeDiscussionChoice}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                >
                  Fermer
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleEmailSubmit} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-heading font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <EmailLogoIcon className="w-5 h-5" />
                  <span>Envoyer votre demande par Email</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowEmailForm(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline"
                >
                  ← Changer de canal
                </button>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Destinataire (Email professionnel) *</label>
                <select
                  value={selectedRecipient}
                  onChange={(e) => setSelectedRecipient(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {PROFESSIONAL_RECIPIENTS.map((r) => (
                    <option key={r.email} value={r.email}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">Votre Nom Complet *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Moussa Ndiaye"
                    value={clientNom}
                    onChange={(e) => setClientNom(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">Téléphone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    placeholder="Ex: +221 77 ..."
                    value={clientTelephone}
                    onChange={(e) => setClientTelephone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Votre Adresse Email *</label>
                <input
                  type="email"
                  required
                  placeholder="Ex: vous@entreprise.sn"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-600 block mb-1">Votre Message / Précisions (livraison, installation...)</label>
                <textarea
                  rows={3}
                  placeholder="Précisez votre ville, délai souhaité ou question technique..."
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <a
                  href={selectedGmailUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setTimeout(() => {
                      sendProductInquiryToAdmin({
                        canal: 'email',
                        product: activeDiscussionProduct,
                        quantity: discussionQuantity,
                        message: `[Destinataire : ${selectedRecipient}] ${customMessage || 'Demande directe par Email.'}`,
                        clientNom: clientNom || undefined,
                        clientEmail: clientEmail || undefined,
                        clientTelephone: clientTelephone || undefined
                      });
                    }, 50);
                    setEmailSentSuccess(true);
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm text-center"
                >
                  <EmailLogoIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">Envoyer à {selectedRecipient}</span>
                </a>
                <a
                  href={selectedMailtoUrl}
                  onClick={() => {
                    setTimeout(() => {
                      sendProductInquiryToAdmin({
                        canal: 'email',
                        product: activeDiscussionProduct,
                        quantity: discussionQuantity,
                        message: `[Destinataire : ${selectedRecipient}] ${customMessage || 'Demande directe par Email.'}`,
                        clientNom: clientNom || undefined,
                        clientEmail: clientEmail || undefined,
                        clientTelephone: clientTelephone || undefined
                      });
                    }, 50);
                  }}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>App Mail / Mobile</span>
                </a>
              </div>
            </form>
          )}

          {/* Reassurance footer note */}
          <div className="pt-2 text-center border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-center gap-2">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Service commercial &amp; technique disponible du Lundi au Samedi · Dakar, Sénégal</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Contact direct avec l&apos;Administration DIARRA ENERGIE &amp; BUSINESS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
