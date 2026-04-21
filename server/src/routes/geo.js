const express = require('express')
const { searchGeo } = require('../controllers/geoController')

const router = express.Router()

router.get('/search', searchGeo)

module.exports = router
