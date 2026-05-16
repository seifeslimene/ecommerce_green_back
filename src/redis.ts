import { createClient, type VercelKV } from '@vercel/kv';
import Redis from 'ioredis';

type TokenRedis = {
    get(key: string): Promise<string | null>;
    del(key: string): Promise<number>;
    set(
        key: string,
        value: string | number,
        opts?: { ex?: number },
    ): Promise<void>;
};

function wrapKv(kv: VercelKV): TokenRedis {
    return {
        get: async (key) => (await kv.get<string>(key)) ?? null,
        set: async (key, value, opts?) => {
            if (opts?.ex != null) {
                await kv.set(key, value, { ex: opts.ex });
            } else {
                await kv.set(key, value);
            }
        },
        del: (key) => kv.del(key),
    };
}

function wrapIoredis(r: Redis): TokenRedis {
    return {
        get: async (key) => r.get(key),
        set: async (key, value, opts?) => {
            const v = String(value);
            if (opts?.ex != null) await r.set(key, v, 'EX', opts.ex);
            else await r.set(key, v);
        },
        del: (key) => r.del(key),
    };
}

function createRedis(): TokenRedis {
    const url = process.env.KV_REST_API_URL;
    const token = process.env.KV_REST_API_TOKEN;
    const forceLocal =
        process.env.REDIS_FORCE_LOCAL === '1' ||
        process.env.REDIS_FORCE_LOCAL === 'true';

    if (url && token && !forceLocal) {
        return wrapKv(createClient({ url, token }));
    }

    if (forceLocal && url && token) {
        console.warn(
            '[redis] REDIS_FORCE_LOCAL enabled; ignoring KV_* and using ioredis ' +
                '(REDIS_URL or redis://localhost:6379).',
        );
    } else if (!url || !token) {
        console.warn(
            '[redis] KV_REST_* not fully set; using ioredis. ' +
                'Set REDIS_URL or default redis://localhost:6379.',
        );
    }

    const r = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    return wrapIoredis(r);
}

export const redis = createRedis();
