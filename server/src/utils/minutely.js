function summarizeMinutely(precipitation = [], stepMinutes = 5) {
  if (!Array.isArray(precipitation) || precipitation.length === 0) {
    return {
      summary: '未来两小时暂无明显降水',
      status: 'clear',
      bars: []
    }
  }

  const bars = precipitation.slice(0, 24).map((value, index) => ({
    minute: index * stepMinutes,
    value: Number(value) || 0
  }))

  const rainThreshold = 0.02
  const rainingIndices = bars.filter((item) => item.value >= rainThreshold).map((item, index) => index)

  if (rainingIndices.length === 0) {
    return {
      summary: '未来两小时暂无明显降水',
      status: 'clear',
      bars
    }
  }

  const segments = []
  let start = rainingIndices[0]
  let end = rainingIndices[0]

  for (let i = 1; i < rainingIndices.length; i += 1) {
    const current = rainingIndices[i]

    if (current === end + 1) {
      end = current
      continue
    }

    segments.push({ start, end })
    start = current
    end = current
  }

  segments.push({ start, end })

  const first = segments[0]
  const firstStartMinute = first.start * stepMinutes
  const firstEndMinute = (first.end + 1) * stepMinutes
  const nowRaining = first.start === 0
  const maxPrecipitation = Math.max(...bars.map((item) => item.value))
  const status = maxPrecipitation >= 1 ? 'heavy' : 'rain'

  if (nowRaining) {
    const summary = segments.length > 1
      ? `正在下雨，约${firstEndMinute}分钟后减弱或暂停，后面还有降雨过程`
      : `正在下雨，约${firstEndMinute}分钟后逐渐停止`

    return {
      summary,
      status,
      bars
    }
  }

  const summary = segments.length > 1
    ? `约${firstStartMinute}分钟后开始下雨，期间有间歇性降水`
    : `约${firstStartMinute}分钟后开始下雨，持续到约${firstEndMinute}分钟后`

  return {
    summary,
    status,
    bars
  }
}

module.exports = {
  summarizeMinutely
}
