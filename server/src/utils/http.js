const axios = require('axios')

const http = axios.create({
  timeout: 8000
})

module.exports = {
  http
}
