
/**
 * jAlert
 */
function jAlert(content, inOptions) {
  const options = {
    onClose: null,
    parent: $('body'),
    title: '提示',
    removeTime: 300,
    whiteImgHeader: false// 使用nint_white.png (.white-img-header)
  }
  $.extend(options, inOptions)
  const _container = $(document.createElement('div'))
  const _panel = $(document.createElement('div'))
  const _panelHeading = $(document.createElement('div'))
  const _panelBody = $(document.createElement('div'))
  const _panelFooter = $(document.createElement('div'))
  const _removeBtnTop = $(document.createElement('button'))
  const _removeBtnBottom = $(document.createElement('button'))

  _container.addClass('alert-container')
  _panel.addClass('alert-panel')
  _panelHeading.addClass('alert-panel-heading')
  _panelBody.addClass('alert-panel-body')
  _panelFooter.addClass('alert-panel-footer')
  _removeBtnTop.addClass('alert-remove-button-top btn-remove')
  _removeBtnBottom.addClass('alert-remove-button-bottom btn-remove btn btn-sm btn-primary hover-lighting btn-china btn-ec no-radius ').html('決定する')

  _panelHeading.html("<span class='alert-title-span title-span-pc low-weight-line'>" + (options.title) + '</span>').append(_removeBtnTop)
  _panelBody.append(content)
  _panelFooter.append(_removeBtnBottom)
  _panel.append(_panelHeading).append(_panelBody).append(_panelFooter)
  _container.append(_panel)

  // 添加class
  if (options.whiteImgHeader) {
    _container.addClass('white-img-header')
  }

  options.parent.append(_container)

  _container.delegate('button.btn-remove', 'click', function () {
    _container.addClass('remove')
    if (typeof (options.onClose) === 'function') {
      options.onClose()
    }
    setTimeout(function () {
      _container.remove()
    }, options.removeTime)
  })
}

/**
 * 从底部alert
 */
function jBottomAlert(content, inOptions) {
  const options = {
    parent: $('body'),
    duration: 500, // 显示500ms,
    transition: 500, // 动画效果需要的时间
    pointerEvent: false// pointEvent :none
  }
  let _parent
  $.extend(options, inOptions)
  if (options.parent.children('div.alert-bottom-parent-container').length === 0) {
    _parent = $(document.createElement('div'))
    _parent.addClass('alert-bottom-parent-container')
    options.parent.append(_parent)
  } else {
    _parent = options.parent.children('div.alert-bottom-parent-container')
  }
  const _container = $(document.createElement('div'))
  const _span = $(document.createElement('span'))
  _span.addClass('alert-bottom-span').css('animation-duration', options.transition + 'ms').html(content)
  _container.addClass('alert-bottom-container').append(_span).css('animation-duration', options.transition + 'ms')
  _container.css('pointer-events', options.pointerEvent ? 'all' : 'none')
  _parent.append(_container)
  _parent.show()
  setTimeout(function () {
    _container.addClass('remove')
    setTimeout(function () {
      _container.remove()
      if (_parent.children('div.alert-bottom-container').length === 0) {
        _parent.hide()
      }
    }, options.transition)
  }, options.duration + options.transition)
}
