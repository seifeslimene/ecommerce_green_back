/**
 * @vercel/kv / @upstash/redis expect global fetch (Node 18+).
 * Older Node versions get `fetch` via node-fetch v2 (no modern-only syntax).
 */
import fetch from 'node-fetch';

if (typeof (globalThis as Record<string, unknown>).fetch !== 'function') {
    (globalThis as Record<string, unknown>).fetch = fetch;
}
