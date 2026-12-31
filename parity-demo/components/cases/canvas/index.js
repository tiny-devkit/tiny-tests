const { runCanvasFrames } = require('../../../common/canvas-frames')

Component({
  properties: { renderer: { type: String, value: 'webview' } },
  data: {
    drawCount: 0,
    statusText: '查询画布中',
    animation: '未运行',
    image: '未运行',
  },
  lifetimes: {
    ready() {
      this.onRedraw()
    },
    detached() {
      this.stopDrawing()
    },
  },
  methods: {
    stopDrawing() {
      this._run = null
      clearTimeout(this._queryTimeout)
      if (this._stopFrames) this._stopFrames()
      this._stopFrames = null
      clearTimeout(this._imageTimeout)
    },
    onClear() {
      this.stopDrawing()
      if (this._ctx) this._ctx.clearRect(0, 0, 300, 160)
      this.setData({ statusText: '已请求清空', animation: '已停止', image: '已停止' })
    },
    onRedraw() {
      this.stopDrawing()
      const run = {}
      this._run = run
      this.setData({ statusText: '查询画布中', animation: '未运行', image: '未运行' })
      this._queryTimeout = setTimeout(() => {
        if (run !== this._run) return
        this.setData({
          statusText: this.properties.renderer === 'skyline'
            ? '节点查询超时（微信 IDE Skyline 模拟器暂不支持原生 Canvas，请真机验证）'
            : '节点查询超时（2 秒内无回调）',
        })
      }, 2000)
      this.createSelectorQuery().select('#parity-canvas')
        .fields({ node: true, size: true }).exec(([item]) => {
          clearTimeout(this._queryTimeout)
          if (run !== this._run) return
          try {
            if (!item || !item.node) throw new Error('未获取到画布节点')
            const canvas = item.node
            const ctx = canvas.getContext('2d')
            if (!ctx) throw new Error('2D 上下文不可用')
            this._ctx = ctx
            const dpr = wx.getWindowInfo().pixelRatio
            canvas.width = Math.round(300 * dpr)
            canvas.height = Math.round(160 * dpr)
            ctx.scale(dpr, dpr)
            const count = this.data.drawCount + 1
            this.drawShapes(ctx, count)
            this.setData({
              drawCount: count,
              statusText: '2D 已提交 · ' + Math.round(item.width) + '×' + Math.round(item.height) + ' @' + dpr + 'x',
            })
            this._stopFrames = runCanvasFrames(canvas, frame => {
              ctx.fillStyle = '#eef6ff'
              ctx.fillRect(0, 90, 210, 26)
              ctx.fillStyle = '#7c3aed'
              ctx.beginPath()
              ctx.arc(10 + frame * 1.5, 103, 7, 0, Math.PI * 2)
              ctx.fill()
            }, animation => this.setData({ animation }))
            this.loadImage(canvas, ctx, run)
          } catch (error) {
            this.setData({ statusText: String(error) })
          }
        })
    },
    drawShapes(ctx, count) {
      ctx.clearRect(0, 0, 300, 160)
      ctx.fillStyle = '#eef6ff'
      ctx.fillRect(0, 0, 300, 160)
      ctx.fillStyle = '#07c160'
      ctx.fillRect(18, 22, 92, 62)
      ctx.fillStyle = '#1677ff'
      ctx.beginPath()
      ctx.arc(168, 54, 32, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = '#fa8c16'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(226, 82)
      ctx.lineTo(254, 24)
      ctx.lineTo(282, 82)
      ctx.closePath()
      ctx.stroke()
      ctx.fillStyle = '#1f2329'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('Canvas 2D #' + count, 18, 138)
    },
    loadImage(canvas, ctx, run) {
      const finish = image => {
        if (run !== this._run) return
        clearTimeout(this._imageTimeout)
        this.setData({ image })
      }
      this.setData({ image: '加载中' })
      this._imageTimeout = setTimeout(() => finish('3 秒内无回调'), 3000)
      try {
        const image = canvas.createImage()
        image.onload = () => {
          if (run !== this._run) return
          try {
            ctx.drawImage(image, 212, 104, 80, 45)
            finish('onload 已触发，已提交 drawImage')
          } catch (error) {
            finish(String(error))
          }
        }
        image.onerror = () => finish('加载失败')
        image.src = '/assets/sample-photo.png'
      } catch (error) {
        finish(String(error))
      }
    },
  },
})
