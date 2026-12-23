const { formatHour } = require('../../utils/format')
const { mapWeatherIcon } = require('../../utils/weather-code')
const { toTimestamp } = require('../../utils/time')

function hasNum(v) {
  return v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v))
}

function buildItems(list = [], astro = {}, nowTemp = null) {
  const hours = list.map((item, index) => ({
    key: item.fxTime || `h${index}`,
    kind: 'hour',
    ts: toTimestamp(item.fxTime),
    label: index === 0 ? '现在' : formatHour(item.fxTime),
    icon: mapWeatherIcon(item.code),
    pop: Number(item.pop) >= 20 ? `${item.pop}%` : '',
    // “现在”一列与大标题保持一致，使用实况温度
    temp: `${index === 0 && hasNum(nowTemp) ? nowTemp : item.temp}°`
  }))

  // 把今天的日出、日落插到对应的小时之间
  const events = [
    { key: 'sunrise', iso: astro.sunrise, text: '日出', glyph: 'sunrise' },
    { key: 'sunset', iso: astro.sunset, text: '日落', glyph: 'sunset' }
  ]
  const first = hours[0] && hours[0].ts
  const last = hours.length && hours[hours.length - 1].ts
  events.forEach((ev) => {
    const ts = toTimestamp(ev.iso)
    if (ts === null || first === null || !last || ts <= first || ts >= last) return
    const at = hours.findIndex((h) => h.ts !== null && h.ts > ts)
    if (at < 0) return
    hours.splice(at, 0, {
      key: ev.key,
      kind: 'sun',
      ts,
      label: (ev.iso.match(/T(\d{2}:\d{2})/) || [])[1] || '',
      glyph: ev.glyph,
      temp: ev.text
    })
  })

  return hours
}

Component({
  properties: {
    list: { type: Array, value: [] },
    astro: { type: Object, value: {} },
    nowTemp: { type: null, value: null },
    summary: { type: String, value: '' }
  },
  data: {
    items: []
  },
  observers: {
    'list, astro, nowTemp'(list, astro, nowTemp) {
      this.setData({ items: buildItems(list || [], astro || {}, nowTemp) })
    }
  }
})
