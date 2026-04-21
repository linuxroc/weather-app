function getHealth(req, res) {
  res.json({
    ok: true,
    service: 'weather-server',
    time: new Date().toISOString()
  })
}

module.exports = {
  getHealth
}
