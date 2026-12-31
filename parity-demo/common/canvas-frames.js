// Keep the first draw independent of frame scheduling so both can be inspected.
function runCanvasFrames(canvas, draw, report) {
  if (typeof canvas.requestAnimationFrame !== 'function') {
    report('缺少 requestAnimationFrame')
    return
  }
  let stopped = false
  let handle
  let count = 0
  const stop = () => {
    stopped = true
    clearTimeout(timeout)
    if (handle != null && typeof canvas.cancelAnimationFrame === 'function') {
      canvas.cancelAnimationFrame(handle)
    }
  }
  const timeout = setTimeout(() => {
    stop()
    report('超时，收到 ' + count + ' 帧')
  }, 10000)
  function schedule() {
    try {
      handle = canvas.requestAnimationFrame(() => {
        if (stopped) return
        handle = null
        try {
          draw(++count)
          if (count === 1 || count % 30 === 0) report(count + ' 帧')
          if (count < 120) schedule()
          else stop()
        } catch (error) {
          stop()
          report(String(error))
        }
      })
    } catch (error) {
      stop()
      report(String(error))
    }
  }
  schedule()
  return stop
}

module.exports = { runCanvasFrames }
