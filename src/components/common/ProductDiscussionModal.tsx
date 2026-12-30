import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Send,
  MessageCircle,
  ShieldCheck,
  User,
  Sparkles,
  Package,
  CheckCheck,
  Image as ImageIcon
} from 'lucide-react';
import { EmailLogoIcon, WhatsAppLogoIcon } from './BrandChannelIcons';

export const ProductDiscussionModal: React.FC = () => {
  const {
    isDiscussionModalOpen,
    closeDiscussionModal,
    activeDiscussionProduct,
    discussionQuantity,
    currentClient,
    discussions,
    sendMessageAsClient,
    sendProductInquiryToAdmin,
    buildProductContactPayload,
    activeTab,
    setActiveTab,
    openWhatsAppChat
  } = useApp();

  const [messageText, setMessageText] = useState('');
  const [guestNom, setGuestNom] = useState('');
  const [guestTel, setGuestTel] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestDiscussionId, setGuestDiscussionId] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);

  // Find existing discussion for current client OR guest session
  const activeDiscussion = currentClient
    ? discussions.find(
        (d) =>
          (d.clientId === currentClient.id ||
            (d.clientEmail && d.clientEmail.toLowerCase() === currentClient.email.toLowerCase())) &&
          (!activeDiscussionProduct || !d.produitReference || d.produitReference.id === activeDiscussionProduct.id)
      ) ||
      discussions.find(
        (d) =>
          d.clientId === currentClient.id ||
          (d.clientEmail && d.clientEmail.toLowerCase() === currentClient.email.toLowerCase())
      )
    : guestDiscussionId
    ? discussions.find((d) => d.id === guestDiscussionId) || null
    : null;

  const messages = activeDiscussion ? activeDiscussion.messages : [];

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior
      });
    }
  };

  useEffect(() => {
    if (isDiscussionModalOpen) {
      if (messages.length > prevCountRef.current) {
        scrollToBottom('smooth');
      } else {
        const timer = setTimeout(() => scrollToBottom('auto'), 50);
        return () => clearTimeout(timer);
      }
      prevCountRef.current = messages.length;
    }
  }, [isDiscussionModalOpen, messages.length]);

  if (!isDiscussionModalOpen) return null;

  const product =
    activeDiscussionProduct ||
    (activeDiscussion?.produitReference
      ? ({
          id: activeDiscussion.produitReference.id,
          nom: activeDiscussion.produitReference.nom,
          reference: activeDiscussion.produitReference.reference || '',
          sousCategorie: activeDiscussion.produitReference.sousCategorie || '',
          imagePrincipale: activeDiscussion.produitReference.image || '',
          specs: activeDiscussion.produitReference.specs
        } as any)
      : null);

  const payload = buildProductContactPayload(activeDiscussionProduct, discussionQuantity, messageText);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    if (currentClient) {
      sendMessageAsClient(
        currentClient.id,
        messageText,
        activeDiscussionProduct || undefined,
        `Page ${activeTab}`,
        activeDiscussion?.id
      );
    } else {
      const created = sendProductInquiryToAdmin({
        canal: 'en_ligne',
        product: activeDiscussionProduct,
        quantity: discussionQuantity,
        message: messageText,
        clientNom: guestNom || 'Client en ligne',
        clientTelephone: guestTel || undefined,
        clientEmail: guestEmail || undefined,
        pageSource: `Page ${activeTab}`
      });
      setGuestDiscussionId(created.id);
    }
    setMessageText('');
    setTimeout(() => scrollToBottom('smooth'), 50);
  };

  const handleQuickSendFullProduct = () => {
    if (!activeDiscussionProduct) return;
    const defaultDemand = `Je souhaite commander / obtenir les informations pour : ${activeDiscussionProduct.nom} (Réf. ${activeDiscussionProduct.reference}, Qté : ${discussionQuantity}). Merci de me contacter.`;
    if (currentClient) {
      sendMessageAsClient(
        currentClient.id,
        defaultDemand,
        activeDiscussionProduct,
        `Page ${activeTab}`,
        activeDiscussion?.id
      );
    } else {
      const created = sendProductInquiryToAdmin({
        canal: 'en_ligne',
        product: activeDiscussionProduct,
        quantity: discussionQuantity,
        message: defaultDemand,
        clientNom: guestNom || 'Client en ligne',
        clientTelephone: guestTel || undefined,
        clientEmail: guestEmail || undefined,
        pageSource: `Page ${activeTab}`
      });
      setGuestDiscussionId(created.id);
    }
    setTimeout(() => scrollToBottom('smooth'), 50);
  };

  const quickQuestions = [
    'Cet équipement est-il disponible en stock à Dakar ?',
    'Quel est le délai de livraison dans ma région ?',
    'Je souhaite commander ce produit avec installation.',
    'Pouvez-vous me faire une offre pour plusieurs unités ?'
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-sm">
              <MessageCircle className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-extrabold text-base text-white">
                  Messagerie Directe Administration
                </h3>
                <span className="flex items-center gap-1 bg-emerald-950 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  En ligne
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentClient
                  ? `Client : ${currentClient.nomComplet} (${currentClient.email})`
                  : 'Contact direct sans inscription requise · DIARRA ENERGIE'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => openWhatsAppChat(activeDiscussionProduct || undefined, messageText || undefined, discussionQuantity)}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
              title="Passer sur WhatsApp avec la fiche produit"
            >
              <WhatsAppLogoIcon className="w-4 h-4 rounded-sm" />
              <span>WhatsApp</span>
            </button>

            <a
              href={payload.mailtoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                setTimeout(() => {
                  sendProductInquiryToAdmin({
                    canal: 'email',
                    product: activeDiscussionProduct,
                    quantity: discussionQuantity,
                    message: messageText || undefined,
                    clientNom: currentClient?.nomComplet || guestNom || undefined,
                    clientEmail: currentClient?.email || guestEmail || undefined,
                    clientTelephone: currentClient?.telephone || guestTel || undefined
                  });
                }, 50);
              }}
              className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1.5 shrink-0"
              title="Envoyer par Email avec la fiche produit & image"
            >
              <EmailLogoIcon className="w-4 h-4" />
              <span>Email</span>
            </a>

            <button
              onClick={closeDiscussionModal}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
              aria-label="Fermer la discussion"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Attached Product Context Banner (Image + Full details — NO PRICE) */}
        {product && (
          <div className="bg-amber-50/90 border-b border-amber-200/80 p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              {product.imagePrincipale ? (
                <img
                  src={product.imagePrincipale}
                  alt={product.nom}
                  className="w-14 h-14 rounded-lg object-cover border border-amber-300 bg-white shrink-0"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (product.imagePrincipale && !target.src.includes('fallbacked')) {
                      const filename = product.imagePrincipale.split('/').pop();
                      if (filename) {
                        target.src = `./images/${filename}?fallbacked=1`;
                      }
                    }
                  }}
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-amber-200 text-amber-900 flex items-center justify-center font-bold shrink-0">
                  <Package className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                    Produit &amp; Image transmis à l&apos;Admin
                  </span>
                  {product.reference && (
                    <span className="text-[10px] font-mono bg-white px-1.5 py-0.5 rounded border border-amber-200 text-slate-600">
                      Réf: {product.reference}
                    </span>
                  )}
                  <span className="text-[10px] font-mono bg-amber-200/60 px-1.5 py-0.5 rounded text-amber-950 font-bold">
                    Qté: {discussionQuantity}
                  </span>
                </div>
                <h4 className="font-heading font-bold text-xs sm:text-sm text-slate-900 line-clamp-1 mt-0.5">
                  {product.nom}
                </h4>
                <p className="text-[11px] text-slate-600 flex items-center gap-1 mt-0.5">
                  <ImageIcon className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span className="truncate">
                    Photo et fiche technique complète jointes automatiquement
                  </span>
                </p>
              </div>
            </div>

            {activeDiscussionProduct && (
              <button
                type="button"
                onClick={handleQuickSendFullProduct}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-[11px] rounded-lg shrink-0 transition-colors"
              >
                Envoyer cette fiche à l&apos;Admin →
              </button>
            )}
          </div>
        )}

        {/* Guest quick identity fields when visitor is not logged in */}
        {!currentClient && (
          <div className="bg-slate-100/90 border-b border-slate-200 px-4 py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0">
            <input
              type="text"
              placeholder="Votre Nom (ex: Moussa)"
              value={guestNom}
              onChange={(e) => setGuestNom(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <input
              type="tel"
              placeholder="Téléphone / WhatsApp"
              value={guestTel}
              onChange={(e) => setGuestTel(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <input
              type="email"
              placeholder="Email (optionnel)"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        )}

        {/* Message Feed Area */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 bg-slate-50 min-h-[220px] max-h-[45vh]"
        >
          {messages.length === 0 ? (
            <div className="text-center py-6 space-y-2.5">
              <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto shadow-2xs">
                <MessageCircle className="w-6 h-6" />
              </div>
              <h4 className="font-heading font-bold text-sm text-slate-800">
                Envoyez votre demande directement à l&apos;Admin
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Dès votre envoi, l&apos;administrateur reçoit le nom exact du produit, sa référence, toutes ses caractéristiques techniques et son image.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isClient = msg.sender === 'client';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isClient ? 'items-end' : 'items-start'} space-y-1`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    {isClient ? (
                      <>
                        <span className="font-semibold text-slate-700">Vous ({msg.senderName})</span>
                        <User className="w-3 h-3 text-slate-400" />
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="font-bold text-emerald-800">Direction DIARRA ENERGIE</span>
                      </>
                    )}
                    <span className="text-[10px] text-slate-400">· {msg.date}</span>
                  </div>

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
                      isClient
                        ? 'bg-slate-900 text-white rounded-tr-none'
                        : 'bg-white text-slate-900 border border-slate-200 rounded-tl-none font-medium'
                    }`}
                  >
                    {msg.texte}
                  </div>

                  <div className="text-[10px] text-slate-400 flex items-center gap-1 px-1">
                    {isClient && <CheckCheck className="w-3 h-3 text-emerald-500" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Suggested Questions */}
        <div className="bg-slate-100 border-t border-slate-200 px-3 sm:px-4 py-2 overflow-x-auto no-scrollbar shrink-0">
          <div className="flex items-center gap-1.5 w-max">
            <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1 shrink-0">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Questions rapides :</span>
            </span>
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setMessageText(q)}
                className="text-[11px] bg-white hover:bg-amber-100 active:bg-amber-200 text-slate-700 hover:text-amber-950 border border-slate-200 rounded-lg px-2.5 py-1 whitespace-nowrap transition-colors font-medium shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0">
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              placeholder="Écrivez votre message à l'administration..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs sm:text-sm transition-all flex items-center gap-1.5 shadow-2xs shrink-0 active:scale-95"
            >
              <Send className="w-4 h-4 text-slate-950" />
              <span className="hidden sm:inline">Envoyer</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 text-center">
            Toutes les informations du produit (nom, référence, caractéristiques et image) sont envoyées directement à l&apos;administrateur DIARRA ENERGIE.
          </p>
        </form>
      </div>
    </div>
  );
};
