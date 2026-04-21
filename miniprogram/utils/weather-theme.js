const themeMap = {
  sunny: {
    name: 'sunny',
    gradient: ['#4facfe', '#00f2fe'],
    overlay: 'sun'
  },
  clear_night: {
    name: 'clear_night',
    gradient: ['#0c1736', '#243d6e'],
    overlay: 'stars'
  },
  dawn_glow: {
    name: 'dawn_glow',
    gradient: ['#ffb199', '#ff6b9d', '#c86dd7'],
    overlay: 'dawn'
  },
  dusk_glow: {
    name: 'dusk_glow',
    gradient: ['#ff7e5f', '#feb47b', '#ffc796'],
    overlay: 'dusk'
  },
  cloudy: {
    name: 'cloudy',
    gradient: ['#89a7d8', '#c3d3ee'],
    overlay: 'cloud'
  },
  cloudy_night: {
    name: 'cloudy_night',
    gradient: ['#2c3e60', '#566b91'],
    overlay: 'cloud'
  },
  overcast: {
    name: 'overcast',
    gradient: ['#6b7c93', '#98a6b8'],
    overlay: 'fog'
  },
  light_rain: {
    name: 'light_rain',
    gradient: ['#5b86e5', '#7f7fd5'],
    overlay: 'rain'
  },
  heavy_rain: {
    name: 'heavy_rain',
    gradient: ['#314755', '#26a0da'],
    overlay: 'rain_heavy'
  },
  thunderstorm: {
    name: 'thunderstorm',
    gradient: ['#232526', '#414345'],
    overlay: 'thunder'
  },
  snow: {
    name: 'snow',
    gradient: ['#c9d6ff', '#e2e2e2'],
    overlay: 'snow'
  },
  fog: {
    name: 'fog',
    gradient: ['#7f8c8d', '#bdc3c7'],
    overlay: 'fog'
  },
  haze: {
    name: 'haze',
    gradient: ['#8e9eab', '#eef2f3'],
    overlay: 'fog'
  }
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function pickWindScale(now) {
  const raw = String(now.windScale || '0')
  const tail = raw.split('-').pop()
  return parseInt(tail, 10) || 0
}

function isoToMinutes(iso) {
  if (!iso || typeof iso !== 'string') return null
  const match = iso.match(/T(\d{2}):(\d{2})/)
  if (!match) return null
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10)
}

function getTimePhase(astro) {
  if (!astro) return null
  const sunriseMin = isoToMinutes(astro.sunrise)
  const sunsetMin = isoToMinutes(astro.sunset)
  if (sunriseMin === null && sunsetMin === null) return null

  const now = new Date()
  const nowMin = now.getHours() * 60 + now.getMinutes()

  if (sunriseMin !== null && Math.abs(nowMin - sunriseMin) <= 45) return 'dawn'
  if (sunsetMin !== null && Math.abs(nowMin - sunsetMin) <= 45) return 'dusk'
  return null
}

function shouldApplyGlow(themeKey) {
  return themeKey === 'sunny' || themeKey === 'cloudy'
}

function getWeatherTheme(now = {}, astro = null) {
  const isDay = now.isDay !== false
  const themeKey = now.theme || 'cloudy'

  const timePhase = getTimePhase(astro)

  let base
  if (shouldApplyGlow(themeKey) && timePhase === 'dawn') {
    base = themeMap.dawn_glow
  } else if (shouldApplyGlow(themeKey) && timePhase === 'dusk') {
    base = themeMap.dusk_glow
  } else if (themeKey === 'sunny' && !isDay) {
    base = themeMap.clear_night
  } else if (themeKey === 'cloudy' && !isDay) {
    base = themeMap.cloudy_night
  } else {
    base = themeMap[themeKey] || themeMap.cloudy
  }

  const wind = pickWindScale(now)
  const cloudSpeed = clamp(120 - wind * 12, 30, 140)
  const rainIntensity = clamp((Number(now.precip || 0) / 5) + (themeKey === 'heavy_rain' ? 0.7 : 0.3), 0.3, 1)
  const rainSpeed = clamp(0.7 - rainIntensity * 0.4, 0.25, 0.7)

  return {
    ...base,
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
