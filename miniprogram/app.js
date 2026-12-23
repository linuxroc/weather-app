const { CONFIG } = require('./utils/request')

App({
  globalData: {
    selectedCity: null
  },

  onLaunch() {
    if (CONFIG.useCloud && wx.cloud) {
      wx.cloud.init({ env: CONFIG.cloud.env, traceUser: true })
    }
  }
})
