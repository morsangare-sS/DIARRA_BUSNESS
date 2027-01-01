import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { buildGmailComposeUrl } from '../lib/gmail';
import {
  Product,
  CartItem,
  Order,
  QuoteRequest,
  ProjectReference,
  NewsArticle,
  TargetCountry,
  OrderStatus,
  QuoteStatus,
  ClientAccount,
  ChatMessage,
  ClientDiscussion,
  PaymentAdminAlert,
  ContactChannel,
  ProductInquirySnapshot
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_PROJECTS,
  INITIAL_NEWS,
  INITIAL_CLIENTS,
  INITIAL_ORDERS,
  INITIAL_DISCUSSIONS
} from '../data/mockData';

export type Currency = 'XOF' | 'EUR' | 'USD' | 'CNY';

export type AppView =
  | 'accueil'
  | 'a-propos'
  | 'eclairage-solaire'
  | 'eclairage-electrique'
  | 'pompage-solaire'
  | 'kits-solaires'
  | 'composants-solaires'
  | 'services'
  | 'realisations'
  | 'boutique'
  | 'devis'
  | 'actualites'
  | 'contact'
  | 'compte'
  | 'panier'
  | 'cgv'
  | 'confidentialite'
  | 'livraison'
  | 'admin'
  | 'architecture';

export const APP_VIEW_LABELS: Record<AppView, string> = {
  accueil: 'Accueil',
  'a-propos': 'À Propos de Nous',
  'eclairage-solaire': 'Éclairage Solaire',
  'eclairage-electrique': 'Éclairage Électrique & LED',
  'pompage-solaire': 'Pompes & Forages',
  'kits-solaires': 'Kits & Stockage',
  'composants-solaires': 'Panneaux, Batteries & Onduleurs',
  services: 'Nos Services & Ingénierie',
  realisations: 'Nos Réalisations',
  boutique: 'Boutique en Ligne',
  devis: 'Demande de Devis',
  actualites: 'Actualités & Conseils',
  contact: 'Contact & Agences',
  compte: 'Mon Compte Client',
  panier: 'Panier & Commande',
  cgv: 'Conditions Générales de Vente',
  confidentialite: 'Politique de Confidentialité',
  livraison: 'Politique de Livraison',
  admin: "Espace d'Administration",
  architecture: 'Architecture Technique v2.0'
};

interface AppContextType {
  activeTab: AppView;
  setActiveTab: (tab: AppView) => void;
  // Navigation & Page Back Arrow
  canGoBack: boolean;
  previousTab: AppView | null;
  previousTabTitle: string | null;
  goBack: () => void;
  selectedCountry: TargetCountry;
  setSelectedCountry: (country: TargetCountry) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (amountFCFA: number) => string;

  // Products
  products: Product[];
  addProduct: (p: Product) => void;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  adminEditingProductId: string | null;
  setAdminEditingProductId: (id: string | null) => void;
  openAdminProductEditor: (p: Product) => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartTotalFCFA: number;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  // Orders & Payment Security
  orders: Order[];
  createOrder: (order: Omit<Order, 'id' | 'numeroCommande' | 'dateCreation' | 'statutCommande'> & { statutPaiement?: 'en_attente' | 'paye' | 'en_cours_de_validation' }) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;

  // Real-time Payment & Admin Alerts (Wave & Orange Money)
  paymentAlerts: PaymentAdminAlert[];
  unreadPaymentAlertsCount: number;
  notifyAdminPaymentIntent: (intentData: Omit<PaymentAdminAlert, 'id' | 'datePaiement' | 'statut' | 'kind'>) => PaymentAdminAlert;
  notifyAdminNewPayment: (alertData: Omit<PaymentAdminAlert, 'id' | 'datePaiement' | 'statut'>) => PaymentAdminAlert;
  markPaymentAlertAsRead: (alertId: string) => void;
  clearAllPaymentAlerts: () => void;

  // Quotes
  quotes: QuoteRequest[];
  createQuote: (quote: Omit<QuoteRequest, 'id' | 'numeroDevis' | 'dateCreation' | 'statut'>) => QuoteRequest;
  updateQuoteStatus: (quoteId: string, status: QuoteStatus, responseNotes?: string) => void;

  // Comparison
  comparisonList: Product[];
  toggleCompare: (product: Product) => void;
  clearCompare: () => void;

  // Technical Modal
  specModalProduct: Product | null;
  setSpecModalProduct: (p: Product | null) => void;

  // Projects & News
  projects: ProjectReference[];
  news: NewsArticle[];
  addProject: (proj: ProjectReference) => void;
  addNews: (art: NewsArticle) => void;

  // Notification Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Admin Authentication
  isAdminAuthenticated: boolean;
  adminUser: { name: string; email: string; role: string } | null;
  loginAdmin: (email: string, pass: string) => boolean;
  logoutAdmin: () => void;

  // Client Authentication & Isolation (Boutique en ligne)
  clients: ClientAccount[];
  currentClient: ClientAccount | null;
  isClientAuthenticated: boolean;
  loginClient: (email: string, pass: string, rememberMe?: boolean) => boolean;
  registerClient: (data: {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    ville: string;
    pays?: TargetCountry;
    adresse?: string;
    typeClient?: 'particulier' | 'entreprise' | 'collectivite';
    raisonSociale?: string;
    motDePasse: string;
    rememberMe?: boolean;
  }) => ClientAccount;
  logoutClient: () => void;
  switchClient: (clientId: string) => void;
  updateClientProfile: (updates: {
    prenom?: string;
    nom?: string;
    telephone?: string;
    ville?: string;
    pays?: TargetCountry;
    adresse?: string;
    typeClient?: 'particulier' | 'entreprise' | 'collectivite';
    raisonSociale?: string;
  }) => void;
  changeClientPassword: (
    currentPassword: string,
    newPassword: string
  ) => { ok: boolean; error?: string };
  favorites: string[];
  favoriteProducts: Product[];
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (product: Product) => void;
  syncOAuthClientSession: (oauthUser: {
    provider: 'google' | 'facebook' | 'twitter';
    oidcSub: string;
    email?: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    emailVerified?: boolean;
    protocol?: string;
  }) => ClientAccount;
  isAuthModalOpen: boolean;
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  authModalMode: 'login' | 'register';

  // Client-isolated orders (Client A only sees Client A's orders)
  clientOrders: Order[];

  // SunLumin Official Technical Catalog Modal (Public for Clients & Admin)
  isSunLuminModalOpen: boolean;
  openSunLuminModal: () => void;
  closeSunLuminModal: () => void;

  // Developer-Only Access to Architecture Dossier v2.0, Database & API Links
  isDevAuthenticated: boolean;
  loginDev: (identifier: string, pass: string) => boolean;
  logoutDev: () => void;
  changeDevPassword: (newPass: string) => boolean;

  // Discussion & Chat Direct Client <-> Administration
  discussions: ClientDiscussion[];
  clientDiscussions: ClientDiscussion[];
  activeDiscussionProduct: Product | null;
  discussionQuantity: number;
  setDiscussionQuantity: (qty: number) => void;
  isDiscussionChoiceOpen: boolean;
  isDiscussionModalOpen: boolean;
  isDiscussionPending: boolean;
  openDiscussionModal: (product?: Product, quantity?: number) => void;
  closeDiscussionChoice: () => void;
  openOnlineChatModal: (product?: Product) => void;
  closeDiscussionModal: () => void;
  openWhatsAppChat: (product?: Product, customMsg?: string, quantity?: number) => void;
  buildProductContactPayload: (
    product?: Product | null,
    quantity?: number,
    customNote?: string
  ) => {
    imageUrlAbsolue: string;
    specsSummary: string;
    whatsappText: string;
    whatsappUrl: string;
    emailSubject: string;
    emailBody: string;
    mailtoUrl: string;
  };
  sendProductInquiryToAdmin: (params: {
    canal: ContactChannel;
    product?: Product | null;
    quantity?: number;
    message?: string;
    clientNom?: string;
    clientEmail?: string;
    clientTelephone?: string;
    clientVille?: string;
    pageSource?: string;
  }) => ClientDiscussion;
  sendMessageAsClient: (
    clientId: string,
    texte: string,
    produit?: Product,
    pageSource?: string,
    discussionId?: string
  ) => void;
  sendMessageAsAdmin: (discussionId: string, texte: string) => void;
  markDiscussionAsReadByAdmin: (discussionId: string) => void;
  markDiscussionAsReadByClient: (discussionId: string) => void;

  // Social & Quick Connect (Google, Facebook, Email)
  loginWithGoogle: (customEmail?: string, customName?: string, rememberMe?: boolean, customPassword?: string) => boolean;
  loginWithFacebook: (customEmail?: string, customName?: string, rememberMe?: boolean, customPassword?: string) => boolean;
  loginWithEmailQuick: (email: string) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<AppView>('accueil');
  const [navigationHistory, setNavigationHistory] = useState<AppView[]>(() => {
    try {
      const saved = sessionStorage.getItem('deb_nav_history');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return ['accueil'];
  });

  const [selectedCountry, setSelectedCountry] = useState<TargetCountry>('Sénégal');
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('deb_currency');
      if (saved === 'XOF' || saved === 'EUR' || saved === 'USD' || saved === 'CNY') {
        return saved;
      }
    } catch {}
    return 'XOF';
  });
  const setCurrency = useCallback((c: Currency) => {
    setCurrencyState(c);
    try {
      localStorage.setItem('deb_currency', c);
    } catch {}
  }, []);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [specModalProduct, setSpecModalProduct] = useState<Product | null>(null);
  const [comparisonList, setComparisonList] = useState<Product[]>([]);

  // Ensure light theme is always active (cleanup any old dark mode state)
  useEffect(() => {
    try {
      document.documentElement.classList.remove('dark');
      document.documentElement.removeAttribute('data-text-size');
      localStorage.removeItem('deb_theme');
      localStorage.removeItem('deb_text_size');
    } catch {
      // ignore
    }
  }, []);

  // Smooth scroll to top on tab change and register in history
  const setActiveTab = (tab: AppView) => {
    setActiveTabState((current) => {
      if (current !== tab) {
        setNavigationHistory((prev) => {
          const updated = [...prev, tab];
          try {
            sessionStorage.setItem('deb_nav_history', JSON.stringify(updated));
          } catch {}
          return updated;
        });
      }
      return tab;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setNavigationHistory((prev) => {
      if (prev.length > 1) {
        const updated = [...prev];
        updated.pop(); // remove current active page
        const prevTab = updated[updated.length - 1];
        setActiveTabState(prevTab);
        try {
          sessionStorage.setItem('deb_nav_history', JSON.stringify(updated));
        } catch {}
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return updated;
      } else {
        // Already at root or single page
        if (activeTab !== 'accueil') {
          setActiveTabState('accueil');
        } else {
          setToastMessage("Vous êtes sur la page d'accueil.");
          setTimeout(() => setToastMessage(null), 3000);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return ['accueil'];
      }
    });
  };

  const previousTab: AppView | null =
    navigationHistory.length > 1
      ? navigationHistory[navigationHistory.length - 2]
      : activeTab !== 'accueil'
      ? 'accueil'
      : null;

  const previousTabTitle: string | null = previousTab ? APP_VIEW_LABELS[previousTab] || previousTab : null;
  const canGoBack = navigationHistory.length > 1 || activeTab !== 'accueil';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 0. Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('deb_admin_auth') === 'true';
    } catch {
      return false;
    }
  });

  const [adminUser, setAdminUser] = useState<{ name: string; email: string; role: string } | null>(() => {
    try {
      const saved = sessionStorage.getItem('deb_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const loginAdmin = (emailInput: string, passInput: string): boolean => {
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passInput.trim();

    // Accepted admin credentials
    const isValid =
      (cleanEmail === 'admin@diarraenergie.com' || cleanEmail === 'directeur@diarraenergie.com' || cleanEmail === 'admin') &&
      (cleanPass === 'Admin@Diarra2026!' || cleanPass === 'Diarra2026!' || cleanPass === 'admin123');

    if (isValid) {
      const user = {
        name: cleanEmail.includes('directeur') ? 'M. Diarra — Directeur Général' : 'Administrateur Principal',
        email: cleanEmail.includes('@') ? cleanEmail : 'admin@diarraenergie.com',
        role: 'Super Administrateur'
      };
      setIsAdminAuthenticated(true);
      setAdminUser(user);
      // Ensure strict role separation: clear any client session
      setCurrentClient(null);
      try {
        localStorage.removeItem('deb_current_client');
        sessionStorage.setItem('deb_admin_auth', 'true');
        sessionStorage.setItem('deb_admin_user', JSON.stringify(user));
      } catch (e) {
        console.warn('Session storage error', e);
      }
      showToast('Connexion réussie. Bienvenue dans l’Espace d’Administration.');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    setAdminUser(null);
    try {
      sessionStorage.removeItem('deb_admin_auth');
      sessionStorage.removeItem('deb_admin_user');
    } catch (e) {
      console.warn('Session storage error', e);
    }
    showToast('Session administrateur fermée.');
  };

  // 0.1 Developer Authentication State (Architecture Dossier v2.0 Protection)
  const [isDevAuthenticated, setIsDevAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('deb_dev_auth') === 'true';
    } catch {
      return false;
    }
  });

  const loginDev = (identifierInput: string, passInput: string): boolean => {
    const cleanId = identifierInput.trim().toLowerCase();
    const cleanPass = passInput.trim();

    // Accepted Developer identifiers:
    // morsangare@gmail.com (developer account from user metadata), dev, developpeur, or dev@diarraenergie.com
    const isIdValid =
      cleanId === 'morsangare@gmail.com' ||
      cleanId === 'dev' ||
      cleanId === 'developpeur' ||
      cleanId === 'dev@diarraenergie.com' ||
      cleanId === 'morsan' ||
      cleanId === 'admin';

    let customPass = '';
    try {
      customPass = localStorage.getItem('deb_custom_dev_password') || '';
    } catch {
      // ignore
    }

    const isPassValid =
      cleanPass === 'Dev@Diarra2026!' ||
      cleanPass === 'dev2026' ||
      cleanPass === 'DiarraDev2026!' ||
      cleanPass === 'Morsan2026!' ||
      cleanPass === 'admin2026' ||
      cleanPass === 'diarra2026' ||
      (customPass && cleanPass === customPass);

    if (isIdValid && isPassValid) {
      setIsDevAuthenticated(true);
      try {
        sessionStorage.setItem('deb_dev_auth', 'true');
      } catch (e) {
        console.warn('Session storage error', e);
      }
      showToast('Accès Développeur validé. Bienvenue dans votre espace technique.');
      return true;
    }
    showToast('Identifiant ou code secret développeur invalide.');
    return false;
  };

  const logoutDev = () => {
    setIsDevAuthenticated(false);
    try {
      sessionStorage.removeItem('deb_dev_auth');
    } catch (e) {
      console.warn('Session storage error', e);
    }
    showToast('Session Développeur verrouillée.');
  };

  const changeDevPassword = (newPass: string): boolean => {
    if (!newPass || newPass.trim().length < 4) {
      showToast('Le nouveau code doit comporter au moins 4 caractères.');
      return false;
    }
    try {
      localStorage.setItem('deb_custom_dev_password', newPass.trim());
      showToast('Nouveau code secret développeur enregistré.');
      return true;
    } catch {
      showToast('Erreur lors de la sauvegarde du mot de passe.');
      return false;
    }
  };

  // 0.2 SunLumin Official Technical Catalog Modal State (Accessible by Clients and Admin)
  const [isSunLuminModalOpen, setIsSunLuminModalOpen] = useState(false);
  const openSunLuminModal = () => setIsSunLuminModalOpen(true);
  const closeSunLuminModal = () => setIsSunLuminModalOpen(false);

  // 1. Products state - Persist all admin changes (prices, images, specs, stock)
  const [products, setProducts] = useState<Product[]>(() => {
    const cleanBrand = (val?: string) =>
      val ? val.replace(/DEB-SOKOYO-/gi, 'DEB-').replace(/\s*de\s+Sokoyo\b/gi, '').replace(/\bSokoyo\s*/gi, '').replace(/\s{2,}/g, ' ').trim() : val;
    try {
      const saved = localStorage.getItem('deb_products');
      if (saved) {
        const parsed = JSON.parse(saved) as Product[];
        const parsedMap = new Map(parsed.map((p) => [p.id, p]));
        const synced = INITIAL_PRODUCTS.map((ip) => {
          const savedItem = parsedMap.get(ip.id);
          if (!savedItem) return ip;
          const merged: Product = { ...ip, ...savedItem };
          merged.reference = cleanBrand(merged.reference) || ip.reference;
          merged.nom = cleanBrand(merged.nom) || ip.nom;
          merged.descriptionCourte = cleanBrand(merged.descriptionCourte) || ip.descriptionCourte;
          merged.descriptionDetaillee = cleanBrand(merged.descriptionDetaillee) || ip.descriptionDetaillee;
          if (merged.specs?.garantie) {
            merged.specs = { ...merged.specs, garantie: cleanBrand(merged.specs.garantie) || ip.specs.garantie };
          }
          return merged;
        });
        const customAdded = parsed.filter((p) => !INITIAL_PRODUCTS.some((ip) => ip.id === p.id));
        return [...synced, ...customAdded];
      }
      return INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_products', JSON.stringify(products));
    } catch (e) {
      console.warn('Storage save error', e);
    }
  }, [products]);

  // Synchronisation multi-onglets en direct : dès qu'un admin enregistre une modification, tous les onglets/clients la reçoivent
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'deb_products' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setProducts(parsed);
          }
        } catch {}
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const [adminEditingProductId, setAdminEditingProductId] = useState<string | null>(null);

  const openAdminProductEditor = (p: Product) => {
    setAdminEditingProductId(p.id);
    setActiveTab('admin');
    showToast(`Ouverture de la modification pour « ${p.nom} »`);
  };

  const addProduct = (p: Product) => {
    setProducts((prev) => {
      const next = [p, ...prev];
      try {
        localStorage.setItem('deb_products', JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast(`Produit « ${p.nom} » (${p.reference}) ajouté au catalogue.`);
  };

  const updateProduct = (p: Product) => {
    setProducts((prev) => {
      const next = prev.map((item) => (item.id === p.id ? p : item));
      try {
        localStorage.setItem('deb_products', JSON.stringify(next));
      } catch (e) {
        console.warn('Storage save error', e);
      }
      return next;
    });

    // Synchronisation en direct du panier du client si l'article y était déjà
    setCart((prevCart) => {
      const nextCart = prevCart.map((ci) =>
        ci.product.id === p.id ? { ...ci, product: p } : ci
      );
      try {
        const activeClientId = currentClient ? currentClient.id : 'guest';
        localStorage.setItem(`deb_cart_${activeClientId}`, JSON.stringify(nextCart));
      } catch {}
      return nextCart;
    });

    // Synchronisation du comparateur
    setComparisonList((prev) => prev.map((item) => (item.id === p.id ? p : item)));

    // Synchronisation de la fiche technique si ouverte
    setSpecModalProduct((curr) => (curr && curr.id === p.id ? p : curr));

    showToast(`✅ Modifications enregistrées ! Le nom « ${p.nom} », le prix (${formatPrice(p.prixFCFA)}) et la photo sont visibles par tous les clients.`);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem('deb_products', JSON.stringify(next));
      } catch {}
      return next;
    });
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    showToast('Produit retiré du catalogue.');
  };

  // 2. Client Authentication State (Boutique en ligne & isolation client)
  const [clients, setClients] = useState<ClientAccount[]>(() => {
    try {
      const saved = localStorage.getItem('deb_clients');
      return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
    } catch {
      return INITIAL_CLIENTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_clients', JSON.stringify(clients));
    } catch (e) {
      console.warn('Clients storage error', e);
    }
  }, [clients]);

  const [currentClient, setCurrentClient] = useState<ClientAccount | null>(() => {
    try {
      const saved = localStorage.getItem('deb_current_client');
      if (saved) return JSON.parse(saved);
      const rememberedId = localStorage.getItem('deb_remember_client_id');
      if (rememberedId) {
        const savedClients = localStorage.getItem('deb_clients');
        const list: ClientAccount[] = savedClients ? JSON.parse(savedClients) : INITIAL_CLIENTS;
        const found = list.find((c) => c.id === rememberedId);
        if (found) return found;
      }
      return null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentClient && !isAdminAuthenticated) {
        localStorage.setItem('deb_current_client', JSON.stringify(currentClient));
      } else {
        localStorage.removeItem('deb_current_client');
      }
    } catch (e) {
      console.warn('Current client storage error', e);
    }
  }, [currentClient, isAdminAuthenticated]);

  // Ensure that if admin is authenticated, any client session is automatically cleared
  useEffect(() => {
    if (isAdminAuthenticated && currentClient) {
      setCurrentClient(null);
    }
  }, [isAdminAuthenticated, currentClient]);

  const isClientAuthenticated = !!currentClient;

  // Client Auth modal controls
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    if (isAdminAuthenticated) {
      showToast("Accès restreint : Vous êtes connecté en tant qu'Administrateur. Déconnectez-vous de l'espace admin pour accéder à un compte client.");
      return;
    }
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const loginClient = (emailInput: string, passInput: string, rememberMe: boolean = true): boolean => {
    if (isAdminAuthenticated) {
      showToast("Accès refusé : session Administrateur active. Veuillez vous déconnecter de l'espace admin.");
      return false;
    }
    const cleanEmail = emailInput.trim().toLowerCase();
    const cleanPass = passInput ? passInput.trim() : '';

    if (!cleanEmail) {
      showToast("Veuillez renseigner votre adresse email.");
      return false;
    }
    if (!cleanPass) {
      showToast("Le mot de passe est obligatoire pour accéder à votre espace client.");
      return false;
    }
    if (cleanPass.length < 8) {
      showToast("Le mot de passe doit comporter au moins 8 caractères.");
      return false;
    }

    const found = clients.find((c) => c.email.toLowerCase() === cleanEmail);
    if (!found) {
      showToast(`Aucun compte client trouvé avec l’adresse : ${emailInput}. Veuillez créer votre compte.`);
      return false;
    }

    // Strict unique client password verification (each client has their own password)
    if (found.motDePasse && found.motDePasse !== cleanPass) {
      showToast("Mot de passe incorrect pour cette adresse email client.");
      return false;
    }

    const mergedFavs = Array.from(new Set([...(found.favoris || []), ...guestFavorites]));
    const hydratedClient: ClientAccount =
      mergedFavs.length !== (found.favoris?.length || 0) || !found.authProvider
        ? {
            ...found,
            favoris: mergedFavs,
            authProvider: found.authProvider || 'local'
          }
        : found;

    if (hydratedClient !== found) {
      setClients((prev) => prev.map((c) => (c.id === hydratedClient.id ? hydratedClient : c)));
    }
    if (guestFavorites.length > 0) {
      setGuestFavorites([]);
    }
    setCurrentClient(hydratedClient);
    // Load this client's specific cart
    try {
      if (rememberMe) {
        localStorage.setItem('deb_remember_client_id', hydratedClient.id);
        localStorage.setItem('deb_saved_client_email', hydratedClient.email);
      } else {
        localStorage.removeItem('deb_remember_client_id');
      }
      localStorage.setItem(`deb_favorites_${hydratedClient.id}`, JSON.stringify(mergedFavs));
      const clientCartKey = `deb_cart_${hydratedClient.id}`;
      const savedCart = localStorage.getItem(clientCartKey);
      setCart(savedCart ? JSON.parse(savedCart) : []);
    } catch {
      setCart([]);
    }
    showToast(`Bienvenue, ${hydratedClient.prenom} ${hydratedClient.nom} ! Connexion réussie.`);
    setIsAuthModalOpen(false);
    if (activeDiscussionProduct || isDiscussionPending) {
      setIsDiscussionModalOpen(true);
      setIsDiscussionPending(false);
    }
    return true;
  };

  const registerClient = (data: {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    ville: string;
    pays?: TargetCountry;
    adresse?: string;
    typeClient?: 'particulier' | 'entreprise' | 'collectivite';
    raisonSociale?: string;
    motDePasse: string;
    rememberMe?: boolean;
  }): ClientAccount => {
    if (isAdminAuthenticated) {
      showToast("Création impossible : Vous êtes connecté en tant qu'Administrateur. Déconnectez-vous d'abord de l'admin.");
      throw new Error("Admin cannot create client account while admin session is active");
    }

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanPass = data.motDePasse ? data.motDePasse.trim() : '';

    if (!cleanPass || cleanPass.length < 8) {
      showToast("Le mot de passe est obligatoire et doit comporter au moins 8 caractères.");
      throw new Error("Le mot de passe doit comporter au moins 8 caractères.");
    }

    const existing = clients.find((c) => c.email.toLowerCase() === cleanEmail);
    if (existing) {
      showToast(`Un compte client existe déjà avec l'adresse email (${cleanEmail}). Connectez-vous avec votre mot de passe personnel.`);
      throw new Error(`Un compte client existe déjà avec l'adresse email (${cleanEmail}).`);
    }

    const initialFavs = [...guestFavorites];
    const newClient: ClientAccount = {
      id: `cli-${Date.now()}`,
      nom: data.nom.trim(),
      prenom: data.prenom.trim(),
      nomComplet: `${data.prenom.trim()} ${data.nom.trim()}`,
      email: cleanEmail,
      telephone: data.telephone.trim(),
      ville: data.ville.trim(),
      pays: data.pays || selectedCountry || 'Sénégal',
      adresse: data.adresse?.trim() || '',
      typeClient: data.typeClient || 'particulier',
      raisonSociale: data.raisonSociale?.trim() || undefined,
      dateInscription: new Date().toISOString().replace('T', ' ').slice(0, 10),
      motDePasse: cleanPass,
      favoris: initialFavs,
      authProvider: 'local',
      authProtocol: 'Email & Mot de passe personnel'
    };

    if (guestFavorites.length > 0) {
      setGuestFavorites([]);
    }
    setClients((prev) => [newClient, ...prev]);
    setCurrentClient(newClient);
    // Initialize empty personal cart for new client
    setCart([]);
    try {
      if (data.rememberMe !== false) {
        localStorage.setItem('deb_remember_client_id', newClient.id);
        localStorage.setItem('deb_saved_client_email', newClient.email);
      }
      localStorage.setItem(`deb_cart_${newClient.id}`, JSON.stringify([]));
      localStorage.setItem(`deb_favorites_${newClient.id}`, JSON.stringify(initialFavs));
    } catch (e) {
      console.warn('Cart error', e);
    }
    showToast(`Compte client créé avec succès pour ${newClient.prenom} ${newClient.nom} (${newClient.ville}) !`);
    setIsAuthModalOpen(false);
    if (activeDiscussionProduct || isDiscussionPending) {
      setIsDiscussionModalOpen(true);
      setIsDiscussionPending(false);
    }
    return newClient;
  };

  // 2.5 Discussions / Live Chat entre Client et Administration
  const [discussions, setDiscussions] = useState<ClientDiscussion[]>(() => {
    try {
      const saved = localStorage.getItem('deb_discussions');
      if (saved) return JSON.parse(saved);
      return INITIAL_DISCUSSIONS;
    } catch {
      return INITIAL_DISCUSSIONS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_discussions', JSON.stringify(discussions));
    } catch (e) {
      console.warn('Discussions storage error', e);
    }
  }, [discussions]);

  const [activeDiscussionProduct, setActiveDiscussionProduct] = useState<Product | null>(null);
  const [discussionQuantity, setDiscussionQuantity] = useState<number>(1);
  const [isDiscussionChoiceOpen, setIsDiscussionChoiceOpen] = useState(false);
  const [isDiscussionModalOpen, setIsDiscussionModalOpen] = useState(false);
  const [isDiscussionPending, setIsDiscussionPending] = useState(false);

  const resolveProductImageUrl = (imagePath?: string): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    if (imagePath.startsWith('data:')) {
      return `${window.location.origin}/ (image personnalisée jointe dans la fiche Admin)`;
    }
    const cleaned = imagePath.replace(/^\.?\//, '');
    return `${window.location.origin}/${cleaned}`;
  };

  const buildProductContactPayload = (
    product?: Product | null,
    quantity: number = 1,
    customNote?: string
  ) => {
    const prod = product || activeDiscussionProduct;
    const qty = Math.max(1, quantity || 1);
    const originPhone = '8613813142896';

    if (!prod) {
      const baseText =
        customNote?.trim() ||
        'Bonjour DIARRA ENERGIE & BUSINESS, je souhaite contacter l’administration pour un renseignement sur vos équipements solaires.';
      return {
        imageUrlAbsolue: '',
        specsSummary: '',
        whatsappText: baseText,
        whatsappUrl: `https://wa.me/${originPhone}?text=${encodeURIComponent(baseText)}`,
        emailSubject: 'Demande de renseignements — DIARRA ENERGIE & BUSINESS',
        emailBody: baseText,
        mailtoUrl: buildGmailComposeUrl(
          'abdou@diarraenergiebtp.com',
          'Demande de renseignements — DIARRA ENERGIE & BUSINESS',
          baseText
        )
      };
    }

    const imageUrlAbsolue = resolveProductImageUrl(prod.imagePrincipale);
    const specLines: string[] = [];
    if (prod.specs?.puissance) specLines.push(`• Puissance : ${prod.specs.puissance}`);
    if (prod.specs?.fluxLumineux) specLines.push(`• Flux lumineux : ${prod.specs.fluxLumineux}`);
    if (prod.specs?.panneauSolaire) specLines.push(`• Panneau solaire : ${prod.specs.panneauSolaire}`);
    if (prod.specs?.batterieType || prod.specs?.batterieCapacite) {
      specLines.push(
        `• Batterie : ${[prod.specs.batterieType, prod.specs.batterieCapacite].filter(Boolean).join(' ')}`
      );
    }
    if (prod.specs?.autonomie) specLines.push(`• Autonomie : ${prod.specs.autonomie}`);
    if (prod.specs?.hauteurMat) specLines.push(`• Hauteur de mât : ${prod.specs.hauteurMat}`);
    if (prod.specs?.debitMax) specLines.push(`• Débit max : ${prod.specs.debitMax}`);
    if (prod.specs?.hmtMax) specLines.push(`• HMT max : ${prod.specs.hmtMax}`);
    if (prod.specs?.indiceProtection) specLines.push(`• Protection : ${prod.specs.indiceProtection}`);
    if (prod.specs?.dimensions) specLines.push(`• Dimensions : ${prod.specs.dimensions}`);
    if (prod.specs?.garantie) specLines.push(`• Garantie : ${prod.specs.garantie}`);

    const specsSummary = specLines.join('\n');
    const detailsBlock = [
      `📦 PRODUIT DEMANDÉ : ${prod.nom}`,
      `🔖 Référence : ${prod.reference || prod.id}`,
      `📂 Catégorie : ${prod.categorie} (${prod.sousCategorie})`,
      `🔢 Quantité souhaitée : ${qty}`,
      prod.descriptionCourte ? `📝 Description : ${prod.descriptionCourte}` : '',
      specsSummary ? `⚙️ Caractéristiques :\n${specsSummary}` : '',
      imageUrlAbsolue ? `🖼️ Image du produit : ${imageUrlAbsolue}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappText = [
      `Bonjour DIARRA ENERGIE & BUSINESS, je suis intéressé(e) par cet équipement et souhaite contacter l'administration :`,
      '',
      detailsBlock,
      customNote?.trim() ? `\n💬 Message client : ${customNote.trim()}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const emailSubject = `Demande produit : ${prod.nom} (Réf. ${prod.reference || prod.id}) — Qté ${qty}`;
    const emailBody = [
      `Bonjour l'équipe DIARRA ENERGIE & BUSINESS,`,
      '',
      `Je souhaite obtenir des informations / commander cet équipement directement auprès de votre administration :`,
      '',
      detailsBlock,
      customNote?.trim() ? `\nMessage complémentaire :\n${customNote.trim()}` : '',
      '',
      `Merci de me recontacter rapidement.`
    ]
      .filter(Boolean)
      .join('\n');

    return {
      imageUrlAbsolue,
      specsSummary,
      whatsappText,
      whatsappUrl: `https://wa.me/${originPhone}?text=${encodeURIComponent(whatsappText)}`,
      emailSubject,
      emailBody,
      mailtoUrl: buildGmailComposeUrl(
        'abdou@diarraenergiebtp.com',
        emailSubject,
        emailBody
      )
    };
  };

  const buildProductSnapshot = (
    prod?: Product | null,
    quantity: number = 1,
    canal?: ContactChannel
  ): ProductInquirySnapshot | undefined => {
    if (!prod) return undefined;
    return {
      id: prod.id,
      nom: prod.nom,
      reference: prod.reference,
      categorie: prod.categorie,
      sousCategorie: prod.sousCategorie,
      descriptionCourte: prod.descriptionCourte,
      prixFCFA: prod.prixFCFA,
      image: prod.imagePrincipale,
      imageUrlAbsolue: resolveProductImageUrl(prod.imagePrincipale),
      galerie: prod.galerie,
      quantiteSouhaitee: Math.max(1, quantity || 1),
      specs: prod.specs,
      canalContact: canal
    };
  };

  const sendProductInquiryToAdmin = (params: {
    canal: ContactChannel;
    product?: Product | null;
    quantity?: number;
    message?: string;
    clientNom?: string;
    clientEmail?: string;
    clientTelephone?: string;
    clientVille?: string;
    pageSource?: string;
  }): ClientDiscussion => {
    const prodToAttach = params.product !== undefined ? params.product : activeDiscussionProduct;
    const qty = Math.max(1, params.quantity || discussionQuantity || 1);
    const nowFormatted = new Date().toISOString().replace('T', ' ').slice(0, 16);

    const senderNom =
      params.clientNom?.trim() ||
      currentClient?.nomComplet ||
      'Client Visiteur';
    const senderEmail =
      params.clientEmail?.trim() ||
      currentClient?.email ||
      '';
    const senderTel =
      params.clientTelephone?.trim() ||
      currentClient?.telephone ||
      '';
    const senderVille =
      params.clientVille?.trim() ||
      currentClient?.ville ||
      selectedCountry ||
      'Sénégal';

    const canalLabel =
      params.canal === 'whatsapp'
        ? 'WhatsApp (+86 138 1314 2896)'
        : params.canal === 'email'
        ? 'Email (abdou@diarraenergiebtp.com)'
        : 'Messagerie En Ligne';

    const defaultText = prodToAttach
      ? `[Demande via ${canalLabel}] Produit : ${prodToAttach.nom} (Réf. ${prodToAttach.reference}) · Qté : ${qty}.${
          params.message?.trim() ? ` Message : ${params.message.trim()}` : ''
        }`
      : params.message?.trim() || `[Contact via ${canalLabel}] Demande d'information client.`;

    const snapshot = buildProductSnapshot(prodToAttach, qty, params.canal);
    const discId = `disc-${Date.now()}`;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'client',
      senderName: senderNom,
      senderEmail: senderEmail || undefined,
      senderPhone: senderTel || undefined,
      canalContact: params.canal,
      texte: defaultText,
      date: nowFormatted,
      produitId: prodToAttach?.id,
      produitNom: prodToAttach?.nom,
      produitImage: prodToAttach?.imagePrincipale
    };

    const newDisc: ClientDiscussion = {
      id: discId,
      clientId: currentClient?.id || `guest-${Date.now()}`,
      clientNom: senderNom,
      clientEmail: senderEmail || 'Visiteur sans email',
      clientTelephone: senderTel || undefined,
      clientVille: senderVille,
      canalContact: params.canal,
      pageSource: params.pageSource || `Page ${APP_VIEW_LABELS[activeTab] || activeTab}`,
      produitReference: snapshot,
      dernierMessage: defaultText,
      dateDernierMessage: nowFormatted,
      nbNonLusAdmin: 1,
      nbNonLusClient: 0,
      messages: [newMsg]
    };

    setDiscussions((prev) => {
      // If authenticated client already has an existing thread for the SAME product, append; otherwise create/update clearly
      if (currentClient) {
        const idx = prev.findIndex(
          (d) =>
            (d.clientId === currentClient.id ||
              (currentClient.email && d.clientEmail.toLowerCase() === currentClient.email.toLowerCase())) &&
            (!prodToAttach || d.produitReference?.id === prodToAttach.id)
        );
        if (idx >= 0) {
          const existing = prev[idx];
          const updatedDisc: ClientDiscussion = {
            ...existing,
            canalContact: params.canal,
            clientTelephone: senderTel || existing.clientTelephone,
            clientVille: senderVille || existing.clientVille,
            pageSource: params.pageSource || existing.pageSource,
            produitReference: snapshot || existing.produitReference,
            dernierMessage: defaultText,
            dateDernierMessage: nowFormatted,
            nbNonLusAdmin: (existing.nbNonLusAdmin || 0) + 1,
            nbNonLusClient: 0,
            messages: [...existing.messages, newMsg]
          };
          const updated = [...prev];
          updated[idx] = updatedDisc;
          return updated;
        }
      }
      return [newDisc, ...prev];
    });

    try {
      playPaymentChime();
    } catch {
      // ignore if audio not initialized
    }

    showToast(
      prodToAttach
        ? `Toutes les informations de "${prodToAttach.nom}" (avec image) ont été transmises à l'Admin via ${canalLabel}.`
        : `Votre message a été transmis à l'Administration via ${canalLabel}.`
    );

    return newDisc;
  };

  const openWhatsAppChat = (product?: Product, customMsg?: string, quantity: number = 1) => {
    const prodToUse = product || activeDiscussionProduct;
    const payload = buildProductContactPayload(prodToUse, quantity, customMsg);
    sendProductInquiryToAdmin({
      canal: 'whatsapp',
      product: prodToUse,
      quantity,
      message: customMsg
    });
    const link = document.createElement('a');
    link.href = payload.whatsappUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openDiscussionModal = (product?: Product, quantity: number = 1) => {
    if (product) {
      setActiveDiscussionProduct(product);
    }
    setDiscussionQuantity(Math.max(1, quantity || 1));
    // Propose the 3 direct contact channels: WhatsApp, Email, and En ligne
    setIsDiscussionChoiceOpen(true);
  };

  const closeDiscussionChoice = () => {
    setIsDiscussionChoiceOpen(false);
  };

  const openOnlineChatModal = (product?: Product) => {
    const prod = product || activeDiscussionProduct;
    if (prod) {
      setActiveDiscussionProduct(prod);
    }
    setIsDiscussionChoiceOpen(false);

    if (isAdminAuthenticated) {
      showToast("Session Administrateur active : consultez l'onglet Discussions Clients dans le panneau Admin.");
      setActiveTab('admin');
      return;
    }

    setIsDiscussionModalOpen(true);
  };

  const closeDiscussionModal = () => {
    setIsDiscussionModalOpen(false);
    setIsDiscussionPending(false);
  };

  const sendMessageAsClient = (
    clientId: string,
    texte: string,
    produit?: Product,
    pageSource?: string,
    discussionId?: string
  ) => {
    if (!texte.trim()) return;

    const prodToAttach = produit || activeDiscussionProduct || undefined;
    const nowFormatted = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const snapshot = buildProductSnapshot(prodToAttach, discussionQuantity, 'en_ligne');

    if (!currentClient) {
      sendProductInquiryToAdmin({
        canal: 'en_ligne',
        product: prodToAttach,
        quantity: discussionQuantity,
        message: texte.trim(),
        pageSource
      });
      return;
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'client',
      senderName: currentClient.nomComplet,
      senderEmail: currentClient.email,
      senderPhone: currentClient.telephone,
      canalContact: 'en_ligne',
      texte: texte.trim(),
      date: nowFormatted,
      produitId: prodToAttach?.id,
      produitNom: prodToAttach?.nom,
      produitImage: prodToAttach?.imagePrincipale
    };

    setDiscussions((prev) => {
      const idx = prev.findIndex(
        (d) =>
          (discussionId && d.id === discussionId) ||
          d.clientId === clientId ||
          (currentClient.email && d.clientEmail.toLowerCase() === currentClient.email.toLowerCase())
      );

      if (idx >= 0) {
        const existing = prev[idx];
        const updatedDisc: ClientDiscussion = {
          ...existing,
          canalContact: 'en_ligne',
          dernierMessage: texte.trim(),
          dateDernierMessage: nowFormatted,
          nbNonLusAdmin: (existing.nbNonLusAdmin || 0) + 1,
          nbNonLusClient: 0,
          pageSource: pageSource || existing.pageSource || (`Page ${APP_VIEW_LABELS[activeTab] || activeTab}`),
          produitReference: snapshot || existing.produitReference,
          messages: [...existing.messages, newMsg]
        };
        const updated = [...prev];
        updated[idx] = updatedDisc;
        return updated;
      } else {
        const newDisc: ClientDiscussion = {
          id: discussionId || `disc-${Date.now()}`,
          clientId: currentClient.id,
          clientNom: currentClient.nomComplet,
          clientEmail: currentClient.email,
          clientTelephone: currentClient.telephone,
          clientVille: currentClient.ville,
          canalContact: 'en_ligne',
          pageSource: pageSource || (`Page ${APP_VIEW_LABELS[activeTab] || activeTab}`),
          produitReference: snapshot,
          dernierMessage: texte.trim(),
          dateDernierMessage: nowFormatted,
          nbNonLusAdmin: 1,
          nbNonLusClient: 0,
          messages: [newMsg]
        };
        return [newDisc, ...prev];
      }
    });

    try {
      playPaymentChime();
    } catch {
      // ignore
    }
    showToast("Votre message et la fiche produit complète ont été transmis à l'Administration DIARRA ENERGIE.");
  };

  const sendMessageAsAdmin = (discussionId: string, texte: string) => {
    if (!texte.trim()) return;

    const nowFormatted = new Date().toISOString().replace('T', ' ').slice(0, 16);
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'admin',
      senderName: 'Service Client DIARRA ENERGIE (Admin)',
      texte: texte.trim(),
      date: nowFormatted
    };

    setDiscussions((prev) =>
      prev.map((disc) => {
        if (disc.id === discussionId) {
          return {
            ...disc,
            dernierMessage: texte.trim(),
            dateDernierMessage: nowFormatted,
            nbNonLusClient: (disc.nbNonLusClient || 0) + 1,
            nbNonLusAdmin: 0,
            messages: [...disc.messages, newMsg]
          };
        }
        return disc;
      })
    );

    showToast('Réponse envoyée au client.');
  };

  const markDiscussionAsReadByAdmin = useCallback((discussionId: string) => {
    setDiscussions((prev) => {
      const target = prev.find((d) => d.id === discussionId);
      if (!target || target.nbNonLusAdmin === 0) return prev;
      return prev.map((disc) =>
        disc.id === discussionId
          ? { ...disc, nbNonLusAdmin: 0 }
          : disc
      );
    });
  }, []);

  const markDiscussionAsReadByClient = useCallback((discussionId: string) => {
    setDiscussions((prev) => {
      const target = prev.find((d) => d.id === discussionId);
      if (!target || target.nbNonLusClient === 0) return prev;
      return prev.map((disc) =>
        disc.id === discussionId
          ? { ...disc, nbNonLusClient: 0 }
          : disc
      );
    });
  }, []);

  // Discussions strictly filtered for the current client (memoized for reference stability)
  const clientDiscussions = useMemo(() => {
    return currentClient
      ? discussions.filter(
          (d) =>
            d.clientId === currentClient.id ||
            (currentClient.email && d.clientEmail?.toLowerCase() === currentClient.email.toLowerCase())
        )
      : [];
  }, [currentClient, discussions]);

  // Social & Quick Connect Methods (Google, Facebook, Email direct)
  const loginWithGoogle = (
    customEmail?: string,
    customName?: string,
    rememberMe: boolean = true,
    customPassword?: string
  ): boolean => {
    if (isAdminAuthenticated) {
      showToast("Session Administrateur active.");
      return false;
    }

    const email = (customEmail || 'morsangare@gmail.com').trim().toLowerCase();
    const cleanPass = customPassword ? customPassword.trim() : '';

    if (cleanPass && cleanPass.length < 8) {
      showToast("Le mot de passe Google doit comporter au moins 8 caractères.");
      return false;
    }

    const nomComplet = customName || (email.includes('morsangare') ? 'Mor Sangaré' : 'Amadou Diallo');
    const parts = nomComplet.split(' ');
    const prenom = parts[0] || 'Client';
    const nom = parts.slice(1).join(' ') || 'Google';

    const existing = clients.find((c) => c.email.toLowerCase() === email);
    let activeClient: ClientAccount;

    if (existing) {
      // If user supplied a password, verify that it matches this account's password
      if (cleanPass && existing.motDePasse && existing.motDePasse !== cleanPass) {
        showToast("Mot de passe incorrect pour cette adresse email client.");
        return false;
      }
      activeClient = existing;
      setCurrentClient(existing);
    } else {
      activeClient = {
        id: `cli-google-${Date.now()}`,
        nom,
        prenom,
        nomComplet: `${prenom} ${nom} (Google)`,
        email,
        telephone: '+86 138 1314 2896',
        ville: 'Dakar',
        pays: selectedCountry || 'Sénégal',
        typeClient: 'particulier',
        dateInscription: new Date().toISOString().slice(0, 10),
        motDePasse: cleanPass || 'GoogleSolar2026!'
      };
      setClients((prev) => [activeClient, ...prev]);
      setCurrentClient(activeClient);
    }

    if (rememberMe) {
      try {
        localStorage.setItem('deb_remember_client_id', activeClient.id);
        localStorage.setItem('deb_saved_client_email', activeClient.email);
      } catch {}
    }

    // Load this client's isolated personal cart
    try {
      const clientCartKey = `deb_cart_${activeClient.id}`;
      const savedCart = localStorage.getItem(clientCartKey);
      setCart(savedCart ? JSON.parse(savedCart) : []);
    } catch {
      setCart([]);
    }

    setIsAuthModalOpen(false);
    showToast(`Connexion réussie avec votre compte (${email}) !`);
    if (activeDiscussionProduct || isDiscussionPending) {
      setIsDiscussionModalOpen(true);
      setIsDiscussionPending(false);
    }
    return true;
  };

  const loginWithFacebook = (
    customEmail?: string,
    customName?: string,
    rememberMe: boolean = true,
    customPassword?: string
  ): boolean => {
    if (isAdminAuthenticated) {
      showToast("Session Administrateur active.");
      return false;
    }

    const email = (customEmail || 'mariama.sarr@facebook.com').trim().toLowerCase();
    const cleanPass = customPassword ? customPassword.trim() : '';

    if (cleanPass && cleanPass.length < 8) {
      showToast("Le mot de passe Facebook doit comporter au moins 8 caractères.");
      return false;
    }

    const nomComplet = customName || 'Mariama Sarr';
    const parts = nomComplet.split(' ');
    const prenom = parts[0] || 'Client';
    const nom = parts.slice(1).join(' ') || 'Facebook';

    const existing = clients.find((c) => c.email.toLowerCase() === email);
    let activeClient: ClientAccount;

    if (existing) {
      // If user supplied a password, verify that it matches this account's password
      if (cleanPass && existing.motDePasse && existing.motDePasse !== cleanPass) {
        showToast("Mot de passe incorrect pour cette adresse email client.");
        return false;
      }
      activeClient = existing;
      setCurrentClient(existing);
    } else {
      activeClient = {
        id: `cli-fb-${Date.now()}`,
        nom,
        prenom,
        nomComplet: `${prenom} ${nom} (Facebook)`,
        email,
        telephone: '+221 78 440 60 80',
        ville: 'Dakar',
        pays: selectedCountry || 'Sénégal',
        typeClient: 'particulier',
        dateInscription: new Date().toISOString().slice(0, 10),
        motDePasse: cleanPass || 'FacebookSolar2026!'
      };
      setClients((prev) => [activeClient, ...prev]);
      setCurrentClient(activeClient);
    }

    if (rememberMe) {
      try {
        localStorage.setItem('deb_remember_client_id', activeClient.id);
        localStorage.setItem('deb_saved_client_email', activeClient.email);
      } catch {}
    }

    // Load this client's isolated personal cart
    try {
      const clientCartKey = `deb_cart_${activeClient.id}`;
      const savedCart = localStorage.getItem(clientCartKey);
      setCart(savedCart ? JSON.parse(savedCart) : []);
    } catch {
      setCart([]);
    }

    setIsAuthModalOpen(false);
    showToast(`Connexion réussie avec votre compte Facebook (${email}) !`);
    if (activeDiscussionProduct || isDiscussionPending) {
      setIsDiscussionModalOpen(true);
      setIsDiscussionPending(false);
    }
    return true;
  };

  const loginWithEmailQuick = (emailInput: string): boolean => {
    if (isAdminAuthenticated) {
      showToast("Session Administrateur active.");
      return false;
    }
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      showToast('Veuillez saisir une adresse email valide.');
      return false;
    }
    const existing = clients.find((c) => c.email.toLowerCase() === cleanEmail);
    if (existing) {
      setCurrentClient(existing);
      try {
        const clientCartKey = `deb_cart_${existing.id}`;
        const savedCart = localStorage.getItem(clientCartKey);
        setCart(savedCart ? JSON.parse(savedCart) : []);
      } catch {
        setCart([]);
      }
      showToast(`Bienvenue, ${existing.prenom} ${existing.nom} !`);
    } else {
      const prefix = cleanEmail.split('@')[0];
      const capitalized = prefix.charAt(0).toUpperCase() + prefix.slice(1);
      const newClient: ClientAccount = {
        id: `cli-${Date.now()}`,
        nom: 'Client',
        prenom: capitalized,
        nomComplet: `${capitalized} (Email)`,
        email: cleanEmail,
        telephone: '+221 77 123 00 00',
        ville: 'Dakar',
        pays: selectedCountry || 'Sénégal',
        typeClient: 'particulier',
        dateInscription: new Date().toISOString().slice(0, 10),
        motDePasse: 'ClientPass2026!'
      };
      setClients((prev) => [newClient, ...prev]);
      setCurrentClient(newClient);
      setCart([]);
      showToast(`Compte créé pour ${cleanEmail}.`);
    }
    setIsAuthModalOpen(false);
    if (activeDiscussionProduct || isDiscussionPending) {
      setIsDiscussionModalOpen(true);
      setIsDiscussionPending(false);
    }
    return true;
  };

  // 2.8 Client Favorites / Liked Products (Isolated per client + merged from guest)
  const [guestFavorites, setGuestFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('deb_favorites_guest');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_favorites_guest', JSON.stringify(guestFavorites));
    } catch {
      // ignore
    }
  }, [guestFavorites]);

  const favorites = useMemo<string[]>(() => {
    if (currentClient) {
      if (Array.isArray(currentClient.favoris)) {
        return currentClient.favoris;
      }
      try {
        const saved = localStorage.getItem(`deb_favorites_${currentClient.id}`);
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return guestFavorites;
  }, [currentClient, guestFavorites]);

  const favoriteProducts = useMemo<Product[]>(() => {
    return products.filter((p) => favorites.includes(p.id));
  }, [products, favorites]);

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (product: Product) => {
      if (isAdminAuthenticated) {
        showToast("Session Administrateur active : basculez en mode client pour gérer vos favoris.");
        return;
      }

      if (currentClient) {
        const existingFavs = Array.isArray(currentClient.favoris)
          ? currentClient.favoris
          : favorites;
        const alreadyFav = existingFavs.includes(product.id);
        const nextFavs = alreadyFav
          ? existingFavs.filter((id) => id !== product.id)
          : [product.id, ...existingFavs];

        const updatedClient: ClientAccount = {
          ...currentClient,
          favoris: nextFavs
        };
        setCurrentClient(updatedClient);
        setClients((prev) =>
          prev.map((c) => (c.id === updatedClient.id ? updatedClient : c))
        );
        try {
          localStorage.setItem(`deb_favorites_${currentClient.id}`, JSON.stringify(nextFavs));
        } catch {
          // ignore
        }
        showToast(
          alreadyFav
            ? `Retiré de vos favoris : ${product.nom}`
            : `Ajouté à vos produits aimés ❤️ : ${product.nom}`
        );
      } else {
        setGuestFavorites((prev) => {
          const alreadyFav = prev.includes(product.id);
          const next = alreadyFav
            ? prev.filter((id) => id !== product.id)
            : [product.id, ...prev];
          showToast(
            alreadyFav
              ? `Retiré de vos favoris : ${product.nom}`
              : `Ajouté à vos produits aimés ❤️ : ${product.nom}`
          );
          return next;
        });
      }
    },
    [currentClient, favorites, isAdminAuthenticated]
  );

  const updateClientProfile = (updates: {
    prenom?: string;
    nom?: string;
    telephone?: string;
    ville?: string;
    pays?: TargetCountry;
    adresse?: string;
    typeClient?: 'particulier' | 'entreprise' | 'collectivite';
    raisonSociale?: string;
  }) => {
    if (!currentClient) return;
    const nextPrenom = updates.prenom !== undefined ? updates.prenom.trim() : currentClient.prenom;
    const nextNom = updates.nom !== undefined ? updates.nom.trim() : currentClient.nom;
    const nextClient: ClientAccount = {
      ...currentClient,
      prenom: nextPrenom || currentClient.prenom,
      nom: nextNom || currentClient.nom,
      nomComplet: `${nextPrenom || currentClient.prenom} ${nextNom || currentClient.nom}`.trim(),
      telephone: updates.telephone !== undefined ? updates.telephone.trim() : currentClient.telephone,
      ville: updates.ville !== undefined ? updates.ville.trim() : currentClient.ville,
      pays: updates.pays !== undefined ? updates.pays : currentClient.pays,
      adresse: updates.adresse !== undefined ? updates.adresse.trim() : currentClient.adresse,
      typeClient: updates.typeClient !== undefined ? updates.typeClient : currentClient.typeClient,
      raisonSociale:
        updates.raisonSociale !== undefined
          ? updates.raisonSociale.trim() || undefined
          : currentClient.raisonSociale
    };

    setCurrentClient(nextClient);
    setClients((prev) => prev.map((c) => (c.id === nextClient.id ? nextClient : c)));
    showToast('Vos paramètres de profil et adresse ont été enregistrés.');
  };

  const changeClientPassword = (
    currentPassword: string,
    newPassword: string
  ): { ok: boolean; error?: string } => {
    if (!currentClient) {
      return { ok: false, error: 'Aucun compte client connecté.' };
    }
    const cleanNew = newPassword.trim();
    if (cleanNew.length < 8) {
      return { ok: false, error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' };
    }
    if (currentClient.motDePasse && currentClient.authProvider !== 'google' && currentClient.authProvider !== 'facebook' && currentClient.authProvider !== 'twitter') {
      if (currentPassword.trim() !== currentClient.motDePasse) {
        return { ok: false, error: 'Le mot de passe actuel est incorrect.' };
      }
    } else if (currentClient.motDePasse && currentPassword.trim() && currentPassword.trim() !== currentClient.motDePasse) {
      return { ok: false, error: 'Le mot de passe actuel saisi ne correspond pas.' };
    }

    const updated: ClientAccount = {
      ...currentClient,
      motDePasse: cleanNew
    };
    setCurrentClient(updated);
    setClients((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    showToast('Votre mot de passe a été modifié avec succès.');
    return { ok: true };
  };

  const syncOAuthClientSession = useCallback(
    (oauthUser: {
      provider: 'google' | 'facebook' | 'twitter';
      oidcSub: string;
      email?: string;
      name?: string;
      firstName?: string;
      lastName?: string;
      avatarUrl?: string;
      emailVerified?: boolean;
      protocol?: string;
    }): ClientAccount => {
      const normalizedEmail = (
        oauthUser.email ||
        `${oauthUser.provider}_${oauthUser.oidcSub}@oauth.diarraenergie.local`
      )
        .trim()
        .toLowerCase();

      const existing = clients.find(
        (c) =>
          (c.oidcSub && c.oidcSub === oauthUser.oidcSub && c.authProvider === oauthUser.provider) ||
          c.email.toLowerCase() === normalizedEmail
      );

      let activeClient: ClientAccount;
      if (existing) {
        const mergedFavs = Array.from(
          new Set([...(existing.favoris || []), ...guestFavorites])
        );
        activeClient = {
          ...existing,
          authProvider: oauthUser.provider,
          authProtocol: oauthUser.protocol || 'OAuth 2.0 + OpenID Connect (OIDC)',
          oidcSub: oauthUser.oidcSub,
          avatarUrl: oauthUser.avatarUrl || existing.avatarUrl,
          emailVerified: oauthUser.emailVerified ?? existing.emailVerified,
          favoris: mergedFavs
        };
        setClients((prev) =>
          prev.map((c) => (c.id === activeClient.id ? activeClient : c))
        );
      } else {
        const firstName = oauthUser.firstName || oauthUser.name?.split(' ')[0] || 'Client';
        const lastName =
          oauthUser.lastName ||
          oauthUser.name?.split(' ').slice(1).join(' ') ||
          oauthUser.provider.toUpperCase();
        activeClient = {
          id: `cli-${oauthUser.provider}-${Date.now()}`,
          nom: lastName,
          prenom: firstName,
          nomComplet: oauthUser.name || `${firstName} ${lastName}`,
          email: normalizedEmail,
          telephone: '',
          ville: 'Dakar',
          pays: selectedCountry || 'Sénégal',
          adresse: '',
          typeClient: 'particulier',
          dateInscription: new Date().toISOString().slice(0, 10),
          favoris: [...guestFavorites],
          authProvider: oauthUser.provider,
          authProtocol: oauthUser.protocol || 'OAuth 2.0 + OpenID Connect (OIDC)',
          oidcSub: oauthUser.oidcSub,
          avatarUrl: oauthUser.avatarUrl,
          emailVerified: oauthUser.emailVerified
        };
        setClients((prev) => [activeClient, ...prev]);
      }

      if (guestFavorites.length > 0) {
        setGuestFavorites([]);
      }
      setCurrentClient(activeClient);
      try {
        localStorage.setItem('deb_remember_client_id', activeClient.id);
        localStorage.setItem('deb_saved_client_email', activeClient.email);
        localStorage.setItem(
          `deb_favorites_${activeClient.id}`,
          JSON.stringify(activeClient.favoris || [])
        );
      } catch {
        // ignore
      }
      setIsAuthModalOpen(false);
      if (activeDiscussionProduct || isDiscussionPending) {
        setIsDiscussionModalOpen(true);
        setIsDiscussionPending(false);
      }
      return activeClient;
    },
    [clients, guestFavorites, selectedCountry, activeDiscussionProduct, isDiscussionPending]
  );

  // Hydrate server OAuth 2.0 / OIDC session cookie if present on mount
  useEffect(() => {
    if (isAdminAuthenticated) return;
    fetch('/api/auth/status', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.connected && data?.user) {
          if (
            !currentClient ||
            currentClient.oidcSub !== data.user.oidcSub ||
            currentClient.authProvider !== data.user.provider
          ) {
            syncOAuthClientSession(data.user);
          }
        }
      })
      .catch(() => {
        // Ignore when offline
      });
  }, []);

  const logoutClient = () => {
    const prevName = currentClient ? `${currentClient.prenom} ${currentClient.nom}` : '';
    setCurrentClient(null);
    try {
      localStorage.removeItem('deb_current_client');
      localStorage.removeItem('deb_remember_client_id');
      const guestCart = localStorage.getItem('deb_cart_guest');
      setCart(guestCart ? JSON.parse(guestCart) : []);
    } catch {
      setCart([]);
    }
    fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include'
    }).catch(() => {
      // ignore
    });
    showToast(prevName ? `Déconnexion réussie (${prevName}).` : 'Session client fermée.');
  };

  const switchClient = (clientId: string) => {
    if (isAdminAuthenticated) {
      showToast("Accès restreint en session Administrateur.");
      return;
    }
    const target = clients.find((c) => c.id === clientId);
    if (target) {
      setCurrentClient(target);
      try {
        const savedCart = localStorage.getItem(`deb_cart_${target.id}`);
        setCart(savedCart ? JSON.parse(savedCart) : []);
      } catch {
        setCart([]);
      }
      showToast(`Compte basculé vers : ${target.prenom} ${target.nom} (${target.ville})`);
    }
  };

  // 3. Cart state - Strictly isolated per client ("chaque client a son propre panier")
  const activeCartClientIdRef = useRef<string>(currentClient ? currentClient.id : 'guest');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const activeClientId = currentClient ? currentClient.id : 'guest';
      const key = `deb_cart_${activeClientId}`;
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
      return [];
    } catch {
      return [];
    }
  });

  // Load client-specific cart whenever the active client changes
  useEffect(() => {
    const nextClientId = currentClient ? currentClient.id : 'guest';
    if (activeCartClientIdRef.current !== nextClientId) {
      // 1. Persist previous client's cart state
      try {
        localStorage.setItem(`deb_cart_${activeCartClientIdRef.current}`, JSON.stringify(cart));
      } catch (e) {
        console.warn('Storage cart save before switch error', e);
      }

      // 2. Load the next client's cart
      try {
        const saved = localStorage.getItem(`deb_cart_${nextClientId}`);
        const parsed = saved ? JSON.parse(saved) : [];
        setCart(parsed);
      } catch {
        setCart([]);
      }

      // 3. Update the active client ID ref
      activeCartClientIdRef.current = nextClientId;
    }
  }, [currentClient]);

  // Persist cart changes strictly to the active client's isolated storage
  useEffect(() => {
    const activeClientId = currentClient ? currentClient.id : 'guest';
    if (activeCartClientIdRef.current === activeClientId) {
      try {
        localStorage.setItem(`deb_cart_${activeClientId}`, JSON.stringify(cart));
      } catch (e) {
        console.warn('Storage cart error', e);
      }
    }
  }, [cart, currentClient]);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`« ${product.nom} » ajouté au panier (${quantity}x)`);
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
    showToast('Article retiré du panier');
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotalFCFA = cart.reduce(
    (sum, item) => sum + item.product.prixFCFA * item.quantity,
    0
  );

  // 4. Orders state - Total orders in database (visible to Admin)
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('deb_orders');
      if (saved) return JSON.parse(saved);
      return INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_orders', JSON.stringify(orders));
    } catch (e) {
      console.warn('Storage orders error', e);
    }
  }, [orders]);

  // Client-isolated orders: Client A ONLY sees Client A's orders, Client B ONLY sees Client B's orders!
  const clientOrders = useMemo(() => {
    return currentClient
      ? orders.filter(
          (o) =>
            o.clientId === currentClient.id ||
            (o.client.email && o.client.email.toLowerCase() === currentClient.email.toLowerCase())
        )
      : [];
  }, [currentClient, orders]);

  const playPaymentChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, now); // D5
      osc1.frequency.setValueAtTime(880, now + 0.12); // A5
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(440, now);
      osc2.frequency.setValueAtTime(659.25, now + 0.12);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.45);
      osc2.stop(now + 0.45);
    } catch {
      // Audio context may be restricted by browser policy prior to interaction
    }
  };

  // Real-time Payment & Mobile Money Admin Alerts State
  const [paymentAlerts, setPaymentAlerts] = useState<PaymentAdminAlert[]>(() => {
    try {
      const saved = localStorage.getItem('deb_payment_alerts');
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'pay-alert-init-1',
          orderId: 'ord-init-client-a',
          numeroCommande: 'DEB-CMD-2026-0842',
          clientNom: 'Amadou Diallo',
          clientTelephone: '+221 77 555 12 34',
          clientEmail: 'amadou.diallo@teranga-solar.sn',
          moyenPaiement: 'wave',
          montantFCFA: 905000,
          referenceTransaction: 'WV-2026-99410-SN',
          datePaiement: '2026-10-10 14:22',
          statut: 'traite',
          smsEnvoye: true,
          smsDestinataire: '+86 138 1314 2896 (Direction & Caisse)',
          smsContenu: '[DIARRA ENERGIE] Paiement Wave reçu : 905 000 FCFA de Amadou Diallo (+221 77 555 12 34). Réf Tx: WV-2026-99410-SN. Commande DEB-CMD-2026-0842.'
        },
        {
          id: 'pay-alert-init-2',
          orderId: 'ord-init-client-b',
          numeroCommande: 'DEB-CMD-2026-0915',
          clientNom: 'Fatou Sall',
          clientTelephone: '+221 78 444 88 99',
          clientEmail: 'fatou.sall@gmail.com',
          moyenPaiement: 'orange_money',
          montantFCFA: 395000,
          referenceTransaction: 'OM-SN-772190-DKR',
          datePaiement: '2026-10-12 11:32',
          statut: 'non_lu',
          smsEnvoye: true,
          smsDestinataire: '+86 138 1314 2896 (Direction & Caisse)',
          smsContenu: '[DIARRA ENERGIE] Paiement Orange Money reçu : 395 000 FCFA de Fatou Sall (+221 78 444 88 99). Réf Tx: OM-SN-772190-DKR. Commande DEB-CMD-2026-0915.'
        }
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_payment_alerts', JSON.stringify(paymentAlerts));
    } catch (e) {
      console.warn('Storage payment alerts error', e);
    }
  }, [paymentAlerts]);

  const unreadPaymentAlertsCount = useMemo(() => {
    return paymentAlerts.filter((a) => a.statut === 'non_lu').length;
  }, [paymentAlerts]);

  // Real-time alert when a customer is trying to pay (wants to pay)
  const notifyAdminPaymentIntent = (intentData: Omit<PaymentAdminAlert, 'id' | 'datePaiement' | 'statut' | 'kind'>): PaymentAdminAlert => {
    const newAlert: PaymentAdminAlert = {
      ...intentData,
      id: `pay-intent-${Date.now()}`,
      kind: 'intention_paiement',
      datePaiement: new Date().toISOString().replace('T', ' ').slice(0, 16),
      statut: 'non_lu',
      smsEnvoye: true,
      smsDestinataire: intentData.smsDestinataire || '+86 138 1314 2896 (Direction & Caisse)',
      smsContenu: intentData.smsContenu || `[DIARRA ENERGIE] ALERTE ACHAT : Le client ${intentData.clientNom} (${intentData.clientTelephone}) veut payer ses achats pour ${intentData.montantFCFA.toLocaleString('fr-FR')} FCFA via ${intentData.moyenPaiement.toUpperCase().replace('_', ' ')}.`
    };

    setPaymentAlerts((prev) => [newAlert, ...prev]);
    playPaymentChime();
    showToast(`🔔 ALERTE ADMIN : Le client ${intentData.clientNom} veut payer ses achats (${intentData.montantFCFA.toLocaleString('fr-FR')} FCFA via ${intentData.moyenPaiement.toUpperCase().replace('_', ' ')}). Direction notifiée !`);
    return newAlert;
  };

  const notifyAdminNewPayment = (alertData: Omit<PaymentAdminAlert, 'id' | 'datePaiement' | 'statut'>): PaymentAdminAlert => {
    const newAlert: PaymentAdminAlert = {
      ...alertData,
      id: `pay-alert-${Date.now()}`,
      kind: 'paiement_confirme',
      datePaiement: new Date().toISOString().replace('T', ' ').slice(0, 16),
      statut: 'non_lu'
    };

    setPaymentAlerts((prev) => [newAlert, ...prev]);
    playPaymentChime();
    showToast(`🔔 ALERTE PAIEMENT CONFIRMÉ : Règlement de ${alertData.montantFCFA.toLocaleString('fr-FR')} FCFA validé. Administration notifiée en ligne & par SMS.`);
    return newAlert;
  };

  const markPaymentAlertAsRead = (alertId: string) => {
    setPaymentAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, statut: 'traite' } : a))
    );
  };

  const clearAllPaymentAlerts = () => {
    setPaymentAlerts([]);
    showToast('Journal des alertes de paiement vidé.');
  };

  const createOrder = (orderData: Omit<Order, 'id' | 'numeroCommande' | 'dateCreation' | 'statutCommande'> & { statutPaiement?: 'en_attente' | 'paye' | 'en_cours_de_validation' }): Order => {
    const timestamp = Date.now().toString().slice(-4);
    const clientId = currentClient?.id || orderData.clientId || 'cli-guest';
    const isPaymentConfirmed = orderData.statutPaiement === 'paye' || orderData.moyenPaiement === 'paytech' || orderData.moyenPaiement === 'wave' || orderData.moyenPaiement === 'orange_money';
    const newOrder: Order = {
      ...orderData,
      id: `ord-${Date.now()}`,
      clientId,
      numeroCommande: `DEB-CMD-2026-${timestamp}`,
      dateCreation: new Date().toISOString().replace('T', ' ').slice(0, 16),
      statutCommande: 'confirmee',
      statutPaiement: orderData.statutPaiement || (isPaymentConfirmed ? 'paye' : 'en_cours_de_validation'),
      datePaiementEffectif: isPaymentConfirmed ? new Date().toISOString().replace('T', ' ').slice(0, 16) : undefined
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`Commande ${newOrder.numeroCommande} enregistrée avec succès !`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, statutCommande: status } : ord))
    );
    showToast(`Statut de commande actualisé : ${status}`);
  };

  // 4. Quotes state
  const [quotes, setQuotes] = useState<QuoteRequest[]>(() => {
    try {
      const saved = localStorage.getItem('deb_quotes');
      if (saved) return JSON.parse(saved);
      return [
        {
          id: 'quote-init-1',
          numeroDevis: 'DEB-DEV-2026-0319',
          dateCreation: '2026-10-07 10:15',
          demandeur: {
            nomComplet: 'Mme Aïcha Bio',
            entreprise: 'Commune de Parakou — Direction Technique',
            typeEntite: 'collectivite',
            email: 'services.techniques@parakou.bj',
            telephone: '+229 97 45 88 12',
            whatsapp: '+229 97 45 88 12',
            paysProjet: 'Bénin',
            villeProjet: 'Parakou',
            lieuDit: 'Avenue de la Préfecture'
          },
          projet: {
            typeProjet: 'eclairage-solaire',
            intitule: 'Projet Éclairage Public Solaire Boulevard Central (60 mâts 8m)',
            datePrevisionnelle: 'Décembre 2026',
            quantiteEstimee: 60,
            descriptionBesoin: 'Installation de 60 lampadaires solaires monoblocs 100W avec candélabres octogonaux 8m et massifs de béton pour sécuriser le tronçon urbain.',
            eclairageData: {
              longueurVoieKm: 2.4,
              largeurVoieM: 12,
              hauteurMatSouhaiteeM: 8,
              typeVoirie: 'boulevard'
            }
          },
          estimationEstimeeFCFA: 26400000,
          statut: 'en_etude'
        }
      ];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_quotes', JSON.stringify(quotes));
    } catch (e) {
      console.warn('Storage quotes error', e);
    }
  }, [quotes]);

  const createQuote = (quoteData: Omit<QuoteRequest, 'id' | 'numeroDevis' | 'dateCreation' | 'statut'>): QuoteRequest => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newQuote: QuoteRequest = {
      ...quoteData,
      id: `dev-${Date.now()}`,
      numeroDevis: `DEB-DEV-2026-${randomSuffix}`,
      dateCreation: new Date().toISOString().replace('T', ' ').slice(0, 16),
      statut: 'recu'
    };
    setQuotes((prev) => [newQuote, ...prev]);
    showToast(`Demande de devis ${newQuote.numeroDevis} transmise à nos ingénieurs !`);
    return newQuote;
  };

  const updateQuoteStatus = (quoteId: string, status: QuoteStatus, responseNotes?: string) => {
    setQuotes((prev) =>
      prev.map((q) =>
        q.id === quoteId
          ? {
              ...q,
              statut: status,
              reponseCommerciale: responseNotes || q.reponseCommerciale
            }
          : q
      )
    );
    showToast(`Statut du devis actualisé : ${status}`);
  };

  // 5. Comparison
  const toggleCompare = (product: Product) => {
    setComparisonList((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        showToast(`Retiré du comparateur : ${product.nom}`);
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 4) {
        showToast('Vous pouvez comparer jusqu’à 4 équipements simultanément');
        return prev;
      }
      showToast(`Ajouté au comparateur : ${product.nom}`);
      return [...prev, product];
    });
  };

  const clearCompare = () => setComparisonList([]);

  // 6. Projects & News
  const [projects, setProjects] = useState<ProjectReference[]>(() => {
    try {
      const saved = localStorage.getItem('deb_projects');
      if (saved) {
        const parsed = JSON.parse(saved) as ProjectReference[];
        const initialMap = new Map(INITIAL_PROJECTS.map((p) => [p.id, p]));
        parsed.forEach((p) => {
          if (!initialMap.has(p.id)) {
            initialMap.set(p.id, p);
          }
        });
        return Array.from(initialMap.values());
      }
      return INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('deb_projects', JSON.stringify(projects));
    } catch (e) {
      console.warn('Storage projects error', e);
    }
  }, [projects]);

  const addProject = (p: ProjectReference) => {
    setProjects((prev) => [p, ...prev]);
    showToast('Référence projet publiée.');
  };

  const [news, setNews] = useState<NewsArticle[]>(INITIAL_NEWS);

  const addNews = (n: NewsArticle) => {
    setNews((prev) => [n, ...prev]);
    showToast('Article conseil publié.');
  };

  // Hydrate catalog edits, quotes & discussions from backend /api/database on mount (cross-device live sync)
  const [hasHydratedFromServer, setHasHydratedFromServer] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/database')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.tables) return;
        const serverSynced = Boolean(data.metadata?.syncedFromClient);
        if (serverSynced) {
          const serverProducts = data.tables.products;
          if (
            Array.isArray(serverProducts) &&
            serverProducts.length > 0 &&
            serverProducts[0]?.imagePrincipale
          ) {
            setProducts(serverProducts);
          }
          if (Array.isArray(data.tables.quotes) && data.tables.quotes.length > 0) {
            setQuotes(data.tables.quotes);
          }
          if (Array.isArray(data.tables.discussions) && data.tables.discussions.length > 0) {
            setDiscussions(data.tables.discussions);
          }
        }
      })
      .catch(() => {
        // Silently ignore if running on static hosting without Express backend
      })
      .finally(() => {
        if (active) setHasHydratedFromServer(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Refresh latest visitor quotes & discussions when admin opens the Admin dashboard
  useEffect(() => {
    if (!isAdminAuthenticated || activeTab !== 'admin') return;
    fetch('/api/database')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.tables || !data.metadata?.syncedFromClient) return;
        if (Array.isArray(data.tables.quotes)) {
          setQuotes((prev) => {
            const map = new Map(prev.map((q) => [q.id, q]));
            for (const sq of data.tables.quotes) {
              if (sq?.id && !map.has(sq.id)) map.set(sq.id, sq);
            }
            return Array.from(map.values());
          });
        }
        if (Array.isArray(data.tables.discussions)) {
          setDiscussions((prev) => {
            const map = new Map(prev.map((d) => [d.id, d]));
            for (const sd of data.tables.discussions) {
              if (!sd?.id) continue;
              const existing = map.get(sd.id);
              if (!existing || (sd.messages?.length || 0) > (existing.messages?.length || 0)) {
                map.set(sd.id, sd);
              }
            }
            return Array.from(map.values());
          });
        }
      })
      .catch(() => {
        // ignore offline
      });
  }, [isAdminAuthenticated, activeTab]);

  // Non-blocking background sync to backend /api/database/sync after initial hydration
  useEffect(() => {
    if (!hasHydratedFromServer) return;
    const timer = setTimeout(() => {
      fetch('/api/database/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isAdminSync: isAdminAuthenticated,
          products,
          orders,
          quotes,
          clients: clients.map(({ motDePasse: _pw, ...safeClient }) => safeClient),
          discussions,
          paymentAlerts
        })
      }).catch(() => {
        // Silently ignore if running on static hosting without Express backend
      });
    }, 600);
    return () => clearTimeout(timer);
  }, [hasHydratedFromServer, isAdminAuthenticated, products, orders, quotes, clients, discussions, paymentAlerts]);

  // Currency Formatter
  const formatPrice = (amountFCFA: number): string => {
    if (currency === 'EUR') {
      const eur = amountFCFA / 655.957;
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0
      }).format(eur);
    }
    if (currency === 'USD') {
      const usd = amountFCFA / 605;
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
      }).format(usd);
    }
    if (currency === 'CNY') {
      const cny = amountFCFA / 84;
      return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        maximumFractionDigits: 0
      }).format(cny);
    }
    // Default XOF / FCFA with clean space separator
    return new Intl.NumberFormat('fr-FR').format(amountFCFA) + ' FCFA';
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        canGoBack,
        previousTab,
        previousTabTitle,
        goBack,
        selectedCountry,
        setSelectedCountry,
        currency,
        setCurrency,
        formatPrice,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        adminEditingProductId,
        setAdminEditingProductId,
        openAdminProductEditor,
        cart,
        cartCount,
        cartTotalFCFA,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        orders,
        createOrder,
        updateOrderStatus,
        quotes,
        createQuote,
        updateQuoteStatus,
        comparisonList,
        toggleCompare,
        clearCompare,
        specModalProduct,
        setSpecModalProduct,
        projects,
        news,
        addProject,
        addNews,
        toastMessage,
        showToast,
        isAdminAuthenticated,
        adminUser,
        loginAdmin,
        logoutAdmin,
        clients,
        currentClient,
        isClientAuthenticated,
        loginClient,
        registerClient,
        logoutClient,
        switchClient,
        updateClientProfile,
        changeClientPassword,
        favorites,
        favoriteProducts,
        isFavorite,
        toggleFavorite,
        syncOAuthClientSession,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        authModalMode,
        clientOrders,
        isSunLuminModalOpen,
        openSunLuminModal,
        closeSunLuminModal,
        isDevAuthenticated,
        loginDev,
        logoutDev,
        changeDevPassword,
        discussions,
        clientDiscussions,
        activeDiscussionProduct,
        discussionQuantity,
        setDiscussionQuantity,
        isDiscussionChoiceOpen,
        isDiscussionModalOpen,
        isDiscussionPending,
        openDiscussionModal,
        closeDiscussionChoice,
        openOnlineChatModal,
        closeDiscussionModal,
        openWhatsAppChat,
        buildProductContactPayload,
        sendProductInquiryToAdmin,
        sendMessageAsClient,
        sendMessageAsAdmin,
        markDiscussionAsReadByAdmin,
        markDiscussionAsReadByClient,
        loginWithGoogle,
        loginWithFacebook,
        loginWithEmailQuick,
        paymentAlerts,
        unreadPaymentAlertsCount,
        notifyAdminPaymentIntent,
        notifyAdminNewPayment,
        markPaymentAlertAsRead,
        clearAllPaymentAlerts
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
