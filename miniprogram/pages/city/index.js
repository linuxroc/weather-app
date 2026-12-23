const { request } = require('../../utils/request')
const { getWeatherTheme } = require('../../utils/weather-theme')
const {
  getHistoryCities,
  addHistoryCity,
  setCurrentCity,
  clearCurrentCity,
  getSavedCities,
  addSavedCity,
  removeSavedCity
} = require('../../utils/city-storage')

const app = getApp()

const hotCities = [
  { id: '101010100', name: '北京', province: '北京', city: '北京', lat: '39.9042', lon: '116.4074' },
  { id: '101020100', name: '上海', province: '上海', city: '上海', lat: '31.2304', lon: '121.4737' },
  { id: '101280101', name: '广州', province: '广东', city: '广州', lat: '23.1291', lon: '113.2644' },
  { id: '101280601', name: '深圳', province: '广东', city: '深圳', lat: '22.5431', lon: '114.0579' },
  { id: '101210101', name: '杭州', province: '浙江', city: '杭州', lat: '30.2741', lon: '120.1551' },
  { id: '101030100', name: '天津', province: '天津', city: '天津', lat: '39.3434', lon: '117.3616' }
]

const PLACEHOLDER_THEME = getWeatherTheme()

function cardBackground(theme) {
  const [a, b, c] = theme.gradient
  return `background-color: ${a}; background-image: linear-gradient(160deg, ${a} 0%, ${b} 60%, ${c || b} 100%);`
}

function emptyCard(city, extra = {}) {
  return {
    ...city,
    tempText: '--',
    conditionText: '加载中',
    hiLo: '',
    bgStyle: cardBackground(PLACEHOLDER_THEME),
    ...extra
  }
}

function toCard(city, data) {
  const now = data?.now || {}
  const today = (data?.daily || [])[0]
  return {
    ...city,
    tempText: now.temp !== undefined ? `${now.temp}°` : '--',
    conditionText: now.text || '',
    hiLo: today ? `最高 ${today.tempMax}° 最低 ${today.tempMin}°` : '',
    bgStyle: cardBackground(getWeatherTheme(now, data?.astro))
  }
}

function fetchWeather(lat, lon) {
  return request({ url: '/weather', data: { lat, lon } })
}

Page({
  data: {
    keyword: '',
    focused: false,
    loading: false,
    result: [],
    historyCities: [],
    hotCities,
    emptyText: '',
    locationCard: null,
    savedCards: []
  },

  onShow() {
    const saved = getSavedCities()
    this.setData({
      historyCities: getHistoryCities(),
      locationCard: this.data.locationCard || emptyCard({ id: '__location__', name: '我的位置', province: '' }),
      savedCards: saved.map((c) => emptyCard(c))
    })
    this.loadLocationWeather()
    this.loadSavedWeather()
  },

  onUnload() {
    if (this.timer) clearTimeout(this.timer)
  },

  async loadLocationWeather() {
    try {
      const loc = await new Promise((resolve, reject) => {
        wx.getLocation({ type: 'gcj02', success: resolve, fail: reject })
      })
      const data = await fetchWeather(loc.latitude, loc.longitude)
      const card = toCard({ id: '__location__', name: '我的位置' }, data)
      card.province = data?.location?.name || ''
      this.setData({ locationCard: card })
    } catch (_) {
      this.setData({
        locationCard: emptyCard({ id: '__location__', name: '我的位置', province: '' }, { conditionText: '点按以使用当前位置' })
      })
    }
  },

  async loadSavedWeather() {
    const saved = getSavedCities()
    if (!saved.length) return

    const results = await Promise.all(saved.map(async (c) => {
      try {
        return toCard(c, await fetchWeather(c.lat, c.lon))
      } catch (_) {
        return emptyCard(c, { conditionText: '加载失败' })
      }
    }))

    this.setData({ savedCards: results })
  },

  handleFocus() {
    this.setData({ focused: true })
  },

  handleCancel() {
    if (this.timer) clearTimeout(this.timer)
    this.setData({ keyword: '', focused: false, result: [], loading: false, emptyText: '' })
    wx.hideKeyboard && wx.hideKeyboard()
  },

  handleClear() {
    if (this.timer) clearTimeout(this.timer)
    this.setData({ keyword: '', result: [], loading: false, emptyText: '' })
  },

  handleInput(event) {
    const keyword = event.detail.value
    this.setData({ keyword })

    if (this.timer) clearTimeout(this.timer)

    if (!keyword.trim()) {
      this.setData({ result: [], loading: false, emptyText: '' })
      return
    }

    this.timer = setTimeout(() => { this.search(keyword.trim()) }, 300)
  },

  // 搜索返回时关键词已变化：结果作废；若关键词已清空，顺带结束加载态
  isStale(keyword) {
    const current = this.data.keyword.trim()
    if (keyword === current) return false
    if (!current) this.setData({ loading: false })
    return true
  },

  async search(keyword) {
    this.setData({ loading: true })

    try {
      const data = await request({ url: '/geo/search', data: { q: keyword } })
      if (this.isStale(keyword)) return

      const result = data.list || []
      this.setData({
        result,
        loading: false,
        emptyText: result.length ? '' : `没有找到“${keyword}”`
      })
    } catch (error) {
      if (this.isStale(keyword)) return
      this.setData({ loading: false, result: [], emptyText: '搜索失败，请稍后重试' })
    }
  },

  handleSelect(event) {
    const city = event.currentTarget.dataset.city
    addSavedCity(city)
    setCurrentCity(city)
    addHistoryCity(city)
    if (app && app.globalData) app.globalData.selectedCity = city
    wx.navigateBack()
  },

  handleSelectSaved(event) {
    const city = event.currentTarget.dataset.city
    setCurrentCity(city)
    if (app && app.globalData) app.globalData.selectedCity = city
    wx.navigateBack()
  },

  handleRemoveSaved(event) {
    const { id, name } = event.currentTarget.dataset
    wx.showActionSheet({
      alertText: name,
      itemList: ['从列表中移除'],
      itemColor: '#FF3B30',
      success: (res) => {
        if (res.tapIndex !== 0) return
        removeSavedCity(id)
        this.setData({ savedCards: this.data.savedCards.filter((c) => c.id !== id) })
      }
    })
  },

  handleUseLocation() {
    clearCurrentCity()
    if (app && app.globalData) app.globalData.selectedCity = null
    wx.navigateBack()
  }
})
