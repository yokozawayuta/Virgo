import { diff_match_patch as DiffMatchPatch } from 'diff_match_patch'

// const createDiffMatchPatch = () => {
//   const diffMatchPatch = new DiffMatchPatch()
//   const DIFF_IDENTIFIER = {
//     INSERTION: 1, // 新增的
//     DELETION: -1, // 删除的
//     EQUALITY: 0 // 公共的
//   }
//   return {
//     DIFF_IDENTIFIER,
//     /**
//          * diff字符串的变更
//          * @param {String} prevText 上一次的内容
//          * @param {String} currentText 这次要diff的内容
//          * @return {{Array.<Array.<number|string>>}} diff后的结果 为一个二维数组
//          */
//     diffText(prevText, currentText) {
//       const diffResults = diffMatchPatch.diff_main(prevText, currentText)
//       return diffResults
//     }
//   }
// }
const diffText = function (prevText, currentText) {
  const diffMatchPatch = new DiffMatchPatch()
  const diffResults = diffMatchPatch.diff_main(prevText, currentText)
  return diffResults
}
export const getHtml = function (text1, text, type) {
  if (text1 && text) {
    const diffResults = diffText(text1, text)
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
