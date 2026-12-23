// 分钟级降水：彩云（逐分钟，需企业套餐权限）优先，没有时用和风（每 5 分钟一个点）。
// 两者统一输出为 24 个点、每 5 分钟一个（minute 为该段起始分钟），
// value 为降水强度 mm/h，供前端画图，并据此生成文字摘要。
const RAIN_THRESHOLD = 0.02
const MAX_BARS = 24
const STEP_MINUTES = 5
const CLEAR_SUMMARY = '未来两小时暂无明显降水'

function round3(v) {
  return Math.round(v * 1000) / 1000
}

// 彩云 precipitation_2h：未来 120 分钟逐分钟降水强度（mm/h），每段取最大值
function fromPerMinute(precipitation, stepMinutes) {
  const bars = []
  for (let i = 0; i < precipitation.length && bars.length < MAX_BARS; i += stepMinutes) {
    const chunk = precipitation.slice(i, i + stepMinutes).map((v) => Number(v) || 0)
    bars.push({ minute: i, value: round3(Math.max(...chunk)) })
  }
  return bars
}

// 和风 minutely/5m：precip 为 5 分钟累计降水量（mm），×12 换算为 mm/h
function fromQWeather(list) {
  return list.slice(0, MAX_BARS).map((item, index) => ({
    minute: index * STEP_MINUTES,
    value: round3((Number(item.precip) || 0) * (60 / STEP_MINUTES))
  }))
}

// 连续有降水的时段，start / end 为 bars 下标（闭区间）
function findRainSegments(bars) {
  const segments = []
  bars.forEach((bar, index) => {
    if (bar.value < RAIN_THRESHOLD) return
    const last = segments[segments.length - 1]
    if (last && last.end === index - 1) last.end = index
    else segments.push({ start: index, end: index })
  })
  return segments
}

// 根据有降水时段的类型决定用词：雨 / 雪 / 雨夹雪
function precipWord(types) {
  const snow = types.filter((t) => t === 'snow').length
  if (!snow) return '雨'
  return snow === types.length ? '雪' : '雨夹雪'
}

function summarizeBars(bars, stepMinutes, word = '雨') {
  const segments = findRainSegments(bars)
  if (segments.length === 0) {
    return { summary: CLEAR_SUMMARY, status: 'clear', bars }
  }

  const first = segments[0]
  const startMinute = bars[first.start].minute
  const endMinute = bars[first.end].minute + stepMinutes
  const lastsToEnd = first.end === bars.length - 1
  const intermittent = segments.length > 1
  const maxPrecipitation = Math.max(...bars.map((item) => item.value))
  const status = maxPrecipitation >= 1 ? 'heavy' : 'rain'

  let summary
  if (first.start === 0) {
    if (intermittent) summary = `正在下${word}，约${endMinute}分钟后减弱或暂停，后面还有降水过程`
    else if (lastsToEnd) summary = `正在下${word}，未来两小时内将一直持续`
    else summary = `正在下${word}，约${endMinute}分钟后逐渐停止`
  } else if (intermittent) {
    summary = `约${startMinute}分钟后开始下${word}，期间有间歇性降水`
  } else if (lastsToEnd) {
    summary = `约${startMinute}分钟后开始下${word}，之后将持续一段时间`
  } else {
    summary = `约${startMinute}分钟后开始下${word}，持续到约${endMinute}分钟后`
  }

  return { summary, status, bars }
}

// 彩云逐分钟数据
function summarizeMinutely(precipitation = [], stepMinutes = STEP_MINUTES) {
  if (!Array.isArray(precipitation) || precipitation.length === 0) {
    return { summary: CLEAR_SUMMARY, status: 'clear', bars: [] }
  }
  return summarizeBars(fromPerMinute(precipitation, stepMinutes), stepMinutes)
}

// 和风 5 分钟数据
function summarizeQWeatherMinutely(list = []) {
  if (!Array.isArray(list) || list.length === 0) {
    return { summary: CLEAR_SUMMARY, status: 'clear', bars: [] }
  }
  const bars = fromQWeather(list)
  const wetTypes = bars.filter((b) => b.value >= RAIN_THRESHOLD).map((b) => list[b.minute / STEP_MINUTES].type)
  return summarizeBars(bars, STEP_MINUTES, precipWord(wetTypes))
}

// 优先彩云，其次和风；都没有时返回“暂无降水”。source 标明数据来源，便于排查
function buildMinutely(caiyunResult, qweatherMinutely) {
  const perMinute = caiyunResult?.minutely?.precipitation_2h
  if (Array.isArray(perMinute) && perMinute.length) {
    return { ...summarizeMinutely(perMinute), source: 'caiyun' }
  }
  const list = qweatherMinutely?.minutely
  if (Array.isArray(list) && list.length) {
    return { ...summarizeQWeatherMinutely(list), source: 'qweather' }
  }
  return { ...summarizeMinutely([]), source: '' }
}

module.exports = {
  summarizeMinutely,
  summarizeQWeatherMinutely,
  buildMinutely
}
