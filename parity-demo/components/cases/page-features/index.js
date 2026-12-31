Component({
  properties: {
    renderer: { type: String, value: 'webview' },
    scrollTop: { type: Number, value: 0 },
    scrollCount: { type: Number, value: 0 },
    reachBottomCount: { type: Number, value: 0 },
    pullDownCount: { type: Number, value: 0 },
    refreshing: { type: Boolean, value: false },
    windowSize: { type: String, value: '-' },
    resizeCount: { type: Number, value: 0 },
    windowResizeCount: { type: Number, value: 0 },
    statusText: { type: String, value: '就绪' },
  },
  data: {
    alertEnabled: false,
    bgLabel: '#e8eef5',
    bgTextStyle: 'dark',
    fillerItems: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  },
  methods: {
    onScrollToMid() {
      if (this.data.renderer === 'skyline') {
        this.triggerEvent('skyscroll', { scrollTop: 520 })
      } else {
        wx.pageScrollTo({ scrollTop: 520, duration: 350 })
      }
      this.triggerEvent('status', { text: 'pageScrollTo(520, 350ms)' })
    },
    onScrollToAnchor() {
      if (this.data.renderer === 'skyline') {
        this.triggerEvent('skyscroll', { intoView: 'scroll-anchor' })
      } else {
        wx.pageScrollTo({ selector: '#scroll-anchor', offsetTop: -16, duration: 350 })
      }
      this.triggerEvent('status', { text: 'pageScrollTo(#scroll-anchor)' })
    },
    onScrollToTop() {
      if (this.data.renderer === 'skyline') {
        this.triggerEvent('skyscroll', { scrollTop: 0 })
      } else {
        wx.pageScrollTo({ scrollTop: 0, duration: 300 })
      }
      this.triggerEvent('status', { text: 'pageScrollTo(0, 300ms)' })
    },
    onStartPullDown() {
      if (this.data.renderer === 'skyline') {
        this.triggerEvent('skyscroll', { startRefresh: true })
      } else {
        wx.startPullDownRefresh()
      }
      this.triggerEvent('status', { text: 'startPullDownRefresh()' })
    },
    onStopPullDown() {
      wx.stopPullDownRefresh()
      this.triggerEvent('stoprefresh')
      this.triggerEvent('status', { text: 'stopPullDownRefresh()' })
    },
    onSetBgSplit() {
      wx.setBackgroundColor({
        backgroundColor: '#e8eef5',
        backgroundColorTop: '#2563eb',
        backgroundColorBottom: '#f59e0b',
      })
      wx.setBackgroundTextStyle({ textStyle: 'light' })
      this.setData({ bgLabel: '顶#2563eb / 底#f59e0b', bgTextStyle: 'light' })
      this.triggerEvent('status', { text: 'setBackgroundColor(蓝顶/暖底)' })
    },
    onSetBgDark() {
      wx.setBackgroundColor({
        backgroundColor: '#1e293b',
        backgroundColorTop: '#0f172a',
        backgroundColorBottom: '#0f172a',
      })
      wx.setBackgroundTextStyle({ textStyle: 'light' })
      this.setData({ bgLabel: '#1e293b', bgTextStyle: 'light' })
      this.triggerEvent('status', { text: 'setBackgroundColor(#1e293b, light)' })
    },
    onSetBgDefault() {
      wx.setBackgroundColor({
        backgroundColor: '#e8eef5',
        backgroundColorTop: '#d9e7ff',
        backgroundColorBottom: '#f5e9dc',
      })
      wx.setBackgroundTextStyle({ textStyle: 'dark' })
      this.setData({ bgLabel: '#e8eef5', bgTextStyle: 'dark' })
      this.triggerEvent('status', { text: '已恢复默认浅灰背景 + dark' })
    },
    onToggleUnloadAlert() {
      if (this.data.alertEnabled) {
        wx.disableAlertBeforeUnload()
        this.setData({ alertEnabled: false })
        this.triggerEvent('status', { text: 'disableAlertBeforeUnload()' })
      } else {
        wx.enableAlertBeforeUnload({ message: '有未保存内容，确定离开当前页面吗？' })
        this.setData({ alertEnabled: true })
        this.triggerEvent('status', { text: 'enableAlertBeforeUnload() 已开启' })
      }
    },
    onTryNavigateBack() {
      wx.navigateBack({
        delta: 1,
        fail: (err) => {
          this.triggerEvent('status', { text: `navigateBack 被拦截: ${err && err.errMsg ? err.errMsg : 'cancel'}` })
        },
      })
    },
    onAnimNavGreen() {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#07c160',
        animation: { duration: 400, timingFunc: 'easeInOut' },
      })
      this.triggerEvent('status', { text: 'setNavigationBarColor(#07c160, 400ms)' })
    },
    onAnimNavNavy() {
      wx.setNavigationBarColor({
        frontColor: '#ffffff',
        backgroundColor: '#1d4ed8',
        animation: { duration: 400, timingFunc: 'easeIn' },
      })
      this.triggerEvent('status', { text: 'setNavigationBarColor(#1d4ed8, 400ms)' })
    },
    onAnimNavWhite() {
      wx.setNavigationBarColor({
        frontColor: '#000000',
        backgroundColor: '#ffffff',
        animation: { duration: 300, timingFunc: 'easeOut' },
      })
      this.triggerEvent('status', { text: 'setNavigationBarColor(#ffffff, 300ms)' })
    },
    onRelaunchSelf() {
      wx.reLaunch({ url: `/pages/${this.data.renderer}/page-features/index` })
    },
    onHideHome() {
      wx.hideHomeButton()
      this.triggerEvent('status', { text: 'hideHomeButton() 已调用' })
    },
  },
})
