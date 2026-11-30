// Demonstração da rampa na abertura: a página acende conforme a hora escolhida.
(function () {
  var root = document.documentElement, $ = function (id) { return document.getElementById(id) }
  var day = { uv: .55, branco: .75, azul: 1 }, eve = { uv: .35, branco: .12, azul: .72 }, moon = { uv: .01, branco: .01, azul: .01 }
  var rgb = { uv: [163, 91, 245], branco: [233, 241, 255], azul: [59, 130, 255] }
  var T = { on: 540, onEnd: 660, dusk: 1020, duskEnd: 1110, off: 1230, offEnd: 1320 }
  var ease = function (x) { return x * x * (3 - 2 * x) }
  function level(ch, m) {
    if (m < T.on) return moon[ch]
    if (m < T.onEnd) return moon[ch] + (day[ch] - moon[ch]) * ease((m - T.on) / (T.onEnd - T.on))
    if (m < T.dusk) return day[ch]
    if (m < T.duskEnd) return day[ch] + (eve[ch] - day[ch]) * ease((m - T.dusk) / (T.duskEnd - T.dusk))
    if (m < T.off) return eve[ch]
    if (m < T.offEnd) return eve[ch] + (moon[ch] - eve[ch]) * ease((m - T.off) / (T.offEnd - T.off))
    return moon[ch]
  }
  function phase(m) {
    if (m < T.on || m >= T.offEnd) return 'Luar'
    if (m < T.onEnd) return 'Amanhecendo'
    if (m < T.dusk) return 'Dia'
    if (m < T.duskEnd) return 'Entardecendo'
    if (m < T.off) return 'Fim do dia'
    return 'Anoitecendo'
  }
  Object.keys(rgb).forEach(function (ch) {
    var d = ''
    for (var m = 0; m <= 1440; m += 5) d += (m ? 'L' : 'M') + m + ' ' + (126 - level(ch, m) * 116).toFixed(1)
    $('c-' + ch).setAttribute('d', d)
  })
  function show(m) {
    var sum = 0, mix = [0, 0, 0], max = 0
    Object.keys(rgb).forEach(function (ch) {
      var l = level(ch, m); sum += l; max = Math.max(max, l)
      for (var i = 0; i < 3; i++) mix[i] += rgb[ch][i] * l
    })
    root.style.setProperty('--beam', mix.map(function (v) { return Math.round(v / (sum || 1)) }).join(', '))
    root.style.setProperty('--glow', (.08 + .92 * max).toFixed(3))
    $('hora').textContent = ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2)
    $('fase').textContent = phase(m)
    $('agora').setAttribute('x1', m); $('agora').setAttribute('x2', m)
  }
  var input = $('dia'), touched = false
  input.addEventListener('input', function () { touched = true; show(Number(input.value)) })
  var end = 735
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) { input.value = end; show(end); return }
  // um amanhecer ao abrir a página; em aparelho lento, termina de qualquer jeito em 3 s
  var start = 540, t0 = performance.now(), done = false
  function finish() { if (!done && !touched) { input.value = end; show(end) } done = true }
  setTimeout(finish, 3000)
  show(start)
  requestAnimationFrame(function step() {
    if (done || touched) return
    var k = (performance.now() - t0) / 2400
    if (k >= 1) return finish()
    var m = Math.round((start + (end - start) * k) / 5) * 5
    input.value = m; show(m)
    requestAnimationFrame(step)
  })
})()
