const CACHE_KEY = 'weather-bundle-cache'
const CACHE_TTL = 30 * 60 * 1000

function getCachedBundle(lat, lon) {
  try {
    const cached = wx.getStorageSync(CACHE_KEY)
    if (!cached || !cached.timestamp || !cached.data) return null
    if (Date.now() - cached.timestamp > CACHE_TTL) return null
    if (lat !== undefined && cached.key && cached.key !== `${lat},${lon}`) return null
    return cached.data
  } catch (_) { return null }
}

function setCachedBundle(key, data) {
  try {
    wx.setStorageSync(CACHE_KEY, { key, data, timestamp: Date.now() })
  } catch (_) { }
}

module.exports = { getCachedBundle, setCachedBundle }
