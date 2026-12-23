// SF Symbols 风格多色图标：白色云朵 + 系统黄太阳 + 青色雨滴。
// 页面背景始终是天气渐变色，所以只需要一套配色。
const YELLOW = '#FFD60A'
const CYAN = '#64D2FF'
const WHITE = '#FFFFFF'

const CLOUD = 'M18 48A10 10 0 0 1 16.8 28.07A14 14 0 0 1 44 24.5A11.75 11.75 0 1 1 46.25 48Z'

function cloud(dx = 0, dy = 0, fill = WHITE, opacity = 1) {
  return `<path transform="translate(${dx} ${dy})" d="${CLOUD}" fill="${fill}" fill-opacity="${opacity}"/>`
}

function sun(cx, cy, r, rayIn, rayOut) {
  const rays = []
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i
    const x1 = (cx + Math.cos(a) * rayIn).toFixed(1)
    const y1 = (cy + Math.sin(a) * rayIn).toFixed(1)
    const x2 = (cx + Math.cos(a) * rayOut).toFixed(1)
    const y2 = (cy + Math.sin(a) * rayOut).toFixed(1)
    rays.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`)
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${YELLOW}"/>` +
    `<g stroke="${YELLOW}" stroke-width="3.2" stroke-linecap="round">${rays.join('')}</g>`
}

function moon(dx = 0, dy = 0, scale = 1) {
  return `<path transform="translate(${dx} ${dy}) scale(${scale})" d="M40 12A20 20 0 1 0 52 44A16 16 0 0 1 40 12Z" fill="${WHITE}"/>`
}

function drops(lines, color = CYAN) {
  const body = lines.map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`).join('')
  return `<g stroke="${color}" stroke-width="3.6" stroke-linecap="round">${body}</g>`
}

function flake(cx, cy) {
  return `<g transform="translate(${cx} ${cy})"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="-2" y1="-3.5" x2="2" y2="3.5"/><line x1="-2" y1="3.5" x2="2" y2="-3.5"/></g>`
}

function svg(inner) {
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`
}

const ICONS = {
  sunny: svg(sun(32, 32, 11, 17, 23)),
  clear_night: svg(moon(-4, 2) +
    `<path d="M50 14l1.2 3.3 3.3 1.2-3.3 1.2L50 23l-1.2-3.3-3.3-1.2 3.3-1.2z" fill="${WHITE}"/>`),
  cloudy: svg(sun(42, 20, 8.5, 12.5, 16.5) + cloud(-4, 8)),
  cloudy_night: svg(moon(10, -4, 0.62) + cloud(-4, 8)),
  overcast: svg(cloud(6, -4, WHITE, 0.55) + cloud(-4, 6)),
  light_rain: svg(cloud(0, -8) + drops([[22, 47, 19, 55], [33, 47, 30, 55], [44, 47, 41, 55]])),
  heavy_rain: svg(cloud(0, -10) + drops([[18, 45, 14, 57], [28, 45, 24, 57], [38, 45, 34, 57], [48, 45, 44, 57]])),
  thunderstorm: svg(cloud(0, -10) +
    `<path d="M34 40l-9 12h7l-4 10 12-14h-7l4-8z" fill="${YELLOW}"/>`),
  snow: svg(cloud(0, -10) +
    `<g stroke="${WHITE}" stroke-width="2.6" stroke-linecap="round">${flake(20, 50)}${flake(32, 56)}${flake(44, 50)}</g>`),
  fog: svg(cloud(0, -12) +
    `<g stroke="${WHITE}" stroke-width="3.6" stroke-linecap="round" stroke-opacity="0.85"><line x1="12" y1="45" x2="52" y2="45"/><line x1="18" y1="54" x2="46" y2="54"/></g>`),
  haze: svg(sun(32, 22, 9, 13, 17) +
    `<g stroke="${WHITE}" stroke-width="3.6" stroke-linecap="round" stroke-opacity="0.9"><line x1="10" y1="42" x2="54" y2="42"/><line x1="16" y1="51" x2="48" y2="51"/></g>`)
}

const CACHE = {}

function iconUri(theme) {
  const key = ICONS[theme] ? theme : 'cloudy'
  if (!CACHE[key]) {
    CACHE[key] = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(ICONS[key])}")`
  }
  return CACHE[key]
}

Component({
  properties: {
    theme: {
      type: String,
      value: 'cloudy'
    },
    size: {
      type: Number,
      value: 64
    }
  },
  data: {
    bg: iconUri('cloudy')
  },
  observers: {
    theme(theme) {
      this.setData({ bg: iconUri(theme) })
    }
  },
  lifetimes: {
    attached() {
      this.setData({ bg: iconUri(this.data.theme) })
    }
  }
})
