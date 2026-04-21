const { searchCity } = require('../services/qweatherService')
const { getCache, setCache } = require('../utils/cache')

async function searchGeo(req, res) {
  try {
    const q = String(req.query.q || '').trim()

    if (!q) {
      return res.status(400).json({
        message: 'q is required'
      })
    }

    const cacheKey = `geo:${q.toLowerCase()}`
    const cached = getCache(cacheKey)

    if (cached) {
      return res.json(cached)
    }

    const list = await searchCity({ q })
    const data = {
      list: list.map((item) => ({
        id: item.id,
        name: item.name,
        province: item.adm1,
        city: item.adm2,
        lat: item.lat,
        lon: item.lon
      }))
    }

    setCache(cacheKey, data, 30 * 60 * 1000)
    res.json(data)
  } catch (error) {
    console.error(error.response?.data || error.message)

    res.status(500).json({
      message: 'failed to search city'
    })
  }
}

module.exports = {
  searchGeo
}
