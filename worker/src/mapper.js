import {
  getNowWeather,
  getHourlyWeather,
  getDailyWeather,
  getAirNow,
  reverseGeo,
  getIndices,
  getSunAstronomy,
  getMoonAstronomy,
  getWarningNow,
  getMinutelyPrecip
} from './qweather.js'
import { getMinutelyWeather } from './caiyun.js'
import { mapWeatherCode } from './theme.js'
import { buildMinutely } from './minutely.js'
import { generateFarmingTip } from './farmingTip.js'

function mapLocation(location, lat, lon) {
  return {
    name: location?.name || location?.adm2 || '当前位置',
    district: location?.adm2 || '',
    province: location?.adm1 || '',
    country: location?.country || '中国',
    lat,
    lon
  }
}

function mapNow(now, airNow) {
  const code = Number(now?.icon || 101)
  return {
    text: now?.text || '未知',
    temp: Number(now?.temp || 0),
    feelsLike: Number(now?.feelsLike || now?.temp || 0),
    humidity: Number(now?.humidity || 0),
    windDir: now?.windDir || '',
    windScale: now?.windScale || '',
    windSpeed: Number(now?.windSpeed || 0),
    pressure: Number(now?.pressure || 0),
    vis: Number(now?.vis || 0),
    precip: Number(now?.precip || 0),
    code,
    theme: mapWeatherCode(code),
    isDay: !String(now?.icon || '').startsWith('15'),
    aqi: airNow?.aqi ? Number(airNow.aqi) : null,
    airText: airNow?.category || ''
  }
}

function mapHourly(hourly = []) {
  return hourly.slice(0, 24).map((item) => ({
    fxTime: item.fxTime,
    temp: Number(item.temp || 0),
    text: item.text || '',
    code: Number(item.icon || 101),
    pop: Number(item.pop || 0),
    windDir: item.windDir || '',
    windScale: item.windScale || ''
  }))
}

function mapDaily(daily = []) {
  return daily.slice(0, 7).map((item) => ({
    fxDate: item.fxDate,
    textDay: item.textDay || '',
    textNight: item.textNight || '',
    codeDay: Number(item.iconDay || 101),
    codeNight: Number(item.iconNight || 101),
    tempMin: Number(item.tempMin || 0),
    tempMax: Number(item.tempMax || 0),
    precip: Number(item.precip || 0),
    humidity: Number(item.humidity || 0),
    windDirDay: item.windDirDay || '',
    windScaleDay: item.windScaleDay || ''
  }))
}

function mapIndex(item) {
  return {
    level: item?.category || '',
    text: item?.text || ''
  }
}

function mapIndices(indices = []) {
  const pick = (type) => indices.find((item) => item.type === type)
  return {
    sport: mapIndex(pick('1')),
    carWash: mapIndex(pick('2')),
    dressing: mapIndex(pick('3')),
    uv: mapIndex(pick('5')),
    travel: mapIndex(pick('6')),
    cold: mapIndex(pick('9')),
    makeup: mapIndex(pick('14')),
    drying: mapIndex(pick('15'))
  }
}

function mapAlerts(warnings = []) {
  return warnings
    .filter((w) => (w.status || 'active').toLowerCase() !== 'cancel')
    .map((w) => ({
      id: w.id || '',
      title: w.title || w.typeName || '天气预警',
      sender: w.sender || '',
      typeName: w.typeName || '',
      severity: w.severity || '',
      severityColor: (w.severityColor || '').toLowerCase(),
      startTime: w.startTime || '',
      endTime: w.endTime || '',
      text: w.text || ''
    }))
}

export async function buildWeatherBundle({ lat, lon, env }) {
  const [location, now, hourly, daily, airResult, indicesResult, minutelyResult, sunAstro, moonAstro, warnings, qwMinutely] = await Promise.all([
    reverseGeo({ lat, lon, env }).catch(() => null),
    getNowWeather({ lat, lon, env }),
    getHourlyWeather({ lat, lon, env }),
    getDailyWeather({ lat, lon, env }),
    getAirNow({ lat, lon, env }).catch(() => null),
    getIndices({ lat, lon, env }).catch(() => []),
    getMinutelyWeather({ lat, lon, env }).catch(() => null),
    getSunAstronomy({ lat, lon, env }).catch(() => null),
    getMoonAstronomy({ lat, lon, env }).catch(() => null),
    getWarningNow({ lat, lon, env }).catch(() => []),
    getMinutelyPrecip({ lat, lon, env }).catch(() => null)
  ])

  // 彩云分钟级需企业套餐，没有权限时用和风的分钟级降水
  const minutely = buildMinutely(minutelyResult, qwMinutely)
  const mappedNow = mapNow(now, airResult)
  const mappedDaily = mapDaily(daily)

  return {
    location: mapLocation(location, lat, lon),
    now: mappedNow,
    minutely,
    hourly: mapHourly(hourly),
    daily: mappedDaily,
    astro: {
      sunrise: sunAstro?.sunrise || '',
      sunset: sunAstro?.sunset || '',
      moonrise: moonAstro?.moonrise || '',
      moonset: moonAstro?.moonset || '',
      moonPhase: moonAstro?.phaseName || '',
      illumination: moonAstro?.illumination || ''
    },
    extra: {
      indices: mapIndices(indicesResult),
      farmingTip: generateFarmingTip(mappedNow, mappedDaily[0]),
      forecastKeypoint: minutelyResult?.forecast_keypoint || '',
      alerts: mapAlerts(warnings)
    }
  }
}
