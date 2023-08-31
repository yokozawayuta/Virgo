$(function () {
  setTimeout(init, 100)
})
function init() {
  let storage = JSON.parse(window.localStorage.getItem('selectShopPosition'))
  const _ul = $('#selectShop .item-ul-container>ul')
  const _swiperTarget = _ul.parent()
  if (storage == null) {
    storage = {
      bottom: '10px',
      right: 'calc(50vw - 200px)'
    }
  } else {
    storage = {
      bottom: Math.min(Math.max(0, parseInt(storage.bottom)), window.innerHeight - 100),
      right: Math.min(Math.max(0, parseInt(storage.right)), window.innerWidth - 500)
    }
  }
  $('#selectShop').css({
    bottom: storage.bottom,
    right: storage.right
  })
  if ($('#selectShop .bul li').length) {
    $('#selectShop').show()
  } else {
    $('#selectShop').hide()
  }
  listenImg()

  function listenImg() {
    const _selectItem = $('#selectShop')
    let mousedownIndex
    let mousedown = false
    let offset = { bottom: parseInt(_selectItem.css('bottom').replace('px', '')), right: parseInt(_selectItem.css('right').replace('px', '')) }
    $('#selectShop').delegate('#compare-shop-ul .ic-close.icon-delete-img', 'click', deleteShop)
    // 展开收起ul
    $('.extend-ul-btn').on('click', function () {
      _swiperTarget[0].swiperTo(0)
      _ul.toggleClass('extend-ul')
      if (_ul.hasClass('extend-ul')) {
        window.localStorage.setItem('selectItemExtend', true)
        $('span.ic-extend').removeClass('ic-extend').addClass('ic-collapse')
      } else {
        window.localStorage.setItem('selectItemExtend', false)
        $('span.ic-collapse').removeClass('ic-collapse').addClass('ic-extend')
      }
    })
    if (window.localStorage.getItem('selectItemExtend') == 'true' && $('.extend-ul-btn').length > 0) {
      $('.extend-ul-btn')[0].click()
    };
    // 拖动
    $('#selectShop-move-icon,#selectShop,#selectShop>.item-ul-container,#compare-shop-ul').on('mousedown', function (e) {
      if (e.target != e.currentTarget) {
        return true
      }
      mousedown = true
      offset = { bottom: parseInt(_selectItem.css('bottom').replace('px', '')), right: parseInt(_selectItem.css('right').replace('px', '')) }
      mousedownIndex = { x: e.pageX, y: e.pageY }
    })
    $(document).on('mousemove', function (e) {
      if (!mousedown) {
        return true
      }
      e.preventDefault()
      if (mousedown) {
        _selectItem.css({
          bottom: Math.min(Math.max(offset.bottom - e.pageY + mousedownIndex.y, 0), window.innerHeight - 100),
          right: Math.min(Math.max(0, offset.right - e.pageX + mousedownIndex.x), window.innerWidth - 100)
        })
      }
    })
    $(document).on('mouseup', function (e) {
      if (!mousedown) {
        return true
      }
      offset = { bottom: parseInt(_selectItem.css('bottom').replace('px', '')), right: parseInt(_selectItem.css('right').replace('px', '')) }
      window.localStorage.setItem('selectShopPosition', JSON.stringify(offset))
      mousedown = false
    })
  };
}

function compareShop(obj) {
  const nowAlts = $.cookie('rakutenShopIds')
  max = $('#selectShop .bul').attr('max')
  if (nowAlts) {
    const arrAlts = JSON.parse(nowAlts)
    if (arrAlts.length >= max) {
      jBottomAlert('注意:ショップは最大' + max + '社まで追加できます')
      return
    }
  }
  const title = obj.siblings().first().html()
  const shopUrl = obj.siblings().first().attr('href')
  const href = obj.parent().siblings().eq(11).children().first().attr('href')
  let re = /\/(\d+)/
  let arr = re.exec(href)
  const val = arr[1]
  re = /https?:\/\/www\.rakuten\.co\.jp\/(.+)\//
  arr = re.exec(shopUrl)
  name = arr[1]
  let flag = 1
  $('#selectShop .bul li label').each(function () {
    const nowVal = $(this).attr('value')
    if (nowVal == val) {
      jBottomAlert('注意:このショップも追加済みです')
      flag = 0
    }
  })
  if (flag) {
    const html = '<li class="show"><label class="label" value="' + val + '" name="shop[' + val + ']" id="' + name + '">' + title + '</label><i class="ic-close icon-delete-img"></i></li>'
    $('#selectShop .bul').append(html)
    $('#selectShop').show()
    $('#shopNum span').html($('#selectShop .bul li').length)
    const alts = getImgInfos('value') // 设置cookie
    $.cookie('rakutenShopIds', alts, { path: '/', secure: true })
  }
}
function deleteShop() {
  $(this).parent().remove()
  $('#shopNum span').html($('#selectShop .bul li').length)
  if ($('#selectShop .bul li').length) {
    const alts = getImgInfos('value') // 设置cookie
    $.cookie('rakutenShopIds', alts, { path: '/', secure: true })
  } else {
    $.removeCookie('rakutenShopIds', { path: '/', secure: true }) // 删除cookie
    $('#selectShop').hide()
  }
}

function getImgInfos(e) {
  const vals = []
  $('#selectShop .bul li label').each(function () {
    vals.push($(this).attr(e))
  })
  const data = JSON.stringify(vals)
  return data
}

function shopClear() {
  $('#selectShop .bul li').remove()
  $('#selectShop').hide()
  $.removeCookie('rakutenShopIds', { path: '/', secure: true })// 删除cookie
}

function getCompareMethod() {
  jAlert('1. ショップ一覧にある「比較」をクリックして比較に追加<br>2. 画面右下の「比較」をクリック<br>3. ショップ売上の過去データが出ます<br>', 'ショップ売上の過去データ閲覧方法')
}
