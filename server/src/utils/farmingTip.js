function generateFarmingTip(now = {}, today = {}) {
  const code = Number(now.code || 101)
  const windScale = parseInt(String(now.windScale || '0').split('-').pop(), 10) || 0
  const precip = Number(today.precip || 0)
  const tempMax = Number(today.tempMax ?? now.temp ?? 0)
  const tempMin = Number(today.tempMin ?? now.temp ?? 0)

  if ([302, 303, 304].includes(code)) {
    return '雷雨天气，请暂停田间作业，注意排涝防汛与人员避险'
  }
  if (code >= 307 && code <= 313) {
    return '雨势较大，避免田间作业，加强排水与水土保持'
  }
  if (code >= 300 && code <= 306) {
    return '有降雨，露天农事可暂缓，适合大棚或室内整理农具'
  }
  if (code >= 400 && code <= 410) {
    return '降雪天气，加固大棚，做好作物防冻保温'
  }
  if (windScale >= 6) {
    return '风力偏强，做好大棚、果树及苗木的防风加固'
  }
  if (tempMin <= 2) {
    return '气温偏低，警惕霜冻，敏感作物需做好保温防寒'
  }
  if (tempMax >= 35) {
    return '高温酷热，避开正午田间作业，及时灌溉补水'
  }
  if (code >= 500 && code <= 515) {
    return '能见度较差，外出作业留意安全，喷药施肥宜选清晨'
  }
  if (precip < 0.1 && tempMax >= 28) {
    return '晴热少雨，关注土壤墒情，必要时及时灌溉'
  }
  return '天气晴好，适宜播种、除草、施肥等田间作业'
}

module.exports = { generateFarmingTip }
