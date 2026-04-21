require('dotenv').config()

const express = require('express')
const cors = require('cors')
const weatherRouter = require('./routes/weather')
const geoRouter = require('./routes/geo')
const healthRouter = require('./routes/health')

const app = express()

app.use(cors())
app.use(express.json())

app.get('/', (req, res) => {
  res.json({
    message: 'weather server is running'
  })
})

app.use('/api/health', healthRouter)
app.use('/api/weather', weatherRouter)
app.use('/api/geo', geoRouter)

const port = process.env.PORT || 3000

app.listen(port, () => {
  console.log(`server running at http://localhost:${port}`)
})
