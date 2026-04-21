const { http } = require('../utils/http')

const baseUrl = process.env.CAIYUN_BASE_URL || 'https://api.caiyunapp.com'
const token = process.env.CAIYUN_TOKEN

function ensureToken() {
  if (!token || token === 'YOUR_CAIYUN_TOKEN') {
    throw new Error('CAIYUN_TOKEN is not configured')
  }
}

async function getMinutelyWeather({ lat, lon }) {
  ensureToken()

  const response = await http.get(`${baseUrl}/v2.6/${token}/${lon},${lat}/weather`, {
    params: {
      alert: true,
      dailysteps: 1,
      hourlysteps: 24
    }
  })

  if (response.data.status !== 'ok') {
    throw new Error(response.data.error || 'Caiyun request failed')
  }

  return response.data.result || {}
}

module.exports = {
  getMinutelyWeather
}
