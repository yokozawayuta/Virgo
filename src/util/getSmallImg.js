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

export { getSmallImg }
