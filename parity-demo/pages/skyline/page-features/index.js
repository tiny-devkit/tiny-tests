Page({
  data: {
    scrollTop: 0,
    scrollCount: 0,
    reachBottomCount: 0,
    pullDownCount: 0,
    refreshing: false,
    skyScrollTop: 0,
    skyScrollIntoView: '',
    windowSize: '-',
    resizeCount: 0,
    windowResizeCount: 0,
    statusText: '下拉刷新、滚动触底、返回拦截、窗口旋转均可在本页实测',
  },
  onLoad() {
    this._refreshTimer = null
    this._onWindowResize = (res) => {
      const size = (res && res.size) || res || {}
      this.setData({
        windowResizeCount: this.data.windowResizeCount + 1,
        windowSize: `${size.windowWidth || '-'}x${size.windowHeight || '-'}`,
        statusText: `wx.onWindowResize -> ${size.windowWidth}x${size.windowHeight}`,
      })
    }
    try {
      const sys = wx.getSystemInfoSync()
      this.setData({ windowSize: `${sys.windowWidth}x${sys.windowHeight}` })
    } catch (_) {}
    if (typeof wx.onWindowResize === 'function') {
      wx.onWindowResize(this._onWindowResize)
    }
  },
  onUnload() {
    if (this._refreshTimer) clearTimeout(this._refreshTimer)
    if (typeof wx.offWindowResize === 'function' && this._onWindowResize) {
      wx.offWindowResize(this._onWindowResize)
    }
  },
  onPageScroll(e) {
    const rawTop = e && e.detail && typeof e.detail.scrollTop === 'number'
      ? e.detail.scrollTop
      : (e && typeof e.scrollTop === 'number' ? e.scrollTop : 0)
    this.setData({
      scrollTop: Math.round(rawTop),
      scrollCount: this.data.scrollCount + 1,
    })
  },
  onReachBottom() {
    this.setData({
      reachBottomCount: this.data.reachBottomCount + 1,
      statusText: `onReachBottom 第 ${this.data.reachBottomCount + 1} 次触发`,
    })
  },
  onPullDownRefresh() {
    if (this._refreshTimer) clearTimeout(this._refreshTimer)
    const next = this.data.pullDownCount + 1
    this.setData({
      pullDownCount: next,
      refreshing: true,
      statusText: `onPullDownRefresh 第 ${next} 次触发，1.5s 后自动 stop`,
    })
    this._refreshTimer = setTimeout(() => {
      this._refreshTimer = null
      this.setData({ refreshing: false, statusText: `第 ${next} 次下拉刷新已完成` })
    }, 1500)
  },
  onSkyScroll(e) {
    const d = (e && e.detail) || {}
    if (d.startRefresh) {
      this.setData({ refreshing: true })
      return
    }
    if (d.intoView) {
      this.setData({ skyScrollIntoView: '' }, () => {
        this.setData({ skyScrollIntoView: d.intoView })
      })
      return
    }
    if (typeof d.scrollTop === 'number') {
      this.setData({ skyScrollTop: d.scrollTop })
    }
  },
  onResize(res) {
    const size = (res && res.size) || {}
    this.setData({
      resizeCount: this.data.resizeCount + 1,
      windowSize: `${size.windowWidth || '-'}x${size.windowHeight || '-'}`,
      statusText: `Page.onResize -> ${size.windowWidth}x${size.windowHeight}`,
    })
  },
  onStatus(e) {
    if (e.detail && e.detail.text) this.setData({ statusText: e.detail.text })
  },
  onStopRefresh() {
    if (this._refreshTimer) {
      clearTimeout(this._refreshTimer)
      this._refreshTimer = null
    }
    this.setData({ refreshing: false })
  },
  onBackToTop() {
    this.setData({ skyScrollTop: 0, statusText: 'pageScrollTo(0, 300ms)' })
  },
})
