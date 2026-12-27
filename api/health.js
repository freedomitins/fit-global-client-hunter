import { sendJson } from '../lib/util.js';
export default function handler(req, res) {
  sendJson(res, 200, { ok: true, app: 'FIT Global Client Hunter', version: '1.0.0', zerobounceConfigured: Boolean(process.env.ZEROBOUNCE_API_KEY), time: new Date().toISOString() });
}
