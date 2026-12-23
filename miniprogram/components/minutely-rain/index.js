// 彩云 v2.6（metric:v2）降水强度单位为 mm/h，官方分级：
// 小雨 0.08~3.44，中雨 3.44~11.33，大雨 11.33~51.3。
// 图表纵向三等分对应小 / 中 / 大，每段内用平方根放大弱降水，便于看清。
const RAIN_MIN = 0.02 // 与服务端摘要判定“有雨”的阈值一致
const LEVELS = [0, 3.44, 11.33, 51.3]

function rainPercent(v) {
  if (v < RAIN_MIN) return 0
  for (let i = 1; i < LEVELS.length; i++) {
    if (v <= LEVELS[i]) {
      const k = (v - LEVELS[i - 1]) / (LEVELS[i] - LEVELS[i - 1])
      return ((i - 1) + Math.sqrt(k)) * (100 / 3)
    }
  }
  return 100
}

function buildBars(bars = []) {
  return bars.map((b, i) => {
    const v = Number(b.value) || 0
    return {
      key: b.minute ?? i,
      height: Math.max(rainPercent(v), 3).toFixed(1),
      wet: v >= RAIN_MIN
    }
  })
}

function buildAxis(bars = []) {
  if (!bars.length) return []
  const step = bars.length > 1 ? (Number(bars[1].minute) - Number(bars[0].minute)) || 5 : 5
  const total = bars.length * step
  const marks = []
  for (let m = 0; m < total; m += 30) {
    marks.push({ key: m, text: m === 0 ? '现在' : `${m}分`, left: ((m / total) * 100).toFixed(1) })
  }
  return marks
}

Component({
  properties: {
    data: {
      type: Object,
      value: {
        summary: '',
        bars: []
      }
    },
    forecastKeypoint: {
      type: String,
      value: ''
    }
  },
  data: {
    bars: [],
    axis: []
  },
  observers: {
    data(d) {
      const raw = (d && d.bars) || []
      this.setData({ bars: buildBars(raw), axis: buildAxis(raw) })
    }
  }
})
