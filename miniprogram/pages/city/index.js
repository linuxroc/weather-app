const { request } = require('../../utils/request')
const { mapWeatherCode } = require('../../utils/weather-code')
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

Page({
  data: {
    keyword: '',
    loading: false,
    result: [],
    historyCities: [],
    hotCities,
    emptyText: '输入城市名开始搜索',
    searchingKeyword: '',
    savedCards: [],
    themeMode: 'light'
  },

  onLoad() {
    this.themeCb = (mode) => this.setData({ themeMode: mode })
    if (app && app.subscribeTheme) app.subscribeTheme(this.themeCb)
  },

  onUnload() {
    if (app && app.unsubscribeTheme && this.themeCb) app.unsubscribeTheme(this.themeCb)
  },

  onShow() {
    const themeMode = (app && app.globalData && app.globalData.themeMode) || 'light'
    const saved = getSavedCities()
    this.setData({
      themeMode,
      historyCities: getHistoryCities(),
      savedCards: saved.map((c) => ({
        ...c,
        tempText: '--',
        conditionText: '加载中',
        theme: 'cloudy'
      }))
    })
    this.loadSavedWeather()
  },

  async loadSavedWeather() {
    const saved = getSavedCities()
    if (!saved.length) return

    const results = await Promise.all(saved.map(async (c) => {
      try {
        const data = await request({ url: '/weather', data: { lat: c.lat, lon: c.lon } })
        return {
          ...c,
          tempText: data?.now?.temp !== undefined ? `${data.now.temp}°` : '--',
          conditionText: data?.now?.text || '',
          theme: mapWeatherCode(data?.now?.code)
        }
      } catch (_) {
        return { ...c, tempText: '--', conditionText: '加载失败', theme: 'cloudy' }
      }
    }))

    this.setData({ savedCards: results })
  },

  handleInput(event) {
    const keyword = event.detail.value
    this.setData({ keyword })

    if (this.timer) clearTimeout(this.timer)

    if (!keyword.trim()) {
      this.setData({ result: [], loading: false, emptyText: '输入城市名开始搜索' })
      return
    }

    this.timer = setTimeout(() => { this.search(keyword.trim()) }, 300)
  },

  async search(keyword) {
    this.setData({ loading: true, searchingKeyword: keyword })

    try {
      const data = await request({ url: '/geo/search', data: { q: keyword } })
      if (keyword !== this.data.keyword.trim()) return

      const result = data.list || []
      this.setData({
        result,
        loading: false,
        emptyText: result.length ? '' : '没有找到匹配城市'
      })
    } catch (error) {
      if (keyword !== this.data.keyword.trim()) return
      this.setData({ loading: false, result: [], emptyText: '搜索失败，请稍后重试' })
      wx.showToast({ title: error.message || '搜索失败', icon: 'none' })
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
    const id = event.currentTarget.dataset.id
    wx.showModal({
      title: '移除城市',
      content: '确定从收藏中移除这个城市吗？',
      success: (res) => {
        if (!res.confirm) return
        removeSavedCity(id)
        const next = this.data.savedCards.filter((c) => c.id !== id)
        this.setData({ savedCards: next })
      }
    })
  },

  handleUseLocation() {
    clearCurrentCity()
    if (app && app.globalData) app.globalData.selectedCity = null
    wx.navigateBack()
  }
})
