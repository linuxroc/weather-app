const { CONFIG } = require('./utils/request')

function detectThemeMode() {
  try {
    const sys = wx.getSystemInfoSync()
    return sys.theme === 'dark' ? 'dark' : 'light'
  } catch (_) {
    return 'light'
  }
}

App({
  globalData: {
    selectedCity: null,
    themeMode: 'light'
  },

  onLaunch() {
    this.globalData.themeMode = detectThemeMode()

    if (wx.onThemeChange) {
      wx.onThemeChange((res) => {
        this.globalData.themeMode = res.theme === 'dark' ? 'dark' : 'light'
        if (typeof this.notifyThemeChange === 'function') {
          this.notifyThemeChange(this.globalData.themeMode)
        }
      })
    }

    if (CONFIG.useCloud && wx.cloud) {
      wx.cloud.init({ env: CONFIG.cloud.env, traceUser: true })
    }
  },

  themeSubscribers: [],

  subscribeTheme(cb) {
    this.themeSubscribers.push(cb)
  },

  unsubscribeTheme(cb) {
    this.themeSubscribers = this.themeSubscribers.filter((x) => x !== cb)
  },

  notifyThemeChange(mode) {
    this.themeSubscribers.forEach((cb) => { try { cb(mode) } catch (_) {} })
  }
})
