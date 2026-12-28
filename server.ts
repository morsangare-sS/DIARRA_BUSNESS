import express from 'express';
import cookieParser from 'cookie-parser';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  OAuthProvider,
  OAuthUserProfile,
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  consumeOAuthState,
  createOAuthState,
  decodeAndVerifyOidcIdToken,
  deleteSessionEntry,
  getProviderCredentials,
  getRedirectUri,
  getSessionEntry,
  isAllowedRequestOrigin,
  renderOAuthCallbackHtml,
  sanitizeHttpUrl,
  saveSessionEntry
} from './server/oauthHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html'));
const DB_PERSIST_PATH =
  process.env.DB_PERSIST_PATH ||
  (isProd
    ? path.join(__dirname, 'data', 'diarra_energie_db.json')
    : path.join('/tmp', 'diarra_energie_db.json'));

async function startServer() {
  const app = express();
  // CRITICAL: Nginx terminates TLS upstream and forwards X-Forwarded-Proto: https.
  app.set('trust proxy', 1);
  // Dev server in AI Studio must bind to port 3000; in production deployments use process.env.PORT if provided.
  const portArgIndex = process.argv.indexOf('--port');
  const cliPort = portArgIndex !== -1 && process.argv[portArgIndex + 1] ? parseInt(process.argv[portArgIndex + 1]) : null;
  const PORT = cliPort || (isProd && process.env.PORT ? Number(process.env.PORT) : 3000);

  app.use(express.json({ limit: '15mb' }));
  app.use(cookieParser());

  const BASE_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
    path: '/'
  };

  const STATE_COOKIE_BASE = {
    httpOnly: true,
    secure: true,
    sameSite: 'none' as const,
    path: '/auth/callback'
  };

  // Initial Database Records
  const initialDatabaseData = {
    metadata: {
      nomEntreprise: "DIARRA ENERGIE & BUSINESS",
      description: "Base de données commerciale et technique pour solutions solaires, pompage et éclairage public en Afrique de l'Ouest",
      zones: ["Sénégal"],
      version: "2.1.0",
      derniereMiseAJour: new Date().toISOString(),
      syncedFromClient: false,
      format: "PostgreSQL Compatible JSON / Relational DDL"
    },
    tables: {
      products: [
        {
          id: "deb-eps-01",
          reference: "DEB-SL-100-PRO",
          nom: "Lampadaire Solaire Intégré All-In-One 100W Lumileds",
          categorie: "eclairage-solaire",
          sousCategorie: "Lampadaires intégrés",
          prixFCFA: 195000,
          estSurDevis: false,
          stockDisponible: 64,
          specs: {
            puissance: "100W LED",
            fluxLumineux: "16 500 Lumens",
            panneauSolaire: "Monocristallin 120Wc",
            batterieType: "LiFePO4 12.8V 54Ah",
            autonomie: "36 à 48 heures",
            hauteurMat: "6 à 8 mètres",
            indiceProtection: "IP66 / IK09",
            garantie: "3 ans"
          }
        },
        {
          id: "deb-eps-02",
          reference: "DEB-SL-150-SPLIT",
          nom: "Lampadaire Solaire Split 150W Haute Puissance Autoroute",
          categorie: "eclairage-solaire",
          sousCategorie: "Lampadaires à panneau séparé",
          prixFCFA: 320000,
          estSurDevis: true,
          stockDisponible: 30,
          specs: {
            puissance: "150W LED Bridgelux",
            fluxLumineux: "24 000 Lumens",
            panneauSolaire: "Bi-verre 200Wc",
            batterieType: "LiFePO4 25.6V 60Ah",
            autonomie: "4 nuits garanties",
            hauteurMat: "8 à 10 mètres",
            indiceProtection: "IP67 / IK10",
            garantie: "5 ans"
          }
        },
        {
          id: "deb-ps-01",
          reference: "DEB-PUMP-SUB-2HP",
          nom: "Système de Pompage Solaire Immergé 2.2kW (3HP) Débit Forage 18m³/h",
          categorie: "pompage-solaire",
          sousCategorie: "Pompes solaires immergées",
          prixFCFA: 890000,
          estSurDevis: false,
          stockDisponible: 18,
          specs: {
            puissance: "2.2 kW / 3.0 HP",
            debitMax: "18 m³/h",
            hmtMax: "115 mètres",
            profondeurImmersion: "40m à 100m",
            garantie: "2 ans"
          }
        },
        {
          id: "deb-kit-01",
          reference: "DEB-KIT-VILLA-5KW",
          nom: "Kit Solaire Hybride Villa & PME 5kVA / 10kWh LiFePO4",
          categorie: "kits-solaires",
          sousCategorie: "Systèmes pour maisons et villas",
          prixFCFA: 3650000,
          estSurDevis: false,
          stockDisponible: 12,
          specs: {
            puissance: "5 000 VA / 5 000 W Pur Sinus",
            batterieCapacite: "51.2V / 200Ah (10.24 kWh LiFePO4)",
            panneauSolaire: "10x 550Wc (5.5 kWc)",
            garantie: "5 ans batterie / 25 ans panneaux"
          }
        },
        {
          id: "deb-comp-01",
          reference: "DEB-PV-550-MONO",
          nom: "Panneau Solaire Monocristallin 550Wc Half-Cell Tier-1",
          categorie: "composants-solaires",
          sousCategorie: "Panneaux photovoltaïques",
          prixFCFA: 65000,
          estSurDevis: false,
          stockDisponible: 450,
          specs: {
            puissance: "550 Wc",
            rendement: "21.8%",
            garantie: "12 ans produit / 25 ans performance"
          }
        }
      ] as any[],
      orders: [
        {
          id: "ord-init-1",
          numeroCommande: "DEB-CMD-2026-0842",
          dateCreation: "2026-10-09 14:22",
          client: {
            nomComplet: "Ousmane Fall",
            raisonSociale: "Fall Agro BTP",
            email: "o.fall@fallagro.sn",
            telephone: "+221 77 123 45 67",
            pays: "Sénégal",
            ville: "Thiès"
          },
          totalFCFA: 905000,
          methodeLivraison: "transporteur_interurbain",
          moyenPaiement: "wave",
          statutCommande: "en_preparation",
          statutPaiement: "paye"
        }
      ] as any[],
      quotes: [
        {
          id: "quote-init-1",
          numeroDevis: "DEB-DEV-2026-0319",
          dateCreation: "2026-10-07 10:15",
          demandeur: {
            nomComplet: "Mme Aïcha Bio",
            entreprise: "Commune de Parakou — Direction Technique",
            email: "services.techniques@parakou.bj",
            telephone: "+229 97 45 88 12",
            paysProjet: "Bénin",
            villeProjet: "Parakou"
          },
          projet: {
            typeProjet: "eclairage-solaire",
            intitule: "Projet Éclairage Public Solaire Boulevard Central (60 mâts 8m)",
            quantiteEstimee: 60,
            descriptionBesoin: "Installation de 60 lampadaires solaires monoblocs 100W avec candélabres octogonaux 8m."
          },
          estimationEstimeeFCFA: 26400000,
          statut: "en_etude"
        }
      ] as any[],
      clients: [] as any[],
      discussions: [] as any[],
      paymentAlerts: [] as any[],
      paytechTransactions: [] as any[],
      deliveryZones: [
        { pays: "Sénégal", capital: "Dakar", fraisBaseFCFA: 5000, delaiMoyen: "24h à 72h" }
      ]
    }
  };

  let databaseData = initialDatabaseData;
  try {
    if (fs.existsSync(DB_PERSIST_PATH)) {
      const savedRaw = fs.readFileSync(DB_PERSIST_PATH, 'utf8');
      const parsed = JSON.parse(savedRaw);
      if (parsed && parsed.tables) {
        databaseData = {
          ...initialDatabaseData,
          ...parsed,
          tables: {
            ...initialDatabaseData.tables,
            ...parsed.tables
          }
        };
      }
    }
  } catch (err) {
    console.warn('Database reload fallback to initial seed:', err);
  }

  const persistDbToDisk = () => {
    try {
      fs.mkdirSync(path.dirname(DB_PERSIST_PATH), { recursive: true });
      fs.writeFileSync(DB_PERSIST_PATH, JSON.stringify(databaseData, null, 2), 'utf8');
    } catch (err) {
      console.warn('Database disk write warning:', err);
    }
  };

  // 0. Health Check Endpoint
  app.get('/api/health', (_req, res) => {
    const hasPaytechKeys = Boolean(
      process.env.PAYTECH_API_KEY &&
      process.env.PAYTECH_API_SECRET &&
      !process.env.PAYTECH_API_KEY.startsWith('MY_')
    );
    res.json({
      status: 'ok',
      service: 'DIARRA ENERGIE & BUSINESS API',
      paytechMode: hasPaytechKeys ? (process.env.PAYTECH_ENV || 'live') : 'sandbox',
      timestamp: new Date().toISOString(),
      tables: {
        products: databaseData.tables.products.length,
        orders: databaseData.tables.orders.length,
        quotes: databaseData.tables.quotes.length,
        clients: databaseData.tables.clients?.length || 0,
        discussions: databaseData.tables.discussions?.length || 0,
        paymentAlerts: databaseData.tables.paymentAlerts?.length || 0,
        paytechTransactions: databaseData.tables.paytechTransactions?.length || 0
      }
    });
  });

  // 0a. OAuth 2.0 + OpenID Connect (OIDC) Routes (Google, Facebook, X/Twitter)
  app.get('/api/auth/providers', (_req, res) => {
    const callbackUrl = getRedirectUri('/auth/callback');
    res.json({
      protocol: 'OAuth 2.0 + OpenID Connect (OIDC) + PKCE',
      callbackUrl,
      providers: {
        google: {
          configured: getProviderCredentials('google').configured,
          label: 'Google (OIDC)',
          requiredSecrets: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET']
        },
        facebook: {
          configured: getProviderCredentials('facebook').configured,
          label: 'Facebook (OAuth 2.0 + OIDC)',
          requiredSecrets: ['FACEBOOK_CLIENT_ID', 'FACEBOOK_CLIENT_SECRET']
        },
        twitter: {
          configured: getProviderCredentials('twitter').configured,
          label: 'X / Twitter (OAuth 2.0 PKCE + OIDC)',
          requiredSecrets: ['TWITTER_CLIENT_ID', 'TWITTER_CLIENT_SECRET']
        }
      }
    });
  });

  app.get('/api/auth/url', (req, res) => {
    const rawProvider = String(req.query['provider'] || 'google').toLowerCase();
    const provider: OAuthProvider | null =
      rawProvider === 'google' || rawProvider === 'facebook' || rawProvider === 'twitter'
        ? rawProvider
        : null;

    if (!provider) {
      return res.status(400).json({ error: 'Fournisseur OAuth non supporté.' });
    }

    const creds = getProviderCredentials(provider);
    const redirectUri = getRedirectUri('/auth/callback');
    if (!creds.configured) {
      const envPrefix = provider === 'twitter' ? 'TWITTER' : provider.toUpperCase();
      return res.status(400).json({
        configured: false,
        provider,
        redirectUri,
        requiredSecrets: [`${envPrefix}_CLIENT_ID`, `${envPrefix}_CLIENT_SECRET`],
        error: `${envPrefix}_CLIENT_ID / ${envPrefix}_CLIENT_SECRET non configurés dans Settings > Secrets.`
      });
    }

    const { state, nonce, oidcNonce, codeChallenge } = createOAuthState(provider);
    res.cookie(STATE_COOKIE_NAME, nonce, {
      ...STATE_COOKIE_BASE,
      maxAge: 10 * 60 * 1000
    });

    let authorizeUrl = '';
    if (provider === 'google') {
      const params = new URLSearchParams({
        client_id: creds.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        nonce: oidcNonce,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256',
        access_type: 'online',
        prompt: 'select_account'
      });
      authorizeUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    } else if (provider === 'facebook') {
      const params = new URLSearchParams({
        client_id: creds.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'openid email public_profile',
        state,
        nonce: oidcNonce,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256'
      });
      authorizeUrl = `https://www.facebook.com/v20.0/dialog/oauth?${params.toString()}`;
    } else {
      const params = new URLSearchParams({
        client_id: creds.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: 'users.read tweet.read',
        state,
        code_challenge: codeChallenge,
        code_challenge_method: 'S256'
      });
      authorizeUrl = `https://x.com/i/oauth2/authorize?${params.toString()}`;
    }

    return res.json({
      configured: true,
      provider,
      protocol: 'OAuth 2.0 + OpenID Connect (OIDC) + PKCE',
      url: authorizeUrl
    });
  });

  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    const error = typeof req.query['error'] === 'string' ? req.query['error'] : undefined;
    const errorDesc =
      typeof req.query['error_description'] === 'string'
        ? req.query['error_description']
        : undefined;
    const code = typeof req.query['code'] === 'string' ? req.query['code'] : undefined;
    const state = typeof req.query['state'] === 'string' ? req.query['state'] : undefined;
    const stateNonce = req.cookies?.[STATE_COOKIE_NAME] as string | undefined;

    res.clearCookie(STATE_COOKIE_NAME, STATE_COOKIE_BASE);

    const pending = consumeOAuthState(state, stateNonce);
    if (error || !code || !pending) {
      res
        .status(400)
        .type('html')
        .send(
          renderOAuthCallbackHtml(
            false,
            pending?.provider,
            errorDesc || error || 'Validation CSRF/State OAuth invalide ou expirée.'
          )
        );
      return;
    }

    const { provider, codeVerifier, oidcNonce } = pending;
    const creds = getProviderCredentials(provider);
    const redirectUri = getRedirectUri('/auth/callback');

    try {
      let accessToken = '';
      let idToken: string | undefined;
      let userProfile: OAuthUserProfile;

      if (provider === 'google') {
        const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: creds.clientId,
            client_secret: creds.clientSecret,
            code,
            redirect_uri: redirectUri,
            code_verifier: codeVerifier
          })
        });
        const tokenData = (await tokenResp.json()) as {
          access_token?: string;
          id_token?: string;
          error?: string;
          error_description?: string;
        };
        if (!tokenResp.ok || !tokenData.access_token) {
          throw new Error(tokenData.error_description || tokenData.error || 'Échec échange token Google');
        }
        accessToken = tokenData.access_token;
        idToken = tokenData.id_token;

        const idClaims = decodeAndVerifyOidcIdToken(idToken, creds.clientId, oidcNonce);
        if (idToken && !idClaims) {
          throw new Error('Validation OIDC id_token Google échouée (nonce ou audience invalide).');
        }

        const userResp = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        const userJson = (await userResp.json()) as Record<string, any>;
        if (!userResp.ok || !userJson['sub']) {
          throw new Error('Impossible de lire le profil OpenID Connect Google.');
        }

        const fullName = String(userJson['name'] || idClaims?.['name'] || 'Client Google');
        const nameParts = fullName.split(' ');
        userProfile = {
          provider: 'google',
          oidcSub: String(userJson['sub']),
          oidcIssuer: String(idClaims?.['iss'] || 'https://accounts.google.com'),
          email: userJson['email'] ? String(userJson['email']).toLowerCase() : undefined,
          emailVerified: Boolean(userJson['email_verified']),
          name: fullName,
          firstName: String(userJson['given_name'] || nameParts[0] || 'Client'),
          lastName: String(userJson['family_name'] || nameParts.slice(1).join(' ') || 'Google'),
          avatarUrl: sanitizeHttpUrl(userJson['picture']),
          protocol: 'OAuth 2.0 + OpenID Connect (OIDC)'
        };
      } else if (provider === 'facebook') {
        const tokenParams = new URLSearchParams({
          client_id: creds.clientId,
          client_secret: creds.clientSecret,
          redirect_uri: redirectUri,
          code,
          code_verifier: codeVerifier
        });
        const tokenResp = await fetch(
          `https://graph.facebook.com/v20.0/oauth/access_token?${tokenParams.toString()}`,
          { headers: { Accept: 'application/json' } }
        );
        const tokenData = (await tokenResp.json()) as {
          access_token?: string;
          id_token?: string;
          error?: { message?: string };
        };
        if (!tokenResp.ok || !tokenData.access_token) {
          throw new Error(tokenData.error?.message || 'Échec échange token Facebook');
        }
        accessToken = tokenData.access_token;
        idToken = tokenData.id_token;

        const idClaims = decodeAndVerifyOidcIdToken(idToken, creds.clientId, oidcNonce);
        if (idToken && !idClaims) {
          throw new Error('Validation OIDC id_token Facebook échouée.');
        }

        const userResp = await fetch(
          'https://graph.facebook.com/me?fields=id,name,first_name,last_name,email,picture.type(large)',
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const userJson = (await userResp.json()) as Record<string, any>;
        if (!userResp.ok || !userJson['id']) {
          throw new Error('Impossible de lire le profil Facebook.');
        }

        const fullName = String(userJson['name'] || 'Client Facebook');
        const nameParts = fullName.split(' ');
        userProfile = {
          provider: 'facebook',
          oidcSub: String(idClaims?.['sub'] || userJson['id']),
          oidcIssuer: 'https://www.facebook.com',
          email: userJson['email'] ? String(userJson['email']).toLowerCase() : undefined,
          emailVerified: Boolean(userJson['email']),
          name: fullName,
          firstName: String(userJson['first_name'] || nameParts[0] || 'Client'),
          lastName: String(userJson['last_name'] || nameParts.slice(1).join(' ') || 'Facebook'),
          avatarUrl: sanitizeHttpUrl(userJson['picture']?.['data']?.['url']),
          protocol: 'OAuth 2.0 + OpenID Connect (OIDC)'
        };
      } else {
        // X / Twitter OAuth 2.0 Authorization Code with PKCE
        const headers: Record<string, string> = {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        };
        const bodyParams: Record<string, string> = {
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
          code_verifier: codeVerifier
        };
        if (creds.clientSecret) {
          const basicAuth = Buffer.from(`${creds.clientId}:${creds.clientSecret}`).toString('base64');
          headers['Authorization'] = `Basic ${basicAuth}`;
        } else {
          bodyParams['client_id'] = creds.clientId;
        }

        const tokenResp = await fetch('https://api.x.com/2/oauth2/token', {
          method: 'POST',
          headers,
          body: new URLSearchParams(bodyParams)
        });
        const tokenData = (await tokenResp.json()) as {
          access_token?: string;
          error?: string;
          error_description?: string;
        };
        if (!tokenResp.ok || !tokenData.access_token) {
          throw new Error(tokenData.error_description || tokenData.error || 'Échec échange token X/Twitter');
        }
        accessToken = tokenData.access_token;

        const userResp = await fetch(
          'https://api.x.com/2/users/me?user.fields=profile_image_url,name,username',
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const userJson = (await userResp.json()) as { data?: Record<string, any> };
        const xUser = userJson?.data;
        if (!userResp.ok || !xUser?.['id']) {
          throw new Error('Impossible de lire le profil X (Twitter).');
        }

        const fullName = String(xUser['name'] || xUser['username'] || 'Client X');
        const nameParts = fullName.split(' ');
        const username = xUser['username'] ? String(xUser['username']) : String(xUser['id']);
        userProfile = {
          provider: 'twitter',
          oidcSub: String(xUser['id']),
          oidcIssuer: 'https://api.x.com',
          email: `${username.toLowerCase()}@x-oauth.diarraenergie.local`,
          emailVerified: false,
          name: fullName,
          firstName: nameParts[0] || username,
          lastName: nameParts.slice(1).join(' ') || 'X',
          username,
          avatarUrl: sanitizeHttpUrl(xUser['profile_image_url']),
          protocol: 'OAuth 2.0 PKCE + OpenID Identity'
        };
      }

      const sessionId = crypto.randomBytes(32).toString('hex');
      saveSessionEntry(sessionId, accessToken, userProfile, idToken);
      res.cookie(SESSION_COOKIE_NAME, sessionId, {
        ...BASE_COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
      res.type('html').send(renderOAuthCallbackHtml(true, provider));
    } catch (err: any) {
      console.error('OAuth callback error:', err);
      res
        .status(500)
        .type('html')
        .send(renderOAuthCallbackHtml(false, provider, err?.message || 'Échec échange OAuth'));
    }
  });

  app.get('/api/auth/status', (req, res) => {
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const entry = getSessionEntry(sid);
    if (!entry) {
      return res.json({ connected: false });
    }
    return res.json({
      connected: true,
      provider: entry.user.provider,
      protocol: entry.user.protocol,
      user: entry.user
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    if (!isAllowedRequestOrigin(req.headers.origin)) {
      return res.status(403).json({ error: 'Forbidden origin' });
    }
    const sid = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    deleteSessionEntry(sid);
    res.clearCookie(SESSION_COOKIE_NAME, BASE_COOKIE_OPTIONS);
    return res.json({ ok: true });
  });

  // 0b. PayTech Payment Gateway API Integration (https://paytech.sn)
  app.post('/api/paytech/request-payment', async (req, res) => {
    try {
      const {
        item_name,
        item_price,
        currency = 'XOF',
        ref_command,
        command_name,
        channel = 'Wave / Orange Money / Carte',
        client,
        baseUrl
      } = req.body || {};

      const amount = Math.round(Number(item_price));
      if (!item_name || !Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({ ok: false, error: 'Montant ou désignation invalide pour PayTech.' });
      }

      const refCommand = ref_command || `DEB-PT-${Date.now()}`;
      const appBaseUrl = (process.env.APP_URL && !process.env.APP_URL.startsWith('MY_'))
        ? process.env.APP_URL.replace(/\/$/, '')
        : (typeof baseUrl === 'string' && baseUrl.startsWith('http') ? baseUrl.replace(/\/$/, '') : `http://localhost:${PORT}`);

      const apiKey = process.env.PAYTECH_API_KEY;
      const apiSecret = process.env.PAYTECH_API_SECRET;
      const hasLiveKeys = Boolean(
        apiKey &&
        apiSecret &&
        !apiKey.startsWith('MY_') &&
        !apiSecret.startsWith('MY_')
      );

      if (!Array.isArray(databaseData.tables.paytechTransactions)) {
        databaseData.tables.paytechTransactions = [];
      }

      if (hasLiveKeys) {
        const paytechPayload = {
          item_name: String(item_name).slice(0, 120),
          item_price: amount,
          currency,
          ref_command: refCommand,
          command_name: String(command_name || item_name).slice(0, 180),
          env: process.env.PAYTECH_ENV || 'test',
          ipn_url: `${appBaseUrl}/api/paytech/ipn`,
          success_url: `${appBaseUrl}/?paytech_status=success&ref=${encodeURIComponent(refCommand)}`,
          cancel_url: `${appBaseUrl}/?paytech_status=cancel&ref=${encodeURIComponent(refCommand)}`,
          custom_field: JSON.stringify({ client, channel })
        };

        const ptResponse = await fetch('https://paytech.sn/api/payment/request-payment', {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            API_KEY: apiKey!,
            API_SECRET: apiSecret!
          },
          body: JSON.stringify(paytechPayload)
        });

        const ptData = await ptResponse.json() as any;
        if (!ptResponse.ok || (ptData.success !== 1 && ptData.success !== true)) {
          return res.status(502).json({
            ok: false,
            error: ptData.message || ptData.error || 'Erreur de réponse de la passerelle PayTech.'
          });
        }

        const txRecord = {
          ref_command: refCommand,
          token: ptData.token,
          redirect_url: ptData.redirect_url,
          mode: 'live',
          env: process.env.PAYTECH_ENV || 'test',
          amount,
          currency,
          channel,
          client: client || {},
          status: 'pending',
          createdAt: new Date().toISOString()
        };
        databaseData.tables.paytechTransactions.unshift(txRecord);
        persistDbToDisk();

        return res.json({
          ok: true,
          success: 1,
          mode: 'live',
          token: ptData.token,
          redirect_url: ptData.redirect_url,
          ref_command: refCommand,
          amount,
          currency
        });
      }

      // Integrated Server-Side Sandbox Session when live merchant keys are not configured
      const sandboxToken = `pt_sbx_${crypto.randomBytes(8).toString('hex')}`;
      const sandboxRecord = {
        ref_command: refCommand,
        token: sandboxToken,
        redirect_url: null,
        mode: 'sandbox',
        env: 'test',
        amount,
        currency,
        channel,
        client: client || {},
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      databaseData.tables.paytechTransactions.unshift(sandboxRecord);
      persistDbToDisk();

      return res.json({
        ok: true,
        success: 1,
        mode: 'sandbox',
        token: sandboxToken,
        redirect_url: null,
        ref_command: refCommand,
        amount,
        currency
      });
    } catch (err: any) {
      console.error('PayTech request-payment error:', err);
      return res.status(500).json({ ok: false, error: err?.message || 'Erreur interne PayTech.' });
    }
  });

  app.post('/api/paytech/confirm', (req, res) => {
    try {
      const { ref_command, token, channel, payer_phone, card_last4 } = req.body || {};
      if (!ref_command || !token) {
        return res.status(400).json({ ok: false, error: 'Référence ou jeton PayTech manquant.' });
      }

      const txs = databaseData.tables.paytechTransactions || [];
      const tx = txs.find((t: any) => t.ref_command === ref_command && t.token === token);
      if (!tx) {
        return res.status(404).json({ ok: false, error: 'Session PayTech introuvable ou expirée.' });
      }

      const transactionId = `PT-SN-${Date.now().toString().slice(-8)}`;
      tx.status = 'completed';
      tx.payment_method = channel || tx.channel || 'PayTech Mobile Money';
      if (payer_phone) tx.payer_phone = String(payer_phone).trim();
      if (card_last4) tx.card_last4 = String(card_last4).trim();
      tx.transaction_id = transactionId;
      tx.paid_at = new Date().toISOString();

      databaseData.metadata.derniereMiseAJour = tx.paid_at;
      persistDbToDisk();

      return res.json({
        ok: true,
        status: 'completed',
        ref_command: tx.ref_command,
        transaction_id: transactionId,
        payment_method: tx.payment_method,
        payer_phone: tx.payer_phone || tx.client?.telephone || '+221 77 114 95 39',
        paid_at: tx.paid_at
      });
    } catch (err: any) {
      return res.status(500).json({ ok: false, error: err?.message || 'Erreur confirmation PayTech.' });
    }
  });

  app.post('/api/paytech/ipn', (req, res) => {
    try {
      const {
        type_event,
        ref_command,
        payment_method,
        api_key_sha256,
        api_secret_sha256,
        token
      } = req.body || {};

      const apiKey = process.env.PAYTECH_API_KEY;
      const apiSecret = process.env.PAYTECH_API_SECRET;
      if (apiKey && apiSecret && !apiKey.startsWith('MY_')) {
        const expectedKeyHash = crypto.createHash('sha256').update(apiKey).digest('hex');
        const expectedSecretHash = crypto.createHash('sha256').update(apiSecret).digest('hex');
        if (api_key_sha256 !== expectedKeyHash || api_secret_sha256 !== expectedSecretHash) {
          return res.status(403).json({ ok: false, error: 'Signature IPN PayTech invalide.' });
        }
      }

      const txs = databaseData.tables.paytechTransactions || [];
      const tx = txs.find((t: any) => t.ref_command === ref_command || (token && t.token === token));
      if (tx) {
        if (type_event === 'sale_complete') {
          tx.status = 'completed';
          tx.payment_method = payment_method || tx.channel || 'PayTech';
          tx.transaction_id = tx.transaction_id || `PT-IPN-${Date.now().toString().slice(-8)}`;
          tx.paid_at = new Date().toISOString();
        } else if (type_event === 'sale_canceled') {
          tx.status = 'canceled';
        }
        persistDbToDisk();
      }

      return res.json({ ok: true, received: true });
    } catch (err: any) {
      return res.status(500).json({ ok: false, error: err?.message || 'Erreur IPN PayTech.' });
    }
  });

  app.get('/api/paytech/status/:ref', (req, res) => {
    const ref = req.params.ref;
    const txs = databaseData.tables.paytechTransactions || [];
    const tx = txs.find((t: any) => t.ref_command === ref);
    if (!tx) {
      return res.status(404).json({ ok: false, found: false, error: 'Transaction PayTech introuvable.' });
    }
    return res.json({ ok: true, found: true, transaction: tx });
  });

  // 1. JSON Database Endpoint
  app.get('/api/database', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.json(databaseData);
  });

  // 1b. Live Sync Endpoint from Frontend State -> Backend Store
  app.post('/api/database/sync', (req, res) => {
    try {
      const body = req.body || {};
      const isAdminSync = body.isAdminSync === true;
      const hasValidProductSeed = Array.isArray(body.products) && body.products.length > 0;
      const shouldFullSeed = isAdminSync || (!databaseData.metadata.syncedFromClient && hasValidProductSeed);

      if (shouldFullSeed) {
        if (hasValidProductSeed) {
          databaseData.tables.products = body.products;
        }
        if (Array.isArray(body.orders)) databaseData.tables.orders = body.orders;
        if (Array.isArray(body.quotes)) databaseData.tables.quotes = body.quotes;
        if (Array.isArray(body.clients)) databaseData.tables.clients = body.clients;
        if (Array.isArray(body.discussions)) databaseData.tables.discussions = body.discussions;
        if (Array.isArray(body.paymentAlerts)) databaseData.tables.paymentAlerts = body.paymentAlerts;
        databaseData.metadata.syncedFromClient = true;
      } else {
        // Visitor/client updates: merge quotes & discussions by id without overwriting admin products
        if (Array.isArray(body.quotes)) {
          const quoteMap = new Map((databaseData.tables.quotes || []).map((q: any) => [q.id, q]));
          for (const q of body.quotes) {
            if (q?.id && !quoteMap.has(q.id)) quoteMap.set(q.id, q);
          }
          databaseData.tables.quotes = Array.from(quoteMap.values());
        }
        if (Array.isArray(body.discussions)) {
          const discMap = new Map((databaseData.tables.discussions || []).map((d: any) => [d.id, d]));
          for (const d of body.discussions) {
            if (!d?.id) continue;
            const prev = discMap.get(d.id);
            if (!prev || (Array.isArray(d.messages) && d.messages.length >= (prev.messages?.length || 0))) {
              discMap.set(d.id, d);
            }
          }
          databaseData.tables.discussions = Array.from(discMap.values());
        }
      }

      databaseData.metadata.derniereMiseAJour = new Date().toISOString();
      persistDbToDisk();
      res.json({ ok: true, updatedAt: databaseData.metadata.derniereMiseAJour });
    } catch (err) {
      res.status(400).json({ ok: false, error: 'Invalid sync payload' });
    }
  });

  // 2. Direct JSON Download Link
  app.get('/api/database/download', (_req, res) => {
    res.setHeader('Content-Disposition', 'attachment; filename="diarra_energie_database_backup.json"');
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(databaseData, null, 2));
  });

  // 3. PostgreSQL Schema / DDL script endpoint
  app.get('/api/database/sql', (_req, res) => {
    const sqlSchema = `
-- ====================================================================
-- BASE DE DONNÉES OFFICIELLE : DIARRA ENERGIE & BUSINESS
-- Version : 2.0 (PostgreSQL / OHADA E-Commerce Compliant)
-- ====================================================================

CREATE TABLE IF NOT EXISTS clients (
    id VARCHAR(50) PRIMARY KEY,
    nom_complet VARCHAR(150) NOT NULL,
    raison_sociale VARCHAR(150),
    type_client VARCHAR(50) DEFAULT 'entreprise',
    email VARCHAR(150) NOT NULL,
    telephone VARCHAR(50) NOT NULL,
    pays VARCHAR(50) NOT NULL,
    ville VARCHAR(100) NOT NULL,
    adresse TEXT NOT NULL,
    numero_fiscal VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(50) PRIMARY KEY,
    reference VARCHAR(50) UNIQUE NOT NULL,
    nom VARCHAR(255) NOT NULL,
    categorie VARCHAR(100) NOT NULL,
    sous_categorie VARCHAR(100),
    prix_fcfa NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    est_sur_devis BOOLEAN DEFAULT FALSE,
    stock_disponible INT DEFAULT 0,
    delai_livraison_jours INT DEFAULT 3,
    specs JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(50) PRIMARY KEY,
    numero_commande VARCHAR(50) UNIQUE NOT NULL,
    client_id VARCHAR(50) REFERENCES clients(id),
    sous_total_fcfa NUMERIC(14, 2) NOT NULL,
    frais_livraison_fcfa NUMERIC(14, 2) NOT NULL,
    total_fcfa NUMERIC(14, 2) NOT NULL,
    methode_livraison VARCHAR(50) NOT NULL,
    moyen_paiement VARCHAR(50) NOT NULL, -- wave, orange_money, moov_money, mtn_momo, carte_bancaire, virement
    statut_commande VARCHAR(50) DEFAULT 'en_attente', -- en_attente, confirmee, en_preparation, expediee, livree, annulee
    statut_paiement VARCHAR(50) DEFAULT 'en_cours_de_validation',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quotes (
    id VARCHAR(50) PRIMARY KEY,
    numero_devis VARCHAR(50) UNIQUE NOT NULL,
    client_nom VARCHAR(150) NOT NULL,
    client_email VARCHAR(150) NOT NULL,
    client_telephone VARCHAR(50) NOT NULL,
    pays_projet VARCHAR(50) NOT NULL,
    ville_projet VARCHAR(100) NOT NULL,
    type_projet VARCHAR(100) NOT NULL,
    description_besoin TEXT NOT NULL,
    estimation_fcfa NUMERIC(14, 2),
    statut VARCHAR(50) DEFAULT 'recu', -- recu, en_etude, devis_transmis, accepte, refuse
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ====================================================================
-- SEED DATA (DIARRA ENERGIE & BUSINESS)
-- ====================================================================
INSERT INTO products (id, reference, nom, categorie, prix_fcfa, est_sur_devis, stock_disponible)
VALUES
('deb-eps-01', 'DEB-SL-100-PRO', 'Lampadaire Solaire Intégré All-In-One 100W', 'eclairage-solaire', 195000, FALSE, 64),
('deb-eps-02', 'DEB-SL-150-SPLIT', 'Lampadaire Solaire Split 150W Autoroute', 'eclairage-solaire', 320000, TRUE, 30),
('deb-ps-01', 'DEB-PUMP-SUB-2HP', 'Système de Pompage Solaire Immergé 2.2kW (3HP)', 'pompage-solaire', 890000, FALSE, 18),
('deb-kit-01', 'DEB-KIT-VILLA-5KW', 'Kit Solaire Hybride 5kVA / 10kWh LiFePO4', 'kits-solaires', 3650000, FALSE, 12),
('deb-comp-01', 'DEB-PV-550-MONO', 'Panneau Solaire Monocristallin 550Wc Tier-1', 'composants-solaires', 65000, FALSE, 450)
ON CONFLICT (id) DO NOTHING;
    `;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(sqlSchema);
  });

  // Return explicit JSON 404 for unknown API endpoints
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ ok: false, error: 'API endpoint not found' });
  });

  // Serve built dist/ in production, otherwise mount Vite middleware for development
  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DIARRA ENERGIE & BUSINESS Server running on http://0.0.0.0:${PORT}`);
    console.log(`Database API endpoint: http://0.0.0.0:${PORT}/api/database`);
  });
}

startServer();
