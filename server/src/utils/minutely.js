// 彩云 v2.6 的 precipitation_2h 是未来 120 分钟的逐分钟降水强度（mm/h）。
// 这里按 stepMinutes 分段取最大值压缩成 24 个点（minute 为该段起始分钟），
// 供前端画图，并据此生成文字摘要。
const RAIN_THRESHOLD = 0.02
const MAX_BARS = 24
const CLEAR_SUMMARY = '未来两小时暂无明显降水'

function toBars(precipitation, stepMinutes) {
  const bars = []
  for (let i = 0; i < precipitation.length && bars.length < MAX_BARS; i += stepMinutes) {
    const chunk = precipitation.slice(i, i + stepMinutes).map((v) => Number(v) || 0)
    bars.push({ minute: i, value: Math.round(Math.max(...chunk) * 1000) / 1000 })
  }
  return bars
}

// 连续有雨的时段，start / end 为 bars 下标（闭区间）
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

function summarizeMinutely(precipitation = [], stepMinutes = 5) {
  if (!Array.isArray(precipitation) || precipitation.length === 0) {
    return { summary: CLEAR_SUMMARY, status: 'clear', bars: [] }
  }

  const bars = toBars(precipitation, stepMinutes)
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
    if (intermittent) summary = `正在下雨，约${endMinute}分钟后减弱或暂停，后面还有降雨过程`
    else if (lastsToEnd) summary = '正在下雨，未来两小时内将一直持续'
    else summary = `正在下雨，约${endMinute}分钟后逐渐停止`
  } else if (intermittent) {
    summary = `约${startMinute}分钟后开始下雨，期间有间歇性降水`
  } else if (lastsToEnd) {
    summary = `约${startMinute}分钟后开始下雨，之后将持续一段时间`
  } else {
    summary = `约${startMinute}分钟后开始下雨，持续到约${endMinute}分钟后`
  }

  return { summary, status, bars }
}

module.exports = {
  summarizeMinutely
}
