function mapWeatherCode(code) {
  const normalizedCode = Number(code)

  if (normalizedCode === 100 || normalizedCode === 150) {
    return 'sunny'
  }

  if ([101, 102, 103, 151, 152, 153].includes(normalizedCode)) {
    return 'cloudy'
  }

  if ([104, 154].includes(normalizedCode)) {
    return 'overcast'
  }

  if ([300, 301, 305, 306, 307, 308, 309, 310, 311, 312, 313].includes(normalizedCode)) {
    return normalizedCode >= 307 ? 'heavy_rain' : 'light_rain'
  }

  if ([302, 303].includes(normalizedCode)) {
    return 'thunderstorm'
  }

  if ([400, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410].includes(normalizedCode)) {
    return 'snow'
  }

  if ([500, 501, 509, 510, 514, 515].includes(normalizedCode)) {
    return 'fog'
  }

  if ([502, 511, 512, 513].includes(normalizedCode)) {
    return 'haze'
  }

  return 'cloudy'
}

module.exports = {
  mapWeatherCode
}
