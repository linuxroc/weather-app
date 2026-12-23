const { formatDateLabel } = require('../../utils/format')
const { mapWeatherIcon } = require('../../utils/weather-code')

// 温度 → 颜色（按绝对温度着色，冷蓝 → 青绿 → 黄 → 橙 → 红）
const TEMP_STOPS = [
  [-20, [110, 124, 255]],
  [-5, [90, 200, 250]],
  [5, [103, 217, 198]],
  [13, [168, 222, 106]],
  [20, [247, 208, 70]],
  [27, [255, 159, 10]],
  [35, [255, 69, 58]]
]

function tempColor(t) {
  if (t <= TEMP_STOPS[0][0]) return rgb(TEMP_STOPS[0][1])
  for (let i = 1; i < TEMP_STOPS.length; i++) {
    const [t1, c1] = TEMP_STOPS[i]
    if (t <= t1) {
      const [t0, c0] = TEMP_STOPS[i - 1]
      const k = (t - t0) / (t1 - t0)
      return rgb(c0.map((v, j) => Math.round(v + (c1[j] - v) * k)))
    }
  }
  return rgb(TEMP_STOPS[TEMP_STOPS.length - 1][1])
}

function rgb([r, g, b]) {
  return `rgb(${r}, ${g}, ${b})`
}

function hasNum(v) {
  return v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v))
}

function buildItems(list = [], nowTemp) {
  if (!list.length) return []
  const lows = list.map((it) => Number(it.tempMin) || 0)
  const highs = list.map((it) => Number(it.tempMax) || 0)
  const current = hasNum(nowTemp) ? Number(nowTemp) : null
  const extra = current === null ? [] : [current]
  const min = Math.min(...lows, ...extra)
  const max = Math.max(...highs, ...extra)
  const span = Math.max(max - min, 1)

  return list.map((item, index) => {
    const lo = Number(item.tempMin) || 0
    const hi = Number(item.tempMax) || 0
    const offset = ((lo - min) / span) * 100
    const width = Math.max(((hi - lo) / span) * 100, 4)
    const showDot = index === 0 && current !== null

    return {
      key: item.fxDate || `d${index}`,
      dateLabel: formatDateLabel(item.fxDate, index),
      icon: mapWeatherIcon(item.codeDay, true),
      tempMin: lo,
      tempMax: hi,
      barStyle: `left: ${offset.toFixed(1)}%; width: ${width.toFixed(1)}%; background: linear-gradient(90deg, ${tempColor(lo)}, ${tempColor(hi)});`,
      showDot,
      dotLeft: showDot ? (((current - min) / span) * 100).toFixed(1) : 0
    }
  })
}

Component({
  properties: {
    list: { type: Array, value: [] },
    // 不限类型：缺失时保持 null，而不是被转换成 0
    nowTemp: { type: null, value: null }
  },
  data: {
    items: []
  },
  observers: {
    'list, nowTemp'(list, nowTemp) {
      this.setData({ items: buildItems(list || [], nowTemp) })
    }
  }
})
