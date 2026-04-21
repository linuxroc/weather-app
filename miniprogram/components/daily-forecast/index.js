const { formatDateLabel } = require('../../utils/format')
const { mapWeatherCode } = require('../../utils/weather-code')

Component({
  properties: {
    list: {
      type: Array,
      value: []
    }
  },
  data: {
    items: []
  },
  observers: {
    list(newList) {
      const arr = newList || []
      const mins = arr.map((it) => Number(it.tempMin) || 0)
      const maxs = arr.map((it) => Number(it.tempMax) || 0)
      const overallMin = Math.min(...mins, 0)
      const overallMax = Math.max(...maxs, 0)
      const span = Math.max(overallMax - overallMin, 1)

      const items = arr.map((item, index) => {
        const lo = Number(item.tempMin) || 0
        const hi = Number(item.tempMax) || 0
        const offset = ((lo - overallMin) / span) * 100
        const width = Math.max(((hi - lo) / span) * 100, 8)
        return {
          ...item,
          dateLabel: formatDateLabel(item.fxDate, index),
          dayTheme: mapWeatherCode(item.codeDay),
          barOffset: offset.toFixed(1),
          barWidth: width.toFixed(1)
        }
      })
      this.setData({ items })
    }
  }
})
