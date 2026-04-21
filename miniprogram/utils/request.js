const CONFIG = {
  useCloud: false,
  cloud: {
    env: 'prod-d8g0kmqbo64c35226',
    service: 'weather-server'
  },
  http: {
    baseUrl: 'https://weatherapi.688099.xyz/api'
  }
}

function handleRes(resolve, reject, res) {
  if (res.statusCode >= 200 && res.statusCode < 300) {
    resolve(res.data)
    return
  }
  reject(new Error(res.data?.message || '请求失败'))
}

function cloudRequest({ url, method, data, timeout }) {
  return new Promise((resolve, reject) => {
    if (!wx.cloud || !wx.cloud.callContainer) {
      reject(new Error('wx.cloud.callContainer 不可用'))
      return
    }

    wx.cloud.callContainer({
      config: { env: CONFIG.cloud.env },
      path: `/api${url}`,
      method,
      data,
      timeout,
      header: {
        'X-WX-SERVICE': CONFIG.cloud.service,
        'content-type': method === 'GET' ? 'application/x-www-form-urlencoded' : 'application/json'
      },
      success: (res) => handleRes(resolve, reject, res),
      fail: reject
    })
  })
}

function httpRequest({ url, method, data, timeout }) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${CONFIG.http.baseUrl}${url}`,
      method,
      data,
      timeout,
      success: (res) => handleRes(resolve, reject, res),
      fail: reject
    })
  })
}

function request({ url, method = 'GET', data = {}, timeout = 10000 }) {
  return CONFIG.useCloud
    ? cloudRequest({ url, method, data, timeout })
    : httpRequest({ url, method, data, timeout })
}

module.exports = {
  request,
  CONFIG
}
