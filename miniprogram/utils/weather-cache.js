const CACHE_KEY = 'weather-bundle-cache'
const CACHE_TTL = 30 * 60 * 1000

// 返回 { data, timestamp }，timestamp 为数据获取时间
function getCachedEntry(lat, lon) {
  try {
    const cached = wx.getStorageSync(CACHE_KEY)
    if (!cached || !cached.timestamp || !cached.data) return null
    if (Date.now() - cached.timestamp > CACHE_TTL) return null
    if (lat !== undefined && cached.key && cached.key !== `${lat},${lon}`) return null
    return { data: cached.data, timestamp: cached.timestamp }
  } catch (_) { return null }
}

function getCachedBundle(lat, lon) {
  const entry = getCachedEntry(lat, lon)
  return entry ? entry.data : null
}

function setCachedBundle(key, data) {
  try {
    wx.setStorageSync(CACHE_KEY, { key, data, timestamp: Date.now() })
  } catch (_) { }
}

module.exports = { getCachedEntry, getCachedBundle, setCachedBundle }
