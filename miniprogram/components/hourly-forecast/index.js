const { formatHour } = require('../../utils/format')
const { mapWeatherCode } = require('../../utils/weather-code')

const ITEM_W = 132
const GAP = 14
const CHART_H = 130

function buildChartSvg(items, mode) {
  if (!items || items.length < 2) return ''

  const n = items.length
  const w = n * ITEM_W + (n - 1) * GAP
  const h = CHART_H
  const padTop = 44
  const padBottom = 12
  const chartH = h - padTop - padBottom

  const temps = items.map((it) => Number(it.temp) || 0)
  const minT = Math.min(...temps)
  const maxT = Math.max(...temps)
  const span = Math.max(maxT - minT, 1)

  const points = items.map((it, i) => ({
    x: i * (ITEM_W + GAP) + ITEM_W / 2,
    y: padTop + (1 - ((Number(it.temp) || 0) - minT) / span) * chartH,
    temp: it.temp
  }))

  const fmt = (n) => n.toFixed(1)

  let strokeD = `M${fmt(points[0].x)} ${fmt(points[0].y)}`
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    const cpX = (prev.x + curr.x) / 2
    strokeD += ` C${fmt(cpX)} ${fmt(prev.y)}, ${fmt(cpX)} ${fmt(curr.y)}, ${fmt(curr.x)} ${fmt(curr.y)}`
  }

  let fillD = `M${fmt(points[0].x)} ${h} L${fmt(points[0].x)} ${fmt(points[0].y)}`
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    const cpX = (prev.x + curr.x) / 2
    fillD += ` C${fmt(cpX)} ${fmt(prev.y)}, ${fmt(cpX)} ${fmt(curr.y)}, ${fmt(curr.x)} ${fmt(curr.y)}`
  }
  fillD += ` L${fmt(points[points.length - 1].x)} ${h} Z`

  const textColor = mode === 'dark' ? '#f0f3f8' : '#1f2a44'
  const dotStroke = mode === 'dark' ? '#1e263a' : '#ffffff'

  const texts = points.map((p) =>
    `<text x="${fmt(p.x)}" y="${fmt(p.y - 14)}" fill="${textColor}" font-size="22" font-weight="700" text-anchor="middle" font-family="PingFang SC,sans-serif">${p.temp}°</text>`
  ).join('')

  const now = points[0]

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">` +
    `<defs>` +
    `<linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#ffaa50" stop-opacity="0.35"/>` +
    `<stop offset="1" stop-color="#3f7cff" stop-opacity="0.02"/>` +
    `</linearGradient>` +
    `<linearGradient id="sg" x1="0" y1="0" x2="1" y2="0">` +
    `<stop offset="0" stop-color="#5fa0ff"/>` +
    `<stop offset="0.5" stop-color="#ffc15f"/>` +
    `<stop offset="1" stop-color="#ff7a7a"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<path d="${fillD}" fill="url(%23fg)"/>` +
    `<path d="${strokeD}" fill="none" stroke="url(%23sg)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
    texts +
    `<circle cx="${fmt(now.x)}" cy="${fmt(now.y)}" r="6" fill="#3f7cff" stroke="${dotStroke}" stroke-width="3"/>` +
    `</svg>`

  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/%2523/g, '%23')}")`
}

Component({
  properties: {
    list: {
      type: Array,
      value: []
    }
  },
  data: {
    items: [],
    listWidth: 0,
    chartH: CHART_H,
    chartBg: '',
    mode: 'light'
  },
  observers: {
    list(newList) {
      const items = (newList || []).map((item) => ({
        ...item,
        timeLabel: formatHour(item.fxTime),
        theme: mapWeatherCode(item.code)
      }))
      const n = items.length
      const listWidth = n > 0 ? n * ITEM_W + (n - 1) * GAP : 0
      const chartBg = buildChartSvg(items, this.data.mode)
      this._lastItems = items
      this.setData({ items, listWidth, chartBg })
    }
  },
  lifetimes: {
    attached() {
      const app = getApp()
      const mode = (app && app.globalData && app.globalData.themeMode) || 'light'
      this.setData({ mode })

      this._themeCb = (m) => {
        this.setData({ mode: m })
        if (this._lastItems) {
          this.setData({ chartBg: buildChartSvg(this._lastItems, m) })
        }
      }
      if (app && app.subscribeTheme) app.subscribeTheme(this._themeCb)
    },
    detached() {
      const app = getApp()
      if (app && app.unsubscribeTheme && this._themeCb) {
        app.unsubscribeTheme(this._themeCb)
      }
    }
  }
})
