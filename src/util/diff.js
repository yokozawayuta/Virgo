import { diff_match_patch as DiffMatchPatch } from 'diff_match_patch'

const diffText = function (prevText, currentText) {
  const diffMatchPatch = new DiffMatchPatch()
  const diffResults = diffMatchPatch.diff_main(prevText, currentText)
  return diffResults
}
// text1,改名前 text2 改名后 new 标红 pre 标绿 顺序别反了，
export const getHtml = function (text1, text, type) {
  if (text1 && text) {
    const diffResults = diffText(text1, text)
    console.log(diffResults)
    let str = '<span>'
    if (type === 'pre') { // 旧名
      diffResults.forEach(item => {
        if (item[0] === -1) {
          str += `<span class="delete-text">${item[1]}</span>`
        } else if (item[0] === 0) {
          str += `<span>${item[1]}</span>`
        }
      })
    } else { // 新名
      diffResults.forEach(item => {
        if (item[0] === 1) {
          str += `<span class="add-text">${item[1]}</span>`
        } else if (item[0] === 0) {
          str += `<span>${item[1]}</span>`
        }
      })
    }
    str = str + '</span>'
    return str
  }
}
// 过滤对象中的空属性
export function filterParams(obj) {
  const _newPar = {}
  for (const key in obj) {
    // 如果对象属性的值不为空，就保存该属性（这里我做了限制，如果属性的值为0，保存该属性。如果属性的值全部是空格，属于为空。
    /**
     * QUESTION: Isn't this better?
     * if (obj[key] != null && `${obj[key]}`.trim().length) {
     */
    if ((obj[key] === 0 || obj[key] === false || obj[key]) && obj[key].toString().replace(/(^\s*)|(\s*$)/g, '') !== '') {
      _newPar[key] = obj[key]
    }
  }
  return _newPar
}
