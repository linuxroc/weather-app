// 首页各信息卡片的展示数据（iOS 天气风格的小卡片）。
// 图形（日出曲线、风向罗盘、气压表、月相）在这里生成 SVG data URI，
// 页面只负责把它作为背景图渲染。
const { formatHour, getAqiText } = require('./format')
const { getSunClock } = require('./time')

const WHITE = '#FFFFFF'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function svgUri(svg) {
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`
}

function hasValue(v) {
  return v !== undefined && v !== null && v !== ''
}

function formatHm(iso) {
  if (!iso || typeof iso !== 'string') return ''
  const match = iso.match(/T(\d{2}:\d{2})/)
  return match ? match[1] : ''
}

// ---------- 日出日落 ----------

// 以正午为对称轴的余弦曲线，穿过地平线的位置正好是日出和日落时刻。
// 视窗尺寸与卡片内容区（275rpx × 110rpx）一致，rpx 按屏宽等比缩放，比例恒定。
function buildSunCurve(riseMin, setMin, curMin) {
  const W = 275
  const H = 110
  const pad = 10
  const noon = (riseMin + setMin) / 2
  const f = (t) => Math.cos((2 * Math.PI * (t - noon)) / 1440)
  const yOf = (v) => pad + (1 - (v + 1) / 2) * (H - 2 * pad)
  const horizonY = yOf(f(riseMin))
  const stop = (horizonY / H).toFixed(3)

  const points = []
  for (let i = 0; i <= 64; i++) {
    const t = (1440 * i) / 64
    points.push(`${((W * i) / 64).toFixed(1)},${yOf(f(t)).toFixed(1)}`)
  }

  const sx = ((W * curMin) / 1440).toFixed(1)
  const sy = yOf(f(curMin)).toFixed(1)
  const isDay = curMin >= riseMin && curMin <= setMin

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    '<defs><linearGradient id="s" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + H + '">' +
    `<stop offset="0" stop-color="${WHITE}" stop-opacity="0.95"/>` +
    `<stop offset="${stop}" stop-color="${WHITE}" stop-opacity="0.95"/>` +
    `<stop offset="${stop}" stop-color="${WHITE}" stop-opacity="0.3"/>` +
    `<stop offset="1" stop-color="${WHITE}" stop-opacity="0.3"/>` +
    '</linearGradient></defs>' +
    `<line x1="0" y1="${horizonY.toFixed(1)}" x2="${W}" y2="${horizonY.toFixed(1)}" stroke="${WHITE}" stroke-opacity="0.35" stroke-width="1.5"/>` +
    `<polyline points="${points.join(' ')}" fill="none" stroke="url(#s)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
    (isDay ? `<circle cx="${sx}" cy="${sy}" r="11" fill="${WHITE}" fill-opacity="0.25"/>` : '') +
    `<circle cx="${sx}" cy="${sy}" r="6" fill="${WHITE}" fill-opacity="${isDay ? 1 : 0.55}"/>` +
    '</svg>'

  return svgUri(svg)
}

function buildSunView(astro = {}) {
  // 时间都按城市当地时区算，查看异地城市时太阳位置才对
  const sun = getSunClock(astro)
  if (!sun) return null
  const sunrise = formatHm(astro.sunrise)
  const sunset = formatHm(astro.sunset)
  const { rise: riseMin, set: setMin, cur } = sun
  const beforeSunset = cur >= riseMin && cur < setMin
  // 白天关注日落，夜间关注日出
  return beforeSunset
    ? { title: '日落', glyph: 'sunset', time: sunset, foot: `日出：${sunrise}`, curve: buildSunCurve(riseMin, setMin, cur) }
    : { title: '日出', glyph: 'sunrise', time: sunrise, foot: `日落：${sunset}`, curve: buildSunCurve(riseMin, setMin, cur) }
}

// ---------- 月相 ----------

const MOON_PHASE_ILLUM = {
  新月: 0, 蛾眉月: 25, 上弦月: 50, 盈凸月: 75, 满月: 100, 亏凸月: 75, 下弦月: 50, 残月: 25
}

function isWaxing(phase) {
  return /盈|上弦|蛾眉|新月/.test(phase)
}

// 亮面由一侧半圆外缘 + 椭圆晨昏线围成；北半球上半月右侧亮，下半月左侧亮。
function buildMoonGraphic(illum, waxing) {
  const k = clamp(illum / 100, 0, 1)
  const r = 40
  const top = `50 ${50 - r}`
  const bottom = `50 ${50 + r}`
  const rx = (Math.abs(1 - 2 * k) * r).toFixed(2)
  const gibbous = k > 0.5
  const litColor = '#F4F1E8'

  let lit = ''
  if (k >= 0.99) {
    lit = `<circle cx="50" cy="50" r="${r}" fill="${litColor}"/>`
  } else if (k > 0.01) {
    const d = waxing
      ? `M${top}A${r} ${r} 0 0 1 ${bottom}A${rx} ${r} 0 0 ${gibbous ? 1 : 0} ${top}Z`
      : `M${top}A${r} ${r} 0 0 0 ${bottom}A${rx} ${r} 0 0 ${gibbous ? 0 : 1} ${top}Z`
    lit = `<path d="${d}" fill="${litColor}"/>`
  }

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
    `<circle cx="50" cy="50" r="${r}" fill="${WHITE}" fill-opacity="0.12"/>` +
    lit +
    '</svg>'
  return svgUri(svg)
}

function buildMoonView(astro = {}) {
  const phase = astro.moonPhase || ''
  if (!phase) return null
  const rawIllum = parseFloat(astro.illumination)
  const illum = Number.isNaN(rawIllum) ? (MOON_PHASE_ILLUM[phase] ?? 50) : rawIllum
  return {
    phase,
    illumination: `${Math.round(illum)}%`,
    moonrise: formatHm(astro.moonrise) || '--:--',
    moonset: formatHm(astro.moonset) || '--:--',
    graphic: buildMoonGraphic(illum, isWaxing(phase))
  }
}

// ---------- 风 ----------

const WIND_DEG = {
  北风: 0, 东北风: 45, 东风: 90, 东南风: 135, 南风: 180, 西南风: 225, 西风: 270, 西北风: 315
}

// 罗盘：一圈刻度 + 指向风去向的箭头（中心留空给风力数值）
function buildWindDial(fromDeg) {
  const ticks = []
  for (let i = 0; i < 72; i++) {
    const major = i % 18 === 0
    const a = (i * 5 * Math.PI) / 180
    const r1 = major ? 80 : 86
    const r2 = 94
    const x1 = (100 + Math.sin(a) * r1).toFixed(1)
    const y1 = (100 - Math.cos(a) * r1).toFixed(1)
    const x2 = (100 + Math.sin(a) * r2).toFixed(1)
    const y2 = (100 - Math.cos(a) * r2).toFixed(1)
    ticks.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-opacity="${major ? 0.8 : 0.3}"/>`)
  }

  let arrow = ''
  if (fromDeg !== null) {
    const rotate = (fromDeg + 180) % 360
    arrow =
      `<g transform="rotate(${rotate} 100 100)" stroke="${WHITE}" stroke-width="4" stroke-linecap="round">` +
      '<line x1="100" y1="58" x2="100" y2="26"/>' +
      '<line x1="100" y1="142" x2="100" y2="170"/>' +
      `<path d="M100 12L90 28H110Z" fill="${WHITE}" stroke-linejoin="round"/>` +
      '<circle cx="100" cy="175" r="5" fill="none"/>' +
      '</g>'
  }

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' +
    `<g stroke="${WHITE}" stroke-width="2" stroke-linecap="round">${ticks.join('')}</g>` +
    arrow +
    '</svg>'
  return svgUri(svg)
}

function buildWindView(now = {}) {
  const dir = now.windDir || ''
  const fromDeg = hasValue(WIND_DEG[dir]) ? WIND_DEG[dir] : null
  const speed = Number(now.windSpeed)
  const parts = [dir, speed > 0 ? `${Math.round(speed)} 公里/小时` : ''].filter(Boolean)
  return {
    scale: hasValue(now.windScale) ? String(now.windScale) : '--',
    foot: parts.join(' · ') || '暂无风向数据',
    dial: buildWindDial(fromDeg)
  }
}

// ---------- 气压 ----------

const PRESSURE_MIN = 960
const PRESSURE_MAX = 1050

function buildPressureGauge(percent) {
  const ticks = []
  const steps = 54
  for (let i = 0; i <= steps; i++) {
    const a = ((135 + (270 * i) / steps) * Math.PI) / 180
    const x1 = (100 + Math.cos(a) * 80).toFixed(1)
    const y1 = (100 + Math.sin(a) * 80).toFixed(1)
    const x2 = (100 + Math.cos(a) * 92).toFixed(1)
    const y2 = (100 + Math.sin(a) * 92).toFixed(1)
    ticks.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`)
  }
  const av = ((135 + 270 * percent) * Math.PI) / 180
  const needle =
    `<line x1="${(100 + Math.cos(av) * 72).toFixed(1)}" y1="${(100 + Math.sin(av) * 72).toFixed(1)}" ` +
    `x2="${(100 + Math.cos(av) * 97).toFixed(1)}" y2="${(100 + Math.sin(av) * 97).toFixed(1)}" ` +
    `stroke="${WHITE}" stroke-width="6" stroke-linecap="round"/>`

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">' +
    `<g stroke="${WHITE}" stroke-opacity="0.35" stroke-width="2.5" stroke-linecap="round">${ticks.join('')}</g>` +
    needle +
    '</svg>'
  return svgUri(svg)
}

function buildPressureView(now = {}) {
  const p = Number(now.pressure)
  if (!p) return { value: '--', gauge: buildPressureGauge(0.5) }
  const percent = clamp((p - PRESSURE_MIN) / (PRESSURE_MAX - PRESSURE_MIN), 0, 1)
  return { value: String(Math.round(p)), gauge: buildPressureGauge(percent) }
}

// ---------- 其他小卡片 ----------

const UV_LEVEL_PERCENT = { 最弱: 8, 弱: 25, 中等: 50, 强: 72, 很强: 90, 极强: 98 }

function buildUvView(uv = {}) {
  if (!uv.level) return null
  return {
    level: uv.level,
    percent: UV_LEVEL_PERCENT[uv.level] ?? 50,
    text: uv.text || ''
  }
}

const AQI_DESC = [
  [50, '空气质量令人满意，基本无空气污染。'],
  [100, '空气质量可接受，极少数敏感人群应减少户外活动。'],
  [150, '易感人群症状有轻度加剧，建议减少长时间户外活动。'],
  [200, '可能对健康人群的心脏、呼吸系统有影响，建议减少户外运动。'],
  [300, '健康人群普遍出现症状，应避免户外活动。'],
  [Infinity, '健康人群运动耐受力降低，应留在室内。']
]

function buildAqiView(now = {}) {
  const aqi = Number(now.aqi)
  if (!hasValue(now.aqi) || Number.isNaN(aqi)) return null
  return {
    value: aqi,
    label: now.airText || getAqiText(aqi),
    percent: Math.round(clamp(aqi / 300, 0, 1) * 100),
    desc: AQI_DESC.find(([max]) => aqi <= max)[1]
  }
}

function buildFeelsView(now = {}) {
  if (!hasValue(now.feelsLike)) return { value: '--', foot: '' }
  const diff = Number(now.feelsLike) - Number(now.temp)
  let foot = '与实际温度相似。'
  if (diff <= -2) foot = Number(now.windSpeed) >= 10 ? '风力使人感觉更凉。' : '体感比实际温度低。'
  else if (diff >= 2) foot = Number(now.humidity) >= 60 ? '湿度使人感觉更热。' : '体感比实际温度高。'
  return { value: `${now.feelsLike}°`, foot }
}

// Magnus 公式估算露点
function dewPoint(temp, humidity) {
  const a = 17.62
  const b = 243.12
  const alpha = Math.log(humidity / 100) + (a * temp) / (b + temp)
  return (b * alpha) / (a - alpha)
}

function buildHumidityView(now = {}) {
  const h = Number(now.humidity)
  if (!hasValue(now.humidity) || !h) return { value: '--', foot: '' }
  const td = dewPoint(Number(now.temp) || 0, h)
  return { value: `${h}%`, foot: `目前露点温度为 ${Math.round(td)}°。` }
}

function buildVisibilityView(now = {}) {
  if (!hasValue(now.vis)) return { value: '--', foot: '' }
  const v = Number(now.vis)
  let foot = '能见度较差，出行注意安全。'
  if (v >= 10) foot = '目前能见度极佳。'
  else if (v >= 5) foot = '目前能见度良好。'
  else if (v >= 2) foot = '能见度一般，可能有轻雾或降水。'
  return { value: `${v} 公里`, foot }
}

function buildPrecipView(daily = []) {
  const today = daily[0]
  if (!today) return null
  const fmt = (n) => `${Number(n) || 0} 毫米`
  const tomorrow = daily[1]
  return {
    value: fmt(today.precip),
    foot: tomorrow ? `预计明天降水量 ${fmt(tomorrow.precip)}。` : ''
  }
}

// ---------- 摘要与杂项 ----------

// skipKeypoint：分钟级降水卡已展示预报要点时不再重复
function buildHourlySummary(weather = {}, skipKeypoint = false) {
  const keypoint = weather.extra?.forecastKeypoint
  if (keypoint && !skipKeypoint) return keypoint
  const rainHour = (weather.hourly || []).find((h) => Number(h.pop) >= 50)
  if (rainHour) return `预计 ${formatHour(rainHour.fxTime)} 前后可能有降水，降水概率 ${rainHour.pop}%。`
  const today = (weather.daily || [])[0]
  if (today) return `今天${today.textDay}，最高气温 ${today.tempMax}°，最低气温 ${today.tempMin}°。`
  return ''
}

function hasMinutelyRain(minutely = {}) {
  return (minutely.bars || []).some((b) => Number(b.value) >= 0.02)
}

const ALERT_COLORS = {
  blue: '#64D2FF',
  green: '#30D158',
  yellow: '#FFD60A',
  orange: '#FF9F0A',
  red: '#FF453A'
}

function getAlertAccent(item) {
  return (item && ALERT_COLORS[item.severityColor]) || '#FF9F0A'
}

function formatClock(date = new Date()) {
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

module.exports = {
  buildSunView,
  buildMoonView,
  buildWindView,
  buildPressureView,
  buildUvView,
  buildAqiView,
  buildFeelsView,
  buildHumidityView,
  buildVisibilityView,
  buildPrecipView,
  buildHourlySummary,
  hasMinutelyRain,
  getAlertAccent,
  formatClock
}
