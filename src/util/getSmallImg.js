function getAmazonSmallImg(img, isSmall = 1) {
  if (img === '') {
    img = '/v/sample_img_4@1x.png'
    return img
  }
  img = addAmazonImgPrefix(img)
  img = img.replace(
    /http:\/\/item\.shopping\.c\.yimg\.jp\/i\/w+\//,
    'http://item.shopping.c.yimg.jp/i/e/'
  )
  if (isSmall) {
    if (img.search(/.jpg/) > -1) {
      img = img.replace(/.jpg/, '._AC_US60_da.jpg')
    }
    if (img.search(/.png/) > -1) {
      img = img.replace(/.png/, '._AC_US60_da.png')
    }
    if (img.search(/.gif/) > -1) {
      img = img.replace(/.gif/, '._AC_US60_da.gif')
    }
  }
  return img
}

function addAmazonImgPrefix(image) {
  if (!(image.indexOf('http') > -1)) {
    image = `https://images-na.ssl-images-amazon.com/images/I/${image}.jpg`
  }
  return image
}

function getYahooSmallImg(img, isSmall = 1) {
  if (img === '') {
    img = '/v/sample_img_4@1x.png'
    return img
  }
  img = img.replace(
    /http:\/\/item\.shopping\.c\.yimg\.jp\/i\/w+\//,
    'http://item.shopping.c.yimg.jp/i/e/'
  )
  if (isSmall) {
    if (img.search(/\/i\/[a-zA-Z]\//) > -1) {
      img = img.replace(/\/i\/[a-zA-Z]\//, '/i/c/')
    }
  }
  return img
}

function getRakutenSmallImg(img) {
  if (!img) {
    img = '/v/sample_img_4@1x.png'
  }
  return img
}

function getSmallImg(market, img) {
  market = market.toLowerCase()
  if (market === 'rakuten') {
    return getRakutenSmallImg(img)
  }
  if (market === 'yahoo') {
    return getYahooSmallImg(img)
  }
  if (market === 'amazon') {
    return getAmazonSmallImg(img)
  }
  return img
}

/**
 * @param string itemImage
 * @return string
 */
function getRakutenSmallImg2(itemImage, size) {
  if (itemImage.includes('?')) {
    if (itemImage.includes('fitin')) {
      itemImage = itemImage.replace(
        /fitin=d+?:d+/g,
        'fitin=' + size + ':' + size
      )
    } else {
      itemImage += '&fitin=' + size + ':' + size
    }
    itemImage = itemImage + '&_ex=' + size + 'x' + size
  } else {
    itemImage =
      itemImage + '?_ex=' + size + 'x' + size + '&fitin=' + size + ':' + size
  }
  itemImage = itemImage.replace(/\/\/shop\./g, '//tshop.')
  return itemImage
}

/**
 * size 为 /i/c/ 中的 c
 * @param string itemImage
 * @return string
 */
function getYahooSmallImg2(itemImage, size) {
  if (itemImage.search(/\/i\/[a-zA-Z]\//g) !== -1) {
    itemImage = itemImage.replace(/\/i\/[a-zA-Z]\//g, '/i/' + size + '/')
  } else {
    itemImage = itemImage.replace(/size=w/, 'size=' + size)
  }
  return itemImage
}

/**
 * size 为 US60 中的 60
 * @param string itemImage
 * @return string
 */
function getAmazonSmallImg2(itemImage, size) {
  itemImage = itemImage.replace(/_AC_USd+_da./g, '')
  itemImage = itemImage.replace(/.jpg/g, '._AC_UL' + size + '_da.jpg')
  itemImage = itemImage.replace(/.png/g, '._AC_UL' + size + '_da.png')
  itemImage = itemImage.replace(/.gif/g, '._AC_UL' + size + '_da.gif')

  return itemImage
}

export {
  getSmallImg,
  getRakutenSmallImg2,
  getYahooSmallImg2,
  getAmazonSmallImg2
}
