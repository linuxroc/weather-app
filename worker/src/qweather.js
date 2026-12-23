function ensureKey(env) {
  if (!env.QWEATHER_KEY || env.QWEATHER_KEY === 'YOUR_QWEATHER_KEY') {
    throw new Error('QWEATHER_KEY is not configured')
  }
}

async function qwRequest(url, params, env) {
  ensureKey(env)

  const search = new URLSearchParams({ ...params, key: env.QWEATHER_KEY })
  const response = await fetch(`${url}?${search.toString()}`, {
    cf: { cacheTtl: 300, cacheEverything: true }
  })

  if (!response.ok) {
    throw new Error(`QWeather HTTP ${response.status}`)
  }

  const data = await response.json()
  if (data.code && data.code !== '200') {
    throw new Error(data.message || `QWeather code ${data.code}`)
  }
  return data
}

export async function getNowWeather({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/weather/now`, { location: `${lon},${lat}` }, env)
  return data.now
}

export async function getHourlyWeather({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/weather/24h`, { location: `${lon},${lat}` }, env)
  return data.hourly || []
}

export async function getDailyWeather({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/weather/7d`, { location: `${lon},${lat}` }, env)
  return data.daily || []
}

export async function getAirNow({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/air/now`, { location: `${lon},${lat}` }, env)
  return data.now || null
}

export async function reverseGeo({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_GEO_URL}/city/lookup`, { location: `${lon},${lat}` }, env)
  return data.location?.[0] || null
}

export async function searchCity({ q, env }) {
  const data = await qwRequest(`${env.QWEATHER_GEO_URL}/city/lookup`, { location: q, number: 10 }, env)
  return data.location || []
}

export async function getIndices({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/indices/1d`, {
    location: `${lon},${lat}`,
    type: '1,2,3,5,6,9,14,15'
  }, env)
  return data.daily || []
}

// Workers 运行在 UTC，直接取本地日期会让北京时间 0~8 点拿到前一天的日出日落和月相，
// 所以按北京时间（UTC+8）计算日期。
const CN_OFFSET_MS = 8 * 60 * 60 * 1000

function ymd(d = new Date()) {
  const cn = new Date(d.getTime() + CN_OFFSET_MS)
  const y = cn.getUTCFullYear()
  const m = String(cn.getUTCMonth() + 1).padStart(2, '0')
  const day = String(cn.getUTCDate()).padStart(2, '0')
  return `${y}${m}${day}`
}

export async function getSunAstronomy({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/astronomy/sun`, {
    location: `${lon},${lat}`,
    date: ymd()
  }, env)
  return { sunrise: data.sunrise, sunset: data.sunset }
}

export async function getMoonAstronomy({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/astronomy/moon`, {
    location: `${lon},${lat}`,
    date: ymd()
  }, env)
  const phase = (data.moonPhase && data.moonPhase[0]) || {}
  return {
    moonrise: data.moonrise,
    moonset: data.moonset,
    phaseName: phase.name || '',
    illumination: phase.illumination || ''
  }
}

// 分钟级降水（仅支持中国境内）：未来两小时每 5 分钟一个点
export async function getMinutelyPrecip({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/minutely/5m`, {
    location: `${lon},${lat}`
  }, env)
  return { summary: data.summary || '', minutely: data.minutely || [] }
}

export async function getWarningNow({ lat, lon, env }) {
  const data = await qwRequest(`${env.QWEATHER_BASE_URL}/warning/now`, {
    location: `${lon},${lat}`
  }, env)
  return data.warning || []
}
