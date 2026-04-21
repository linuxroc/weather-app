const { getWeatherBundle } = require('../services/weatherMapper')

async function getWeather(req, res) {
  try {
    const { lat, lon } = req.query

    if (!lat || !lon) {
      return res.status(400).json({
        message: 'lat and lon are required'
      })
    }

    const data = await getWeatherBundle({ lat, lon })
    res.json(data)
  } catch (error) {
    console.error(error.response?.data || error.message)

    res.status(500).json({
      message: 'failed to fetch weather'
    })
  }
}

module.exports = {
  getWeather
}
