const { getSunClock } = require('./time')

// 背景渐变（自上而下）+ 卡片磨砂底色，参考 iOS 天气配色。
// card 为叠加在动态背景上的半透明底色，配合 backdrop-filter 形成磨砂材质。
const NIGHT_CARD = 'rgba(255, 255, 255, 0.08)'

const themeMap = {
  sunny: {
    gradient: ['#2F78D0', '#4C97E0', '#7DB8EC'],
    card: 'rgba(16, 64, 132, 0.26)',
    overlay: 'sun'
  },
  clear_night: {
    gradient: ['#0A1330', '#15224A', '#24345E'],
    card: 'rgba(120, 140, 200, 0.12)',
    overlay: 'stars'
  },
  dawn_glow: {
    gradient: ['#4F6FA8', '#B38AA6', '#F0A57E'],
    card: 'rgba(60, 50, 90, 0.22)',
    overlay: 'dawn'
  },
  dusk_glow: {
    gradient: ['#3B4F86', '#A66F86', '#E8936B'],
    card: 'rgba(50, 40, 80, 0.24)',
    overlay: 'dusk'
  },
  cloudy: {
    gradient: ['#5B7FA8', '#7E9DC0', '#A3BCD6'],
    card: 'rgba(30, 55, 90, 0.24)',
    overlay: 'cloud'
  },
  cloudy_night: {
    gradient: ['#1B2333', '#2C3850', '#43516B'],
    card: NIGHT_CARD,
    overlay: 'cloud'
  },
  overcast: {
    gradient: ['#5F6E80', '#7D8B9C', '#9AA6B4'],
    card: 'rgba(30, 40, 55, 0.22)',
    overlay: 'fog'
  },
  overcast_night: {
    gradient: ['#1C222B', '#2B333F', '#3D4654'],
    card: NIGHT_CARD,
    overlay: 'fog'
  },
  light_rain: {
    gradient: ['#46596F', '#5F7389', '#7A8DA2'],
    card: 'rgba(20, 30, 45, 0.25)',
    overlay: 'rain'
  },
  light_rain_night: {
    gradient: ['#161D27', '#232D3A', '#36414F'],
    card: NIGHT_CARD,
    overlay: 'rain'
  },
  heavy_rain: {
    gradient: ['#2E3B4A', '#425264', '#5A6A7C'],
    card: 'rgba(10, 18, 28, 0.28)',
    overlay: 'rain_heavy'
  },
  heavy_rain_night: {
    gradient: ['#10151C', '#1B232D', '#2A3440'],
    card: NIGHT_CARD,
    overlay: 'rain_heavy'
  },
  thunderstorm: {
    gradient: ['#1E2128', '#2E333D', '#454B57'],
    card: 'rgba(255, 255, 255, 0.06)',
    overlay: 'thunder'
  },
  snow: {
    gradient: ['#6F86A0', '#8EA3BA', '#B2C2D3'],
    card: 'rgba(30, 50, 75, 0.22)',
    overlay: 'snow'
  },
  snow_night: {
    gradient: ['#1E2836', '#2F3C4D', '#455366'],
    card: NIGHT_CARD,
    overlay: 'snow'
  },
  fog: {
    gradient: ['#6E7882', '#8B949D', '#A9B0B7'],
    card: 'rgba(30, 35, 42, 0.22)',
    overlay: 'fog'
  },
  fog_night: {
    gradient: ['#1F2327', '#2E3338', '#41474D'],
    card: NIGHT_CARD,
    overlay: 'fog'
  },
  haze: {
    gradient: ['#7A7462', '#97907B', '#B5AD95'],
    card: 'rgba(50, 42, 25, 0.22)',
    overlay: 'fog'
  },
  haze_night: {
    gradient: ['#25231D', '#36332A', '#4A463A'],
    card: NIGHT_CARD,
    overlay: 'fog'
  }
}

// 晴天的夜间版本叫 clear_night，其余天气统一用 `${key}_night`
const NIGHT_KEY = { sunny: 'clear_night' }

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function pickWindScale(now) {
  const raw = String(now.windScale || '0')
  const tail = raw.split('-').pop()
  return parseInt(tail, 10) || 0
}

// 朝霞 / 晚霞：日出、日落前后 45 分钟
function getTimePhase(sun) {
  if (!sun) return null
  if (Math.abs(sun.cur - sun.rise) <= 45) return 'dawn'
  if (Math.abs(sun.cur - sun.set) <= 45) return 'dusk'
  return null
}

function shouldApplyGlow(themeKey) {
  return themeKey === 'sunny' || themeKey === 'cloudy'
}

function resolveThemeKey(themeKey, isDay, timePhase) {
  if (shouldApplyGlow(themeKey) && timePhase === 'dawn') return 'dawn_glow'
  if (shouldApplyGlow(themeKey) && timePhase === 'dusk') return 'dusk_glow'
  if (!isDay) {
    const nightKey = NIGHT_KEY[themeKey] || `${themeKey}_night`
    if (themeMap[nightKey]) return nightKey
  }
  return themeMap[themeKey] ? themeKey : 'cloudy'
}

function getWeatherTheme(now = {}, astro = null) {
  // 后端的 isDay 只对晴/多云等有夜间图标的天气准确（雨雪雾的图标代码不分昼夜），
  // 有日出日落数据时以它为准。
  const sun = getSunClock(astro)
  const isDay = sun ? sun.cur >= sun.rise && sun.cur < sun.set : now.isDay !== false
  const themeKey = now.theme || 'cloudy'
  const timePhase = getTimePhase(sun)
  const name = resolveThemeKey(themeKey, isDay, timePhase)
  const base = themeMap[name]

  const wind = pickWindScale(now)
  const cloudSpeed = clamp(120 - wind * 12, 30, 140)
  const rainIntensity = clamp((Number(now.precip || 0) / 5) + (themeKey === 'heavy_rain' ? 0.7 : 0.3), 0.3, 1)
  const rainSpeed = clamp(0.7 - rainIntensity * 0.4, 0.25, 0.7)

  return {
    ...base,
    name,
    isDay,
    timePhase: timePhase || '',
    cloudDuration: `${cloudSpeed}s`,
    rainDuration: `${rainSpeed.toFixed(2)}s`,
    rainOpacity: rainIntensity.toFixed(2),
    snowDuration: `${clamp(14 - wind, 6, 18)}s`
  }
}

module.exports = {
  getWeatherTheme
}
