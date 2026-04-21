function formatHour(time) {
  if (!time) {
    return '--:--'
  }

  return time.slice(11, 16)
}

function formatDateLabel(dateText, index) {
  if (!dateText) {
    return ''
  }

  if (index === 0) {
    return '今天'
  }

  if (index === 1) {
    return '明天'
  }

  const date = new Date(dateText.replace(/-/g, '/'))
  const weeks = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weeks[date.getDay()]
}

function getAqiText(aqi) {
  if (aqi === null || aqi === undefined) {
    return '暂无'
  }

  if (aqi <= 50) {
    return '优'
  }

  if (aqi <= 100) {
    return '良'
  }

  if (aqi <= 150) {
    return '轻度污染'
  }

  if (aqi <= 200) {
    return '中度污染'
  }

  return '污染较重'
}

module.exports = {
  formatHour,
  formatDateLabel,
  getAqiText
}
