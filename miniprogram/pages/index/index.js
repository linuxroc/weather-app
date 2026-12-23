const { request } = require('../../utils/request')
const { getWeatherTheme } = require('../../utils/weather-theme')
const { getCurrentCity } = require('../../utils/city-storage')
const { getCachedEntry, setCachedBundle } = require('../../utils/weather-cache')
const view = require('../../utils/weather-view')

const app = getApp()

// 自定义导航栏：根据状态栏和胶囊按钮计算顶部区域
function getLayout() {
  let statusBarHeight = 20
  let windowWidth = 375
  let windowHeight = 667
  try {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    statusBarHeight = info.statusBarHeight || statusBarHeight
    windowWidth = info.windowWidth || windowWidth
    windowHeight = info.windowHeight || windowHeight
  } catch (_) { }

  let menu = null
  try {
    menu = wx.getMenuButtonBoundingClientRect()
  } catch (_) { }
  if (!menu || !menu.height) {
    menu = { top: statusBarHeight + 4, height: 32, left: windowWidth - 95 }
  }

  const gap = Math.max(menu.top - statusBarHeight, 4)
  const navHeight = menu.top + menu.height + gap
  const rpx = windowWidth / 750

  return {
    statusBarHeight,
    navHeight,
    scrollHeight: windowHeight - navHeight,
    sideInset: Math.max(windowWidth - menu.left + 8, 16),
    collapseAt: Math.round(300 * rpx)
  }
}

Page({
  data: {
    layout: getLayout(),
    loading: true,
    error: '',
    errorType: '',
    errorDesc: '',
    locationDenied: false,
    usingCurrentLocation: true,
    refreshing: false,
    collapsed: false,
    weather: null,
    theme: getWeatherTheme(),
    hero: null,
    alertItem: null,
    alertAccent: '',
    showMinutely: false,
    hourlySummary: '',
    aqiView: null,
    uvView: null,
    sunView: null,
    windView: null,
    feelsView: null,
    humidityView: null,
    visView: null,
    pressureView: null,
    precipView: null,
    moonView: null,
    adviceList: [],
    updatedText: '',
    drawerVisible: false,
    drawerItem: null
  },

  onLoad() {
    this.safeSetData({ layout: getLayout() })
  },

  onShow() {
    this.destroyed = false
    this.loadEntryWeather()
  },

  onHide() {
    this.destroyed = true
  },

  onUnload() {
    this.destroyed = true
  },

  handleRefresh() {
    this.safeSetData({ refreshing: true })
    const task = this.loadByLocation()
    Promise.resolve(task).finally(() => {
      setTimeout(() => this.safeSetData({ refreshing: false }), 350)
    })
  },

  // 滚过大标题后，在导航栏显示紧凑标题（只在跨过阈值时 setData）
  handleScroll(e) {
    const collapsed = e.detail.scrollTop > this.data.layout.collapseAt
    if (collapsed !== this.data.collapsed) {
      this.safeSetData({ collapsed })
    }
  },

  onShareAppMessage() {
    const cityName = this.data.weather?.location?.name || '天气'

    return {
      title: `${cityName}天气`,
      path: '/pages/index/index'
    }
  },

  safeSetData(payload) {
    if (this.destroyed) {
      return
    }

    this.setData(payload)
  },

  classifyError(error, denied = false) {
    if (denied) return 'location'
    const msg = (error?.message || error?.errMsg || '').toLowerCase()
    if (/timeout|超时/.test(msg)) return 'timeout'
    if (/fail|network|网络/.test(msg)) return 'network'
    if (/500|failed to fetch|服务|upstream|qweather/.test(msg)) return 'server'
    return 'unknown'
  },

  getErrorInfo(type) {
    const map = {
      location: {
        title: '定位权限未开启',
        desc: '授权定位才能查询当前所在城市的天气，也可以手动选择一个城市'
      },
      timeout: {
        title: '请求超时',
        desc: '服务器响应较慢，请稍后再试一次'
      },
      network: {
        title: '网络连接失败',
        desc: '请检查你的网络连接，或切换 Wi-Fi 与移动网络'
      },
      server: {
        title: '服务暂时不可用',
        desc: '我们正在恢复，请稍后再试'
      },
      unknown: {
        title: '加载失败',
        desc: '请稍后重试，或手动选择城市'
      }
    }
    return map[type] || map.unknown
  },

  normalizeWeather(weather = {}) {
    const defaultIdx = { level: '', text: '' }
    const indices = weather.extra?.indices || {}

    return {
      ...weather,
      astro: weather.astro || {},
      extra: {
        ...(weather.extra || {}),
        indices: {
          sport: indices.sport || defaultIdx,
          carWash: indices.carWash || defaultIdx,
          dressing: indices.dressing || defaultIdx,
          uv: indices.uv || defaultIdx,
          travel: indices.travel || defaultIdx,
          cold: indices.cold || defaultIdx,
          makeup: indices.makeup || defaultIdx,
          drying: indices.drying || defaultIdx
        },
        farmingTip: weather.extra?.farmingTip || ''
      },
      minutely: weather.minutely || {
        summary: '暂无分钟级降水数据',
        bars: []
      },
      daily: weather.daily || [],
      hourly: weather.hourly || [],
      now: weather.now || {},
      location: weather.location || {}
    }
  },

  buildAdviceList(extra = {}) {
    const indices = extra?.indices || {}
    const items = [
      { key: 'dressing', label: '穿衣', data: indices.dressing },
      { key: 'sport', label: '运动', data: indices.sport },
      { key: 'uv', label: '紫外线', data: indices.uv },
      { key: 'cold', label: '感冒', data: indices.cold },
      { key: 'travel', label: '出行', data: indices.travel },
      { key: 'carWash', label: '洗车', data: indices.carWash },
      { key: 'drying', label: '晾晒', data: indices.drying }
    ]

    const list = items
      .filter((it) => it.data && (it.data.level || it.data.text))
      .map((it) => ({
        label: it.label,
        level: it.data.level || '',
        text: it.data.text || ''
      }))

    if (extra?.farmingTip) {
      list.push({ label: '农事', level: '建议', text: extra.farmingTip })
    }

    return list
  },

  getAlertItem(extra = {}) {
    const alerts = extra?.alerts || []
    if (!alerts.length) return null
    const first = alerts[0]
    if (typeof first === 'string') return { title: first, text: first, severityColor: 'orange' }
    return first
  },

  buildHero(weather) {
    const { now, location, daily } = weather
    const today = daily[0]
    const cityName = location.name || '当前位置'
    const usingCurrent = this.data.usingCurrentLocation
    const hasTemp = now.temp !== undefined && now.temp !== null

    return {
      title: usingCurrent ? '我的位置' : cityName,
      subtitle: usingCurrent ? cityName : (location.province || ''),
      cityName,
      tempValue: hasTemp ? String(now.temp) : '--',
      tempText: hasTemp ? `${now.temp}°` : '--',
      condition: now.text || '天气未知',
      hiLo: today ? `最高 ${today.tempMax}°  最低 ${today.tempMin}°` : ''
    }
  },

  // fetchedAt：数据实际获取时间（缓存数据用缓存写入时间）
  buildViewModel(weather, fetchedAt = Date.now()) {
    const w = this.normalizeWeather(weather)
    const alertItem = this.getAlertItem(w.extra)
    const showMinutely = view.hasMinutelyRain(w.minutely)

    return {
      weather: w,
      theme: getWeatherTheme(w.now, w.astro),
      hero: this.buildHero(w),
      alertItem,
      alertAccent: view.getAlertAccent(alertItem),
      showMinutely,
      hourlySummary: view.buildHourlySummary(w, showMinutely),
      aqiView: view.buildAqiView(w.now),
      uvView: view.buildUvView(w.extra.indices.uv),
      sunView: view.buildSunView(w.astro),
      windView: view.buildWindView(w.now),
      feelsView: view.buildFeelsView(w.now),
      humidityView: view.buildHumidityView(w.now),
      visView: view.buildVisibilityView(w.now),
      pressureView: view.buildPressureView(w.now),
      precipView: view.buildPrecipView(w.daily),
      moonView: view.buildMoonView(w.astro),
      adviceList: this.buildAdviceList(w.extra),
      updatedText: `更新于 ${view.formatClock(new Date(fetchedAt))}`
    }
  },

  applyWeather(weather, fetchedAt = Date.now()) {
    const viewModel = this.buildViewModel(weather, fetchedAt)

    this.safeSetData({
      ...viewModel,
      loading: false,
      error: '',
      locationDenied: false
    })
  },

  applyLoadError(error) {
    const errorType = this.classifyError(error, false)
    const info = this.getErrorInfo(errorType)
    this.safeSetData({
      loading: false,
      error: info.title,
      errorDesc: info.desc,
      errorType
    })
  },

  loadEntryWeather() {
    const selectedCity = app && app.globalData ? app.globalData.selectedCity : null

    if (selectedCity) {
      if (app && app.globalData) app.globalData.selectedCity = null
      this.safeSetData({ usingCurrentLocation: false })
      this.applyCachedIfAvailable(selectedCity.lat, selectedCity.lon)
      return this.loadWeather({ lat: selectedCity.lat, lon: selectedCity.lon })
    }

    return this.loadByLocation()
  },

  refreshCurrentSource() {
    const city = getCurrentCity()

    if (city) {
      this.safeSetData({ usingCurrentLocation: false })
      this.applyCachedIfAvailable(city.lat, city.lon)
      return this.loadWeather({ lat: city.lat, lon: city.lon })
    }

    return this.loadByLocation()
  },

  applyCachedIfAvailable(lat, lon) {
    const cached = getCachedEntry(lat, lon)
    if (cached) {
      this.applyWeather(cached.data, cached.timestamp)
    }
  },

  handleAdviceTap(e) {
    const { item } = e.currentTarget.dataset
    if (!item) return
    this.safeSetData({ drawerVisible: true, drawerItem: item })
  },

  handleAlertTap() {
    const item = this.data.alertItem
    if (!item) return
    this.safeSetData({
      drawerVisible: true,
      drawerItem: {
        label: item.title || item.typeName || '天气预警',
        level: item.severity || '',
        text: (item.text || '无详细说明') + (item.sender ? `\n\n发布机构：${item.sender}` : '')
      }
    })
  },

  handleDrawerClose() {
    this.safeSetData({ drawerVisible: false })
  },

  handleUseCurrentLocation() {
    this.safeSetData({
      usingCurrentLocation: true
    })
    this.loadByLocation()
  },

  handleChooseCity() {
    if (app && app.globalData) app.globalData.selectedCity = null
    wx.navigateTo({
      url: '/pages/city/index'
    })
  },

  handleRetry() {
    if (this.data.usingCurrentLocation) {
      this.loadByLocation()
      return
    }

    const city = getCurrentCity()
    if (city) {
      this.refreshCurrentSource()
      return
    }

    this.loadByLocation()
  },

  handleOpenSettings() {
    wx.openSetting()
  },

  async loadByLocation() {
    const showLoading = !this.data.weather
    this.safeSetData({
      loading: showLoading,
      error: '',
      locationDenied: false,
      usingCurrentLocation: true
    })

    try {
      const location = await this.getLocation()
      this.applyCachedIfAvailable(location.latitude, location.longitude)
      await this.loadWeather({ lat: location.latitude, lon: location.longitude })
    } catch (error) {
      const denied = /auth deny|auth denied|deny|denied/i.test(error.errMsg || error.message || '')
      const errorType = this.classifyError(error, denied)
      const info = this.getErrorInfo(errorType)
      this.safeSetData({
        loading: false,
        locationDenied: denied,
        error: info.title,
        errorDesc: info.desc,
        errorType
      })
    }
  },

  getLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        success: resolve,
        fail: reject
      })
    })
  },

  async loadWeather({ lat, lon }) {
    const hasData = !!this.data.weather
    this.safeSetData({
      loading: !hasData,
      error: ''
    })

    try {
      const weather = await request({
        url: '/weather',
        data: { lat, lon }
      })

      setCachedBundle(`${lat},${lon}`, weather)
      this.applyWeather(weather)
    } catch (error) {
      if (!hasData) this.applyLoadError(error)
    }
  }
})
