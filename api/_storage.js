const fs = require('fs');
const path = require('path');

const WEDDING_SLUG = 'ashin-safa';
const DEFAULT_PIN = 'ashin2027';

// Local storage file paths (supports both serverless /tmp and local .data)
const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, 'rsvps.json');
const TMP_DATA_FILE = '/tmp/rsvps_ashin_safa.json';

function getAdminPin() {
  return process.env.RSVP_ADMIN_PIN || DEFAULT_PIN;
}

function verifyAdminAuth(req) {
  const pin = getAdminPin();
  const headerPin = req.headers['x-admin-pin'];
  const queryPin = req.query ? req.query.pin : null;
  const authHeader = req.headers['authorization'];
  let bearerPin = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    bearerPin = authHeader.substring(7).trim();
  }

  const provided = headerPin || queryPin || bearerPin;
  return provided && String(provided).trim() === String(pin).trim();
}

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (url && key) {
    return { url: url.trim().replace(/\/$/, ''), key: key.trim() };
  }
  return null;
}

function buildSupabaseHeaders(key, extra = {}) {
  const headers = { apikey: key, ...extra };
  // Modern sb_secret_ / sb_publishable_ keys are not JWTs and must only use the apikey header
  if (!String(key).startsWith('sb_')) {
    headers['Authorization'] = `Bearer ${key}`;
  }
  return headers;
}

function readLocalStore() {
  const fileToRead = fs.existsSync(LOCAL_DATA_FILE) ? LOCAL_DATA_FILE : (fs.existsSync(TMP_DATA_FILE) ? TMP_DATA_FILE : null);
  if (!fileToRead) return [];

  try {
    const raw = fs.readFileSync(fileToRead, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.error('Error reading local RSVP file:', e);
    return [];
  }
}

function writeLocalStore(records) {
  try {
    // Try .data in project root
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      try { fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true }); } catch (err) {}
    }
    if (fs.existsSync(LOCAL_DATA_DIR)) {
      fs.writeFileSync(LOCAL_DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
    }
  } catch (e) {}

  try {
    // Also save in /tmp for serverless runtime
    fs.writeFileSync(TMP_DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
  } catch (e) {}
}

async function saveRSVP(record) {
  const supabase = getSupabaseConfig();
  let supabaseSuccess = false;
  let storageError = null;

  const item = {
    wedding_slug: WEDDING_SLUG,
    name: record.name,
    phone: record.phone || '',
    attendance: record.attendance,
    guest_count: Number(record.guestCount) || (record.attendance === 'attending' ? 1 : 0),
    wishes: record.wishes || '',
    created_at: record.timestamp || new Date().toISOString()
  };

  if (supabase) {
    try {
      const res = await fetch(`${supabase.url}/rest/v1/rsvps`, {
        method: 'POST',
        headers: buildSupabaseHeaders(supabase.key, {
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        }),
        body: JSON.stringify(item)
      });

      if (res.ok) {
        supabaseSuccess = true;
      } else {
        const text = await res.text();
        storageError = `HTTP ${res.status}: ${text}`;
        console.warn('Supabase insert warning:', res.status, text);
      }
    } catch (err) {
      storageError = err.message;
      console.warn('Supabase fetch error:', err.message);
    }
  } else {
    storageError = `Missing env: ${!process.env.SUPABASE_URL ? 'SUPABASE_URL ' : ''}${!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY) ? 'SUPABASE_KEY' : ''}`.trim();
  }

  // Always keep local/tmp cache in sync
  const current = readLocalStore();
  const entryWithId = {
    id: 'local_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6),
    ...item
  };
  current.unshift(entryWithId);
  writeLocalStore(current);

  return {
    success: true,
    storedIn: supabaseSuccess ? 'supabase' : 'local_store',
    storageError,
    record: entryWithId
  };
}

async function getRSVPs() {
  const supabase = getSupabaseConfig();

  if (supabase) {
    try {
      const res = await fetch(
        `${supabase.url}/rest/v1/rsvps?wedding_slug=eq.${WEDDING_SLUG}&order=created_at.desc`,
        {
          headers: buildSupabaseHeaders(supabase.key, {
            'Accept': 'application/json'
          })
        }
      );

      if (res.ok) {
        const records = await res.json();
        if (Array.isArray(records)) {
          return { source: 'supabase', records };
        }
      }
    } catch (err) {
      console.warn('Supabase fetch failed, falling back to local store:', err.message);
    }
  }

  const local = readLocalStore();
  return { source: 'local_store', records: local.filter(r => r.wedding_slug === WEDDING_SLUG) };
}

module.exports = {
  WEDDING_SLUG,
  getAdminPin,
  verifyAdminAuth,
  getSupabaseConfig,
  saveRSVP,
  getRSVPs
};
