// SF Symbols 风格的线性小图标（24×24 视窗，2px 描边）。
// 用于模块标题、工具栏、错误态等，颜色通过 color 属性传入。
const PATHS = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  thermometer: '<path d="M10 13.6V5.5a2 2 0 0 1 4 0v8.1a4.2 4.2 0 1 1-4 0z"/><path d="M12 10v7"/>',
  drop: '<path d="M12 3.5c3.6 4.3 6 7.7 6 10.7a6 6 0 0 1-12 0c0-3 2.4-6.4 6-10.7z"/>',
  humidity: '<path d="M12 3.5c3.6 4.3 6 7.7 6 10.7a6 6 0 0 1-12 0c0-3 2.4-6.4 6-10.7z"/><path d="M9.2 15a3 3 0 0 0 2.8 2.8"/>',
  wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/>',
  sunrise: '<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 3v6M9.5 5.5 12 3l2.5 2.5M4.2 13.2l1.4 1M19.8 13.2l-1.4 1"/>',
  sunset: '<path d="M3 19h18M7 19a5 5 0 0 1 10 0M12 3v6M9.5 6.5 12 9l2.5-2.5M4.2 13.2l1.4 1M19.8 13.2l-1.4 1"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  gauge: '<path d="M4.6 17.5a8.5 8.5 0 1 1 14.8 0"/><path d="M12 13.5l3.6-4"/><circle cx="12" cy="13.5" r="1.2"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6.5a2 2 0 0 1-4 0M12 3v0"/>',
  aqi: '<path d="M3 8c2.2-1.6 3.8-1.6 6 0s3.8 1.6 6 0 3.8-1.6 6 0M3 12.5c2.2-1.6 3.8-1.6 6 0s3.8 1.6 6 0 3.8-1.6 6 0M3 17c2.2-1.6 3.8-1.6 6 0s3.8 1.6 6 0 3.8-1.6 6 0"/>',
  sparkles: '<path d="M10 3.5l1.6 4.6 4.6 1.6-4.6 1.6L10 15.9l-1.6-4.6L3.8 9.7l4.6-1.6zM18 14l.9 2.3 2.3.9-2.3.9L18 20.4l-.9-2.3-2.3-.9 2.3-.9z"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="1.1"/><circle cx="4.5" cy="12" r="1.1"/><circle cx="4.5" cy="17.5" r="1.1"/>',
  location: '<path d="M20.5 3.5 3.5 10.6l7.4 2.5 2.5 7.4z"/>',
  'location-fill': '<path d="M20.5 3.5 3.5 10.6l7.4 2.5 2.5 7.4z" fill="COLOR"/>',
  'location-slash': '<path d="M20.5 3.5 3.5 10.6l7.4 2.5 2.5 7.4z"/><path d="M3 3l18 18"/>',
  'wifi-slash': '<path d="M2.5 8.8a15 15 0 0 1 19 0M5.8 12.3a10 10 0 0 1 12.4 0M9.1 15.8a5 5 0 0 1 5.8 0M3 3l18 18"/><circle cx="12" cy="19.4" r="1"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 5 8 4.5 8 8.5s-8 3.5-8 8.5M16 3.5c0 5-8 4.5-8 8.5s8 3.5 8 8.5"/>',
  warning: '<path d="M12 3.8 21.5 20H2.5z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.2" r="0.6"/>',
  exclamation: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.3" r="0.6"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.6v.4"/><circle cx="12" cy="16.8" r="0.6"/>',
  chevron: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20.5 20.5"/>'
}

function buildUri(name, color) {
  const body = (PATHS[name] || PATHS.question).replace(/COLOR/g, color)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`
}

Component({
  properties: {
    name: { type: String, value: 'question' },
    size: { type: Number, value: 28 },
    color: { type: String, value: '#FFFFFF' }
  },
  data: {
    bg: ''
  },
  observers: {
    'name, color'(name, color) {
      this.setData({ bg: buildUri(name, color || '#FFFFFF') })
    }
  },
  lifetimes: {
    attached() {
      if (!this.data.bg) this.setData({ bg: buildUri(this.data.name, this.data.color) })
    }
  }
})
