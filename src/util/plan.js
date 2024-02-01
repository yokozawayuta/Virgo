// default: blue, success: green, warning: yellow
const tagMap = {
  dataAccuracy: '',
  newFunction: 'success',
  improvement: 'warning'
}

const getTagType = (string) => {
  switch (string) {
    case 'データ精度':
      return tagMap.dataAccuracy
    case '新機能':
      return tagMap.newFunction
    case '改善':
      return tagMap.improvement
    default:
      return ''
  }
}

const isBlank = (block) => {
  if (block.type === 'paragraph' && block.paragraph.rich_text.length === 0) {
    return true
  }
  return false
}

const handleBlock = (block) => {
  if (block.type === 'paragraph') {
    block.paragraph.rich_text.forEach((text) => {
      // add line break
      text.plain_text = text.plain_text.replace(/\n/, '<br>')
    })
  }
}

const getReadList = () => {
  const readListStr = localStorage.getItem('readList')
  if (readListStr === null || readListStr === 'null') {
    localStorage.setItem('readList', JSON.stringify({}))
    return {}
  } else {
    return JSON.parse(readListStr)
  }
}

const addReadList = (pageID) => {
  const readListStr = localStorage.getItem('readList')
  if (readListStr === null || readListStr === 'null') {
    localStorage.setItem(
      'readList',
      JSON.stringify({
        [`${pageID}`]: true
      })
    )
  } else {
    const readList = JSON.parse(readListStr)
    readList[pageID] = true
    localStorage.setItem('readList', JSON.stringify(readList))
  }
}

export { isBlank, handleBlock, getTagType, getReadList, addReadList }
