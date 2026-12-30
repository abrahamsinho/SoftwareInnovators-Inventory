const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const authController = require('./auth.controller');
const asyncHandler = require('../utils/asyncHandler');
const { logActivity } = require('../utils/activity');

const configs = new Map();
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth',
  maxAge: 10 * 60 * 1000
};

function providerConfig(provider) {
  if (provider === 'google') {
    return {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      issuer: 'https://accounts.google.com'
    };
  }

  const tenant = process.env.MICROSOFT_TENANT_ID;
  return {
    clientId: process.env.MICROSOFT_CLIENT_ID,
    clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
    issuer: tenant ? `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/v2.0` : null
  };
}

function providerIsConfigured(provider) {
  const config = providerConfig(provider);
  return Boolean(config.clientId && config.clientSecret && config.issuer);
}

function backendUrl() {
  const url = new URL(process.env.BACKEND_URL || 'http://localhost:4000');
  return url.origin;
}

function callbackUrl(provider) {
  return `${backendUrl()}/api/auth/${provider}/callback`;
}

function frontendUrl(status) {
  const origin = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  const url = new URL('/', origin);
  url.searchParams.set('oauth', status);
  return url.href;
}

async function openIdClient(provider) {
  const { clientId, clientSecret, issuer } = providerConfig(provider);
  if (!providerIsConfigured(provider)) {
    const error = new Error(`El inicio de sesión con ${provider} no está configurado en el backend`);
    error.statusCode = 503;
    throw error;
  }
  if (configs.has(provider)) return configs.get(provider);

  const client = await import('openid-client');
  const config = await client.discovery(new URL(issuer), clientId, clientSecret);
  configs.set(provider, { client, config });
  return { client, config };
}

function stateCookieName(provider) {
  return `oauth_${provider}_state`;
}

async function start(provider, req, res) {
  const { client, config } = await openIdClient(provider);
  const state = client.randomState();
  const nonce = client.randomNonce();
  const codeVerifier = client.randomPKCECodeVerifier();
  const codeChallenge = await client.calculatePKCECodeChallenge(codeVerifier);
  const stateToken = jwt.sign(
    { provider, state, nonce, codeVerifier },
    process.env.JWT_SECRET,
    { expiresIn: '10m' }
  );

  res.cookie(stateCookieName(provider), stateToken, cookieOptions);
  const authorizationUrl = client.buildAuthorizationUrl(config, {
    redirect_uri: callbackUrl(provider),
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });
  res.redirect(authorizationUrl.href);
}

function verifiedIdentity(provider, claims) {
  if (!claims || typeof claims.sub !== 'string' || !claims.sub) {
    throw new Error('El proveedor no devolvió un identificador de usuario válido');
  }

  const email = typeof claims.email === 'string' ? claims.email.trim().toLowerCase() : '';
  if (!email || claims.email_verified !== true) {
    throw new Error(
      provider === 'microsoft'
        ? 'Microsoft debe devolver un correo verificado. Configura los claims opcionales email y email_verified en la aplicación.'
        : 'Google no confirmó que el correo esté verificado'
    );
  }

  if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('El proveedor devolvió un correo inválido');
  }

  const name = typeof claims.name === 'string' && claims.name.trim()
    ? claims.name.trim().slice(0, 100)
    : email.slice(0, 100);
  return { subject: claims.sub, email, name };
}

async function findOrCreateUser(provider, identity) {
  const client = await pool.connect();
  let transactionOpen = false;
  try {
    await client.query('BEGIN');
    transactionOpen = true;

    const linked = await client.query(
      `SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at
       FROM oauth_accounts oa
       JOIN users u ON u.id = oa.user_id
       WHERE oa.provider = $1 AND oa.provider_user_id = $2
       FOR UPDATE OF u`,
      [provider, identity.subject]
    );
    if (linked.rows[0]) {
      if (!linked.rows[0].is_active) throw new Error('La cuenta está desactivada');
      await client.query('COMMIT');
      return linked.rows[0];
    }

    let userResult = await client.query(
      'SELECT id, name, email, role, is_active, created_at FROM users WHERE email = $1 FOR UPDATE',
      [identity.email]
    );
    let user = userResult.rows[0];
    if (user && !user.is_active) throw new Error('La cuenta está desactivada');

    if (!user) {
      const passwordHash = await bcrypt.hash(crypto.randomBytes(48).toString('hex'), 12);
      userResult = await client.query(
        `INSERT INTO users (name, email, password)
         VALUES ($1, $2, $3)
         ON CONFLICT (email) DO NOTHING
         RETURNING id, name, email, role, is_active, created_at`,
        [identity.name, identity.email, passwordHash]
      );
      user = userResult.rows[0];
      if (!user) {
        userResult = await client.query(
          'SELECT id, name, email, role, is_active, created_at FROM users WHERE email = $1 FOR UPDATE',
          [identity.email]
        );
        user = userResult.rows[0];
      }
    }

    if (!user || !user.is_active) throw new Error('No fue posible crear o acceder a la cuenta');

    const account = await client.query(
      `INSERT INTO oauth_accounts (provider, provider_user_id, user_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (provider, provider_user_id) DO NOTHING
       RETURNING user_id`,
      [provider, identity.subject, user.id]
    );
    if (!account.rowCount) {
      const existing = await client.query(
        `SELECT u.id, u.name, u.email, u.role, u.is_active, u.created_at
         FROM oauth_accounts oa JOIN users u ON u.id = oa.user_id
         WHERE oa.provider = $1 AND oa.provider_user_id = $2
         FOR UPDATE OF u`,
        [provider, identity.subject]
      );
      if (!existing.rows[0] || !existing.rows[0].is_active) {
        throw new Error('No fue posible completar el inicio de sesión');
      }
      user = existing.rows[0];
    }

    await client.query('COMMIT');
    transactionOpen = false;
    return user;
  } catch (error) {
    if (transactionOpen) await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

exports.providers = (req, res) => {
  res.json({
    success: true,
    data: {
      google: providerIsConfigured('google'),
      microsoft: providerIsConfigured('microsoft')
    }
  });
};

exports.start = (provider) => asyncHandler((req, res) => start(provider, req, res));

exports.callback = (provider) => asyncHandler(async (req, res) => {
  const cookieName = stateCookieName(provider);
  const stateToken = req.cookies?.[cookieName];
  res.clearCookie(cookieName, { ...cookieOptions, maxAge: undefined });

  try {
    if (req.query.error) return res.redirect(frontendUrl('error'));
    if (typeof stateToken !== 'string') throw new Error('Falta el estado de autenticación');

    const state = jwt.verify(stateToken, process.env.JWT_SECRET);
    if (state.provider !== provider) throw new Error('Proveedor de autenticación no válido');

    const { client, config } = await openIdClient(provider);
    const tokens = await client.authorizationCodeGrant(
      config,
      new URL(req.originalUrl, backendUrl()),
      {
        expectedState: state.state,
        expectedNonce: state.nonce,
        pkceCodeVerifier: state.codeVerifier
      }
    );
    const identity = verifiedIdentity(provider, tokens.claims());
    const user = await findOrCreateUser(provider, identity);

    authController.setCookie(res, authController.tokenFor(user.id));
    req.user = { id: user.id };
    await logActivity(req, `user.login.${provider}`, 'user', user.id);
    return res.redirect(frontendUrl('success'));
  } catch (error) {
    console.error(`OAuth ${provider} callback failed:`, error.message);
    return res.redirect(frontendUrl('error'));
  }
});
