Component({
  properties: {
    title: {
      type: String,
      value: '',
    },
    back: {
      type: Boolean,
      value: true,
    },
    background: {
      type: String,
      value: '#ffffff',
    },
    color: {
      type: String,
      value: '#1f2329',
    },
    loading: {
      type: Boolean,
      value: false,
    },
  },
  data: {
    statusBarHeight: 44,
    barHeight: 44,
  },
  lifetimes: {
    attached() {
      let statusBarHeight = 44
      try {
        if (typeof wx.getWindowInfo === 'function') {
          const info = wx.getWindowInfo()
          if (info && typeof info.statusBarHeight === 'number') {
            statusBarHeight = info.statusBarHeight
          }
        } else if (typeof wx.getSystemInfoSync === 'function') {
          const info = wx.getSystemInfoSync()
          if (info && typeof info.statusBarHeight === 'number') {
            statusBarHeight = info.statusBarHeight
          }
        }
      } catch (err) {
        // Use default safe area height when unavailable.
      }
      this.setData({ statusBarHeight })
    },
  },
  methods: {
    onBack() {
      wx.navigateBack({
        delta: 1,
        fail() {
          wx.reLaunch({ url: '/pages/index/index' })
        },
      })
    },
  },
})
