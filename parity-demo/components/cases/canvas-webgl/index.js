const { runCanvasFrames } = require('../../../common/canvas-frames')

const vertex = `
  attribute vec3 position;
  attribute vec3 color;
  uniform float angle;
  varying lowp vec3 tint;
  void main() {
    float c = cos(angle), s = sin(angle);
    vec3 p = position;
    p.xz = mat2(c, s, -s, c) * p.xz;
    p.yz = mat2(0.8, 0.6, -0.6, 0.8) * p.yz;
    gl_Position = vec4(p, 1.0);
    tint = color;
  }`
const fragment = `
  varying lowp vec3 tint;
  void main() { gl_FragColor = vec4(tint, 1.0); }`

function drawSolid(gl) {
  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  const dispose = () => {
    gl.useProgram(null)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      const ok = gl.getShaderParameter(shader, gl.COMPILE_STATUS)
      const error = !ok && gl.getShaderInfoLog(shader)
      if (ok) gl.attachShader(program, shader)
      gl.deleteShader(shader)
      if (!ok) throw new Error('编译失败 ' + error)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const a = [0, 0.86, 0], b = [-0.72, -0.36, 0.42]
    const c = [0.72, -0.36, 0.42], d = [0, -0.36, -0.83]
    const data = []
    function face(p, q, r, color) {
      for (const point of [p, q, r]) data.push(...point, ...color)
    }
    face(a, b, c, [1, 0.52, 0.12])
    face(a, c, d, [0.17, 0.56, 1])
    face(a, d, b, [0.05, 0.84, 0.61])
    face(b, d, c, [0.94, 0.26, 0.52])
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    for (const [name, offset] of [['position', 0], ['color', 12]]) {
      const location = gl.getAttribLocation(program, name)
      gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, offset)
      gl.enableVertexAttribArray(location)
    }
    const angle = gl.getUniformLocation(program, 'angle')
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0.05, 0.1, 0.2, 1)
    const draw = frame => {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform1f(angle, 0.4 + frame * Math.PI / 60)
      gl.drawArrays(gl.TRIANGLES, 0, 12)
      const error = gl.getError()
      if (error !== gl.NO_ERROR) throw new Error('GL error ' + error)
    }
    draw(0)
    return { draw, dispose }
  } catch (error) {
    dispose()
    throw error
  }
}

Component({
  properties: { renderer: { type: String, value: 'webview' } },
  data: { statusText: '查询画布中', animation: '未运行' },
  lifetimes: {
    ready() { this.onReplay() },
    detached() { this.release() },
  },
  methods: {
    release() {
      this._run = null
      clearTimeout(this._queryTimeout)
      if (this._stopFrames) this._stopFrames()
      this._stopFrames = null
      if (this._solid) this._solid.dispose()
      this._solid = null
    },
    onReplay() {
      this.release()
      const run = {}
      this._run = run
      this.setData({ statusText: '查询画布中', animation: '未运行' })
      this._queryTimeout = setTimeout(() => {
        if (run !== this._run) return
        this.setData({
          statusText: this.properties.renderer === 'skyline'
            ? '节点查询超时（微信 IDE Skyline 模拟器暂不支持原生 Canvas，请真机验证）'
            : '节点查询超时（2 秒内无回调）',
        })
      }, 2000)
      this.createSelectorQuery().select('#parity-webgl').node().exec(([item]) => {
        clearTimeout(this._queryTimeout)
        if (run !== this._run) return
        try {
          if (!item || !item.node) throw new Error('未获取到画布节点')
          const canvas = item.node
          const gl = canvas.getContext('webgl')
          if (!gl) {
            this.setData({ statusText: 'getContext(\'webgl\') 返回 null' })
            return
          }
          canvas.width = canvas.height = Math.round(260 * wx.getWindowInfo().pixelRatio)
          const solid = drawSolid(gl)
          this._solid = solid
          this.setData({ statusText: '着色器已链接，首帧已提交' })
          this._stopFrames = runCanvasFrames(canvas, solid.draw, animation => this.setData({ animation }))
        } catch (error) {
          this.setData({ statusText: String(error) })
        }
      })
    },
  },
})
