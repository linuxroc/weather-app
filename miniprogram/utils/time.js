// 和风天气的时间形如 "2026-12-23T07:13+08:00"，带的是城市当地时区。
// 统一在这里解析，避免直接拿手机本地时间去和城市当地钟点比较（海外城市会错位）。

// 返回 { ts: 毫秒时间戳, offset: 时区偏移（分钟）, minutes: 当地当天第几分钟 }
function parseIso(str) {
  if (!str || typeof str !== 'string') return null
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?(?:(Z)|([+-])(\d{2}):?(\d{2}))?/)
  if (!m) return null
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])
  let offset
  if (m[6]) offset = 0
  else if (m[7]) offset = (m[7] === '+' ? 1 : -1) * (+m[8] * 60 + +m[9])
  else offset = -new Date(wall).getTimezoneOffset() // 无时区信息时按手机本地时区
  return { ts: wall - offset * 60000, offset, minutes: +m[4] * 60 + +m[5] }
}

function toTimestamp(str) {
  const p = parseIso(str)
  return p ? p.ts : null
}

// 某一时刻在指定时区下是当天第几分钟
function minutesInZone(ts, offset) {
  const d = new Date(ts + offset * 60000)
  return d.getUTCHours() * 60 + d.getUTCMinutes()
}

// 按城市当地时间给出日出、日落和“现在”分别是当天第几分钟
function getSunClock(astro = {}, now = Date.now()) {
  const rise = parseIso(astro && astro.sunrise)
  const set = parseIso(astro && astro.sunset)
  if (!rise || !set || set.minutes <= rise.minutes) return null
  return {
    rise: rise.minutes,
    set: set.minutes,
    cur: minutesInZone(now, rise.offset)
  }
}

module.exports = {
  parseIso,
  toTimestamp,
  minutesInZone,
  getSunClock
}
