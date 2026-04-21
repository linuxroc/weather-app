const store = new Map()

function getCache(key) {
  const item = store.get(key)

  if (!item) {
    return null
  }

  if (item.expiresAt <= Date.now()) {
    store.delete(key)
    return null
  }

  return item.value
}

function setCache(key, value, ttl = 10 * 60 * 1000) {
  store.set(key, {
    value,
    expiresAt: Date.now() + ttl
  })

  return value
}

module.exports = {
  getCache,
  setCache
}
