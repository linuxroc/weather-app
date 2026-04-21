Component({
  properties: {
    visible: {
      type: Boolean,
      value: false
    },
    item: {
      type: Object,
      value: null
    }
  },
  methods: {
    close() {
      this.triggerEvent('close')
    },
    stop() { }
  }
})
