const { http } = require('../utils/http')

const weatherBaseUrl = process.env.QWEATHER_BASE_URL || 'https://devapi.qweather.com/v7'
const geoBaseUrl = process.env.QWEATHER_GEO_URL || 'https://geoapi.qweather.com/v2'
const key = process.env.QWEATHER_KEY

function ensureKey() {
  if (!key || key === 'YOUR_QWEATHER_KEY') {
    throw new Error('QWEATHER_KEY is not configured')
  }
}

async function request(url, params) {
  ensureKey()
  const response = await http.get(url, {
    params: {
      ...params,
      key
    }
  })

  if (response.data.code && response.data.code !== '200') {
    throw new Error(response.data.message || `QWeather request failed: ${response.data.code}`)
  }

  return response.data
}

async function getNowWeather({ lat, lon }) {
  const data = await request(`${weatherBaseUrl}/weather/now`, { location: `${lon},${lat}` })
  return data.now
}

async function getHourlyWeather({ lat, lon }) {
  const data = await request(`${weatherBaseUrl}/weather/24h`, { location: `${lon},${lat}` })
  return data.hourly || []
}

async function getDailyWeather({ lat, lon }) {
  const data = await request(`${weatherBaseUrl}/weather/7d`, { location: `${lon},${lat}` })
  return data.daily || []
}

async function getAirNow({ lat, lon }) {
  const data = await request(`${weatherBaseUrl}/air/now`, { location: `${lon},${lat}` })
  return data.now || null
}

async function reverseGeo({ lat, lon }) {
  const data = await request(`${geoBaseUrl}/city/lookup`, { location: `${lon},${lat}` })
  return data.location?.[0] || null
}

async function searchCity({ q }) {
  const data = await request(`${geoBaseUrl}/city/lookup`, { location: q, number: 10 })
  return data.location || []
}

async function getIndices({ lat, lon }) {
  const data = await request(`${weatherBaseUrl}/indices/1d`, {
    location: `${lon},${lat}`,
    type: '1,2,3,5,6,9,14,15'
  })

  return data.daily || []
}

// 分钟级降水（仅支持中国境内）：未来两小时每 5 分钟一个点
async function getMinutelyPrecip({ lat, lon }) {
  const data = await request(`${weatherBaseUrl}/minutely/5m`, { location: `${lon},${lat}` })
  return { summary: data.summary || '', minutely: data.minutely || [] }
}

module.exports = {
  getMinutelyPrecip,
  getNowWeather,
  getHourlyWeather,
  getDailyWeather,
  getAirNow,
  reverseGeo,
  searchCity,
  getIndices
}
