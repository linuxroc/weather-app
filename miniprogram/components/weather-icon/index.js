const ICONS_LIGHT = {
  sunny: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="12" fill="#FFC94A"/><g stroke="#FFC94A" stroke-width="3" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/><line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/><line x1="14" y1="14" x2="18" y2="18"/><line x1="46" y1="46" x2="50" y2="50"/><line x1="50" y1="14" x2="46" y2="18"/><line x1="14" y1="50" x2="18" y2="46"/></g></svg>',
  clear_night: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 44 14 A 20 20 0 1 0 44 50 A 16 16 0 0 1 44 14 Z" fill="#F5EBB9"/><circle cx="14" cy="18" r="1.5" fill="#FFFFFF"/><circle cx="20" cy="40" r="1" fill="#FFFFFF"/><circle cx="48" cy="52" r="1.2" fill="#FFFFFF"/></svg>',
  cloudy: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="8" fill="#FFC94A"/><path d="M 18 48 C 12 48 8 44 8 38 C 8 32 13 28 18 28 C 19 22 25 18 31 18 C 38 18 43 23 43 30 C 50 30 54 34 54 40 C 54 45 50 48 46 48 Z" fill="#C3D3EE"/></svg>',
  cloudy_night: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 20 18 A 7 7 0 1 0 20 32 A 5 5 0 0 1 20 18 Z" fill="#F5EBB9"/><path d="M 18 50 C 12 50 8 46 8 40 C 8 34 13 30 18 30 C 19 26 25 22 31 22 C 38 22 43 27 43 34 C 50 34 54 38 54 44 C 54 48 50 50 46 50 Z" fill="#8EA0C0"/></svg>',
  overcast: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 26 22 C 32 22 37 26 38 30 C 44 30 48 34 48 40 C 48 45 44 48 40 48 L 20 48 C 14 48 10 44 10 38 C 10 32 14 28 20 28 C 21 25 23 22 26 22 Z" fill="#98A6B8"/><path d="M 32 14 C 37 14 41 17 42 21 C 47 21 50 24 50 28 L 38 28 C 35 28 32 26 31 23 C 30 20 30 16 32 14 Z" fill="#B8C5D8"/></svg>',
  light_rain: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 36 C 12 36 8 32 8 26 C 8 20 13 16 18 16 C 19 12 24 8 30 8 C 37 8 42 13 42 20 C 49 20 53 24 53 30 C 53 35 49 38 45 38 Z" fill="#8EA3C8"/><g stroke="#5B86E5" stroke-width="3" stroke-linecap="round"><line x1="20" y1="44" x2="16" y2="54"/><line x1="32" y1="44" x2="28" y2="54"/><line x1="44" y1="44" x2="40" y2="54"/></g></svg>',
  heavy_rain: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 32 C 12 32 8 28 8 22 C 8 16 13 12 18 12 C 19 8 24 4 30 4 C 37 4 42 9 42 16 C 49 16 53 20 53 26 C 53 31 49 34 45 34 Z" fill="#5A6E8E"/><g stroke="#2C6FCC" stroke-width="3" stroke-linecap="round"><line x1="16" y1="40" x2="12" y2="52"/><line x1="24" y1="40" x2="20" y2="52"/><line x1="32" y1="40" x2="28" y2="52"/><line x1="40" y1="40" x2="36" y2="52"/><line x1="48" y1="40" x2="44" y2="52"/></g></svg>',
  thunderstorm: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 30 C 12 30 8 26 8 20 C 8 14 13 10 18 10 C 19 6 24 2 30 2 C 37 2 42 7 42 14 C 49 14 53 18 53 24 C 53 29 49 32 45 32 Z" fill="#414345"/><path d="M 30 36 L 22 50 L 28 50 L 24 62 L 36 44 L 30 44 L 34 36 Z" fill="#FFD447"/></svg>',
  snow: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 32 C 12 32 8 28 8 22 C 8 16 13 12 18 12 C 19 8 24 4 30 4 C 37 4 42 9 42 16 C 49 16 53 20 53 26 C 53 31 49 34 45 34 Z" fill="#C3D3EE"/><g stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"><g transform="translate(18 48)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="0" y1="-4" x2="0" y2="4"/><line x1="-3" y1="-3" x2="3" y2="3"/><line x1="-3" y1="3" x2="3" y2="-3"/></g><g transform="translate(32 54)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="0" y1="-4" x2="0" y2="4"/></g><g transform="translate(46 48)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="0" y1="-4" x2="0" y2="4"/><line x1="-3" y1="-3" x2="3" y2="3"/><line x1="-3" y1="3" x2="3" y2="-3"/></g></g></svg>',
  fog: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g stroke="#BDC3C7" stroke-width="4" stroke-linecap="round"><line x1="10" y1="22" x2="54" y2="22"/><line x1="14" y1="32" x2="50" y2="32"/><line x1="8" y1="42" x2="56" y2="42"/></g></svg>',
  haze: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g stroke="#8E9EAB" stroke-width="4" stroke-linecap="round"><line x1="10" y1="22" x2="44" y2="22"/><line x1="20" y1="32" x2="54" y2="32"/><line x1="8" y1="42" x2="48" y2="42"/></g></svg>'
}

const ICONS_DARK = {
  sunny: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="12" fill="#FFE066"/><g stroke="#FFE066" stroke-width="3" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/><line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/><line x1="14" y1="14" x2="18" y2="18"/><line x1="46" y1="46" x2="50" y2="50"/><line x1="50" y1="14" x2="46" y2="18"/><line x1="14" y1="50" x2="18" y2="46"/></g></svg>',
  clear_night: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 44 14 A 20 20 0 1 0 44 50 A 16 16 0 0 1 44 14 Z" fill="#FFF5C2"/><circle cx="14" cy="18" r="1.8" fill="#FFFFFF"/><circle cx="20" cy="40" r="1.3" fill="#FFFFFF"/><circle cx="48" cy="52" r="1.5" fill="#FFFFFF"/></svg>',
  cloudy: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="8" fill="#FFE066"/><path d="M 18 48 C 12 48 8 44 8 38 C 8 32 13 28 18 28 C 19 22 25 18 31 18 C 38 18 43 23 43 30 C 50 30 54 34 54 40 C 54 45 50 48 46 48 Z" fill="#DAE4F5"/></svg>',
  cloudy_night: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 20 18 A 7 7 0 1 0 20 32 A 5 5 0 0 1 20 18 Z" fill="#FFF5C2"/><path d="M 18 50 C 12 50 8 46 8 40 C 8 34 13 30 18 30 C 19 26 25 22 31 22 C 38 22 43 27 43 34 C 50 34 54 38 54 44 C 54 48 50 50 46 50 Z" fill="#B7C4DE"/></svg>',
  overcast: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 26 22 C 32 22 37 26 38 30 C 44 30 48 34 48 40 C 48 45 44 48 40 48 L 20 48 C 14 48 10 44 10 38 C 10 32 14 28 20 28 C 21 25 23 22 26 22 Z" fill="#C5D0E2"/><path d="M 32 14 C 37 14 41 17 42 21 C 47 21 50 24 50 28 L 38 28 C 35 28 32 26 31 23 C 30 20 30 16 32 14 Z" fill="#DAE2F0"/></svg>',
  light_rain: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 36 C 12 36 8 32 8 26 C 8 20 13 16 18 16 C 19 12 24 8 30 8 C 37 8 42 13 42 20 C 49 20 53 24 53 30 C 53 35 49 38 45 38 Z" fill="#C5D0E2"/><g stroke="#7FB0FF" stroke-width="3" stroke-linecap="round"><line x1="20" y1="44" x2="16" y2="54"/><line x1="32" y1="44" x2="28" y2="54"/><line x1="44" y1="44" x2="40" y2="54"/></g></svg>',
  heavy_rain: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 32 C 12 32 8 28 8 22 C 8 16 13 12 18 12 C 19 8 24 4 30 4 C 37 4 42 9 42 16 C 49 16 53 20 53 26 C 53 31 49 34 45 34 Z" fill="#B0BED5"/><g stroke="#7FB0FF" stroke-width="3" stroke-linecap="round"><line x1="16" y1="40" x2="12" y2="52"/><line x1="24" y1="40" x2="20" y2="52"/><line x1="32" y1="40" x2="28" y2="52"/><line x1="40" y1="40" x2="36" y2="52"/><line x1="48" y1="40" x2="44" y2="52"/></g></svg>',
  thunderstorm: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 30 C 12 30 8 26 8 20 C 8 14 13 10 18 10 C 19 6 24 2 30 2 C 37 2 42 7 42 14 C 49 14 53 18 53 24 C 53 29 49 32 45 32 Z" fill="#6B6F7A"/><path d="M 30 36 L 22 50 L 28 50 L 24 62 L 36 44 L 30 44 L 34 36 Z" fill="#FFE066"/></svg>',
  snow: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M 18 32 C 12 32 8 28 8 22 C 8 16 13 12 18 12 C 19 8 24 4 30 4 C 37 4 42 9 42 16 C 49 16 53 20 53 26 C 53 31 49 34 45 34 Z" fill="#DAE4F5"/><g stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"><g transform="translate(18 48)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="0" y1="-4" x2="0" y2="4"/><line x1="-3" y1="-3" x2="3" y2="3"/><line x1="-3" y1="3" x2="3" y2="-3"/></g><g transform="translate(32 54)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="0" y1="-4" x2="0" y2="4"/></g><g transform="translate(46 48)"><line x1="-4" y1="0" x2="4" y2="0"/><line x1="0" y1="-4" x2="0" y2="4"/><line x1="-3" y1="-3" x2="3" y2="3"/><line x1="-3" y1="3" x2="3" y2="-3"/></g></g></svg>',
  fog: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g stroke="#DCE1E8" stroke-width="4" stroke-linecap="round"><line x1="10" y1="22" x2="54" y2="22"/><line x1="14" y1="32" x2="50" y2="32"/><line x1="8" y1="42" x2="56" y2="42"/></g></svg>',
  haze: '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g stroke="#C5CCD5" stroke-width="4" stroke-linecap="round"><line x1="10" y1="22" x2="44" y2="22"/><line x1="20" y1="32" x2="54" y2="32"/><line x1="8" y1="42" x2="48" y2="42"/></g></svg>'
}

function svgToDataUri(svg) {
  return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`
}

Component({
  properties: {
    theme: {
      type: String,
      value: 'cloudy'
    },
    size: {
      type: Number,
      value: 64
    }
  },
  data: {
    bg: '',
    mode: 'light'
  },
  observers: {
    theme() {
      this.updateIcon()
    }
  },
  lifetimes: {
    attached() {
      const app = getApp()
      const mode = (app && app.globalData && app.globalData.themeMode) || 'light'
      this.setData({ mode })
      this.updateIcon()

      this._themeCb = (m) => {
        this.setData({ mode: m })
        this.updateIcon()
      }
      if (app && app.subscribeTheme) app.subscribeTheme(this._themeCb)
    },
    detached() {
      const app = getApp()
      if (app && app.unsubscribeTheme && this._themeCb) {
        app.unsubscribeTheme(this._themeCb)
      }
    }
  },
  methods: {
    updateIcon() {
      const theme = this.data.theme || 'cloudy'
      const mode = this.data.mode || 'light'
      const pack = mode === 'dark' ? ICONS_DARK : ICONS_LIGHT
      const svg = pack[theme] || pack.cloudy || ICONS_LIGHT.cloudy
      this.setData({ bg: svgToDataUri(svg) })
    }
  }
})
