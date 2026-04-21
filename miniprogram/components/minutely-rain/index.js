Component({
  properties: {
    data: {
      type: Object,
      value: {
        summary: '',
        bars: []
      }
    },
    forecastKeypoint: {
      type: String,
      value: ''
    }
  },
  methods: {
    getBarHeight(value) {
      const height = Number(value || 0) * 36
      return `${height < 8 ? 8 : height}rpx`
    }
  }
})
