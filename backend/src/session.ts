// [REDIS vs IN-MEMORY]:
// The user requested an In-Memory map for now, but with Redis in mind for the future.
// We'll create an interface so swapping out the backend later is seamless.
// If you want to use Redis, you would import `ioredis` and implement these methods
// using `redis.set(key, JSON.stringify(val))` and `redis.get(key)`.

export interface SessionStore {
  get(key: string): Promise<any | null>
  set(key: string, value: any, ttlSeconds?: number): Promise<void>
  delete(key: string): Promise<void>
}

// In-Memory Map Implementation
export class InMemorySessionStore implements SessionStore {
  private store = new Map<string, { value: any; expiry: number | null }>()

  async get(key: string): Promise<any | null> {
    const item = this.store.get(key)
    if (!item) return null

    // Check expiration
    if (item.expiry && Date.now() > item.expiry) {
      this.store.delete(key)
      return null
    }

    return item.value
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    const expiry = ttlSeconds ? Date.now() + ttlSeconds * 1000 : null
    this.store.set(key, { value, expiry })
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key)
  }
}

// Singleton instance to use across the app
export const sessionStore = new InMemorySessionStore()

/*
// --- REDIS EXAMPLE (COMMENTED OUT FOR NOW) ---
import Redis from 'ioredis'

export class RedisSessionStore implements SessionStore {
  private redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379')

  async get(key: string): Promise<any | null> {
    const data = await this.redis.get(key)
    return data ? JSON.parse(data) : null
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds)
    } else {
      await this.redis.set(key, JSON.stringify(value))
    }
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key)
  }
}
*/
