function ensureToken(env) {
  if (!env.CAIYUN_TOKEN || env.CAIYUN_TOKEN === 'YOUR_CAIYUN_TOKEN') {
    throw new Error('CAIYUN_TOKEN is not configured')
  }
}

export async function getMinutelyWeather({ lat, lon, env }) {
  ensureToken(env)

  const url = `${env.CAIYUN_BASE_URL}/v2.6/${env.CAIYUN_TOKEN}/${lon},${lat}/weather`
  const search = new URLSearchParams({
    alert: 'true',
    dailysteps: '1',
    hourlysteps: '24'
  })

  const response = await fetch(`${url}?${search.toString()}`, {
    cf: { cacheTtl: 180, cacheEverything: true }
  })

  if (!response.ok) {
    throw new Error(`Caiyun HTTP ${response.status}`)
  }

  const data = await response.json()
  if (data.status !== 'ok') {
    throw new Error(data.error || 'Caiyun request failed')
  }
  return data.result || {}
}
