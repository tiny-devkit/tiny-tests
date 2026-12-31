Page({
  data: {
    nbTitle: 'page-meta · Skyline',
    nbLoading: false,
    nbFrontColor: '#000000',
    nbBgColor: '#ffffff',
    bgColor: '#f5f6f8',
    bgColorTop: '#dbeafe',
    bgColorBottom: '#fef3c7',
    bgTextStyle: 'dark',
    pageStyle: '',
    pageStyleActive: false,
    scrollTop: '',
    skyScrollTop: 0,
    scrollDoneCount: 0,
    resizeCount: 0,
    lastSize: '-',
    toggled: false,
    navDark: false,
    bgAlt: false,
    statusText: '就绪',
  },
  onToggleTitle() {
    const toggled = !this.data.toggled
    this.setData({
      toggled,
      nbTitle: toggled ? '动态标题已生效' : 'page-meta · Skyline',
      statusText: 'navigation-bar title updated',
    })
  },
  onToggleLoading() {
    const nbLoading = !this.data.nbLoading
    this.setData({ nbLoading, statusText: `navigation-bar loading=${nbLoading}` })
  },
  onToggleNavColor() {
    const navDark = !this.data.navDark
    this.setData({
      navDark,
      nbFrontColor: navDark ? '#ffffff' : '#000000',
      nbBgColor: navDark ? '#07c160' : '#ffffff',
      statusText: `navigation-bar color -> ${navDark ? '#07c160' : '#ffffff'} (400ms)`,
    })
  },
  onToggleBg() {
    const bgAlt = !this.data.bgAlt
    this.setData({
      bgAlt,
      bgColor: bgAlt ? '#1e293b' : '#f5f6f8',
      bgColorTop: bgAlt ? '#0f172a' : '#dbeafe',
      bgColorBottom: bgAlt ? '#0f172a' : '#fef3c7',
      bgTextStyle: bgAlt ? 'light' : 'dark',
      statusText: `page-meta backgroundColor -> ${bgAlt ? '#1e293b' : '#f5f6f8'}`,
    })
  },
  onTogglePageStyle() {
    const active = !this.data.pageStyleActive
    this.setData({
      pageStyleActive: active,
      pageStyle: active ? 'background-color: #fffbeb;' : '',
      statusText: `page-style ${active ? '已应用' : '已清除'}`,
    })
  },
  onScrollDown() {
    this.setData({ scrollTop: '420px', skyScrollTop: 420, statusText: 'page-meta scroll-top=420px' })
  },
  onScrollTop() {
    this.setData({ scrollTop: '0px', skyScrollTop: 0, statusText: 'page-meta scroll-top=0px' })
  },
  onScrollDone() {
    this.setData({
      scrollDoneCount: this.data.scrollDoneCount + 1,
      statusText: `bindscrolldone 第 ${this.data.scrollDoneCount + 1} 次触发`,
    })
  },
  onMetaResize(e) {
    const size = (e.detail && e.detail.size) || {}
    this.setData({
      resizeCount: this.data.resizeCount + 1,
      lastSize: `${size.windowWidth || '-'}x${size.windowHeight || '-'}`,
      statusText: `bindresize -> ${size.windowWidth}x${size.windowHeight}`,
    })
  },
})
