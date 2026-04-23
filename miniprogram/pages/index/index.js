const { request } = require('../../utils/request')
const { getWeatherTheme } = require('../../utils/weather-theme')
const { getCurrentCity } = require('../../utils/city-storage')
const { getAqiText } = require('../../utils/format')
const { getCachedBundle, setCachedBundle } = require('../../utils/weather-cache')

const app = getApp()

function formatHm(iso) {
  if (!iso || typeof iso !== 'string') return '--:--'
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match ? match[1] : iso.slice(0, 5)
}

function toMinutes(hm) {
  const [h, m] = (hm || '0:0').split(':').map((x) => parseInt(x, 10) || 0)
  return h * 60 + m
}

function buildAstroView(astro = {}) {
  const sunriseText = formatHm(astro.sunrise)
  const sunsetText = formatHm(astro.sunset)
  const riseMin = toMinutes(sunriseText)
  const setMin = toMinutes(sunsetText)
  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()
  let progress = 0
  if (setMin > riseMin) {
    if (nowMin <= riseMin) progress = 0
    else if (nowMin >= setMin) progress = 100
    else progress = Math.round(((nowMin - riseMin) / (setMin - riseMin)) * 100)
  }
  const isDay = nowMin >= riseMin && nowMin <= setMin
  return {
    sunrise: sunriseText,
    sunset: sunsetText,
    progress,
    isDay,
    moonrise: formatHm(astro.moonrise),
    moonset: formatHm(astro.moonset),
    moonPhase: astro.moonPhase || '',
    illumination: astro.illumination || ''
  }
}

Page({
  data: {
    loading: true,
    error: '',
    weather: null,
    theme: getWeatherTheme(),
    locationDenied: false,
    usingCurrentLocation: true,
    aqiText: '暂无',
    cityLabel: '定位中',
    alertText: '',
    alertItem: null,
    lifestyleText: '',
    adviceList: [],
    nowSummary: '',
    heroMeta: '',
    tempText: '--',
    feelsLikeText: '--',
    airDisplay: '暂无',
    humidityDisplay: '暂无',
    windDisplay: '暂无',
    todayRange: '-- / --',
    themeMode: 'light',
    astroView: null,
    drawerVisible: false,
    drawerItem: null,
    refreshing: false,
    errorType: '',
    errorDesc: ''
  },

  onLoad() {
    this.themeCb = (mode) => this.safeSetData({ themeMode: mode })
    if (app && app.subscribeTheme) app.subscribeTheme(this.themeCb)
  },

  onShow() {
    this.destroyed = false
    const themeMode = (app && app.globalData && app.globalData.themeMode) || 'light'
    this.safeSetData({ themeMode })
    this.loadEntryWeather()
  },

  onHide() {
    this.destroyed = true
  },

  onUnload() {
    this.destroyed = true
    if (app && app.unsubscribeTheme && this.themeCb) app.unsubscribeTheme(this.themeCb)
  },

  onPullDownRefresh() {
    const task = this.loadByLocation()

    Promise.resolve(task).finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  handleRefresh() {
    this.safeSetData({ refreshing: true })
    const task = this.loadByLocation()
    Promise.resolve(task).finally(() => {
      setTimeout(() => this.safeSetData({ refreshing: false }), 350)
    })
  },


  onShareAppMessage() {
    const cityName = this.data.weather?.location?.name || '天气'

    return {
      title: `${cityName}天气`,
      path: '/pages/index/index'
    }
  },  safeSetData(payload) {
    if (this.destroyed) {
      return
    }

    this.setData(payload)
  },

  formatErrorMessage(error) {
    const message = error?.message || error?.errMsg || ''

    if (/timeout/i.test(message)) {
      return '请求超时，请稍后再试'
    }

    if (/fail/i.test(message)) {
      return '网络异常，请检查后重试'
    }

    return message || '天气加载失败'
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

  getDisplayWind(now = {}) {
    return [now.windDir, now.windScale ? `${now.windScale}级` : ''].filter(Boolean).join(' ')
  },

  getDisplayHumidity(now = {}) {
    return now.humidity !== undefined && now.humidity !== null ? `${now.humidity}%` : '暂无'
  },

  getDisplayAir(aqiText, now = {}) {
    return now.aqi ? `${aqiText} ${now.aqi}` : aqiText
  },

  getDisplayFeelsLike(now = {}) {
    return now.feelsLike !== undefined && now.feelsLike !== null ? `${now.feelsLike}°` : '--'
  },

  getDisplayTemp(now = {}) {
    return now.temp !== undefined && now.temp !== null ? `${now.temp}°` : '--'
  },

  getLifestyleText(extra = {}) {
    const indices = extra?.indices || {}
    return indices.sport?.text || indices.dressing?.text || ''
  },

  buildAdviceList(extra = {}) {
    const indices = extra?.indices || {}
    const items = [
      { key: 'dressing', label: '穿衣', data: indices.dressing },
      { key: 'carWash', label: '洗车', data: indices.carWash },
      { key: 'uv', label: '紫外线', data: indices.uv },
      { key: 'sport', label: '运动', data: indices.sport },
      { key: 'cold', label: '感冒', data: indices.cold },
      { key: 'drying', label: '晾晒', data: indices.drying },
      { key: 'travel', label: '出行', data: indices.travel }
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

  getAlertText(extra = {}) {
    const alerts = extra?.alerts || []
    if (!alerts.length) return ''
    const first = alerts[0]
    if (typeof first === 'string') return first
    return first.title || first.typeName || '天气预警已发布'
  },

  getAlertItem(extra = {}) {
    const alerts = extra?.alerts || []
    if (!alerts.length) return null
    const first = alerts[0]
    if (typeof first === 'string') return { title: first, text: first, severityColor: 'orange' }
    return first
  },

  getNowSummary(now = {}, aqiText = '暂无') {
    const air = now.aqi ? `空气 ${aqiText} ${now.aqi}` : ''
    const wind = this.getDisplayWind(now) ? `风力 ${this.getDisplayWind(now)}` : ''
    const humidity = now.humidity !== undefined && now.humidity !== null ? `湿度 ${now.humidity}%` : ''

    return [air, wind, humidity].filter(Boolean).join(' · ')
  },

  getTodayRange(daily = []) {
    if (!daily.length) {
      return '-- / --'
    }

    return `${daily[0].tempMin}° / ${daily[0].tempMax}°`
  },

  buildCityLabel(location = {}) {
    return [location.province, location.district].filter(Boolean).join(' · ') || location.name || '当前位置'
  },

  buildViewModel(weather) {
    const normalizedWeather = this.normalizeWeather(weather)
    const aqiText = getAqiText(normalizedWeather.now?.aqi)

    return {
      weather: normalizedWeather,
      theme: getWeatherTheme(normalizedWeather.now, normalizedWeather.astro),
      aqiText,
      cityLabel: this.buildCityLabel(normalizedWeather.location),
      alertText: this.getAlertText(normalizedWeather.extra),
      alertItem: this.getAlertItem(normalizedWeather.extra),
      lifestyleText: this.getLifestyleText(normalizedWeather.extra),
      adviceList: this.buildAdviceList(normalizedWeather.extra),
      nowSummary: this.getNowSummary(normalizedWeather.now, aqiText),
      heroMeta: normalizedWeather.now?.text || '天气未知',
      tempText: this.getDisplayTemp(normalizedWeather.now),
      feelsLikeText: this.getDisplayFeelsLike(normalizedWeather.now),
      airDisplay: this.getDisplayAir(aqiText, normalizedWeather.now),
      humidityDisplay: this.getDisplayHumidity(normalizedWeather.now),
      windDisplay: this.getDisplayWind(normalizedWeather.now) || '暂无',
      todayRange: this.getTodayRange(normalizedWeather.daily),
      astroView: buildAstroView(normalizedWeather.astro || {})
    }
  },

  applyWeather(weather) {
    const viewModel = this.buildViewModel(weather)

    wx.setNavigationBarColor({
      frontColor: '#ffffff',
      backgroundColor: viewModel.theme.gradient[0]
    })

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
    const cached = getCachedBundle(lat, lon)
    if (cached) {
      this.applyWeather(cached)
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
  },  async loadByLocation() {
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
