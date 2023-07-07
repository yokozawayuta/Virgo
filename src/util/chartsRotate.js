function computedTextWidth(text, fontSize = 14) {
  let span = document.getElementById('computedTextWidth')
  if (!span) {
    span = document.createElement('span')
    span.id = 'computedTextWidth'
    span.style.cssText =
      'visibility:hidden;position: absolute;left: -999em;top:-999em;'

    document.body.appendChild(span)
  }
  span.style.fontSize = `${fontSize}px`
  text = text?.replace(/\r\n/g, '<br>')
  text = text?.replace(/\n/g, '<br>')
  span.innerHTML = text
  return span.offsetWidth
}

function getRotate(xData, dom) {
  // 计算x周文本总宽度
  const textWidth = xData.reduce(
    (value, current) => value + computedTextWidth(current),
    0
  )
  // 计算组件容器宽度
  const width = dom._dom.clientWidth
  const rotate = width - 600 > textWidth ? 0 : 45
  return rotate
}

export { getRotate }
