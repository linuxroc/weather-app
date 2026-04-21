import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { buildWeatherBundle } from './mapper.js'
import { searchCity } from './qweather.js'

const WEATHER_TTL = 600
const GEO_TTL = 1800

const app = new Hono()

app.use('*', cors())

async function withCache(c, key, ttl, build) {
  const cache = caches.default
  const origin = new URL(c.req.url).origin
  const cacheKey = new Request(`${origin}/__cache/${encodeURIComponent(key)}`)

  const hit = await cache.match(cacheKey)
  if (hit) {
    const data = await hit.json()
    c.header('X-Cache', 'HIT')
    c.header('X-Cache-Key', key)
    return c.json(data)
  }

  const result = await build()
  const body = JSON.stringify(result)

  const cacheResp = new Response(body, {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': `public, max-age=${ttl}`
    }
  })
  c.executionCtx.waitUntil(cache.put(cacheKey, cacheResp))

  c.header('X-Cache', 'MISS')
  c.header('X-Cache-Key', key)
  return c.json(result)
}

app.get('/', (c) => c.json({ message: 'weather worker is running' }))

app.get('/api/health', (c) => c.json({
  ok: true,
  service: 'weather-worker',
  time: new Date().toISOString()
}))

app.get('/api/weather', async (c) => {
  const latRaw = c.req.query('lat')
  const lonRaw = c.req.query('lon')
  if (!latRaw || !lonRaw) {
    return c.json({ message: 'lat and lon are required' }, 400)
  }

  const lat = Number(latRaw).toFixed(2)
  const lon = Number(lonRaw).toFixed(2)
  if (Number.isNaN(+lat) || Number.isNaN(+lon)) {
    return c.json({ message: 'invalid lat/lon' }, 400)
  }

  try {
    return await withCache(c, `weather:${lat},${lon}`, WEATHER_TTL, () =>
      buildWeatherBundle({ lat, lon, env: c.env })
    )
  } catch (err) {
    console.error('[weather]', err?.message || err)
    return c.json({ message: 'failed to fetch weather', detail: err?.message }, 500)
  }
})

app.get('/api/geo/search', async (c) => {
  const q = String(c.req.query('q') || '').trim()
  if (!q) {
    return c.json({ message: 'q is required' }, 400)
  }

  try {
    return await withCache(c, `geo:${q.toLowerCase()}`, GEO_TTL, async () => {
      const list = await searchCity({ q, env: c.env })
      return {
        list: list.map((item) => ({
          id: item.id,
          name: item.name,
          province: item.adm1,
          city: item.adm2,
          lat: item.lat,
          lon: item.lon
        }))
      }
    })
  } catch (err) {
    console.error('[geo]', err?.message || err)
    return c.json({ message: 'failed to search city', detail: err?.message }, 500)
  }
})

app.notFound((c) => c.json({ message: 'not found' }, 404))

export default app
