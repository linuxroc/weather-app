function mapWeatherCode(code) {
  const n = Number(code)
  if (n === 100 || n === 150) return 'sunny'
  if ([101, 102, 103, 151, 152, 153].includes(n)) return 'cloudy'
  if ([104, 154].includes(n)) return 'overcast'
  if ([300, 301, 305, 306].includes(n)) return 'light_rain'
  if ([307, 308, 309, 310, 311, 312, 313].includes(n)) return 'heavy_rain'
  if ([302, 303, 304].includes(n)) return 'thunderstorm'
  if (n >= 400 && n <= 410) return 'snow'
  if ([500, 501, 509, 510, 514, 515].includes(n)) return 'fog'
  if ([502, 511, 512, 513].includes(n)) return 'haze'
  return 'cloudy'
}

module.exports = { mapWeatherCode }
