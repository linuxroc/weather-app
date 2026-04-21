const CURRENT_CITY_KEY = 'current_city'
const HISTORY_CITY_KEY = 'history_city'
const SAVED_CITIES_KEY = 'saved_cities'

function getCurrentCity() {
  return wx.getStorageSync(CURRENT_CITY_KEY) || null
}

function setCurrentCity(city) {
  wx.setStorageSync(CURRENT_CITY_KEY, city)
}

function clearCurrentCity() {
  wx.removeStorageSync(CURRENT_CITY_KEY)
}

function getHistoryCities() {
  return wx.getStorageSync(HISTORY_CITY_KEY) || []
}

function addHistoryCity(city) {
  const current = getHistoryCities().filter((item) => item.id !== city.id)
  const next = [city, ...current].slice(0, 8)
  wx.setStorageSync(HISTORY_CITY_KEY, next)
}

function getSavedCities() {
  return wx.getStorageSync(SAVED_CITIES_KEY) || []
}

function addSavedCity(city) {
  const existing = getSavedCities()
  if (existing.find((c) => c.id === city.id)) return
  const next = [...existing, {
    id: city.id,
    name: city.name,
    province: city.province,
    city: city.city,
    lat: city.lat,
    lon: city.lon
  }]
  wx.setStorageSync(SAVED_CITIES_KEY, next.slice(0, 12))
}

function removeSavedCity(id) {
  const next = getSavedCities().filter((c) => c.id !== id)
  wx.setStorageSync(SAVED_CITIES_KEY, next)
}

module.exports = {
  getCurrentCity,
  setCurrentCity,
  clearCurrentCity,
  getHistoryCities,
  addHistoryCity,
  getSavedCities,
  addSavedCity,
  removeSavedCity
}
