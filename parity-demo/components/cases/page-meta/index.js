Component({
  properties: {
    renderer: { type: String, value: 'webview' },
    nbTitle: { type: String, value: '' },
    nbLoading: { type: Boolean, value: false },
    bgColor: { type: String, value: '#f5f6f8' },
    pageStyleActive: { type: Boolean, value: false },
    scrollDoneCount: { type: Number, value: 0 },
    resizeCount: { type: Number, value: 0 },
    lastSize: { type: String, value: '-' },
    statusText: { type: String, value: '点击按钮验证 page-meta 与 navigation-bar 属性联动' },
  },
  data: {
    spacers: [1, 2, 3, 4, 5, 6],
  },
  methods: {
    onToggleTitle() { this.triggerEvent('toggletitle') },
    onToggleLoading() { this.triggerEvent('toggleloading') },
    onToggleNavColor() { this.triggerEvent('togglenavcolor') },
    onToggleBg() { this.triggerEvent('togglebg') },
    onTogglePageStyle() { this.triggerEvent('togglepagestyle') },
    onScrollDown() { this.triggerEvent('scrolldown') },
    onScrollTop() { this.triggerEvent('scrolltop') },
  },
})
