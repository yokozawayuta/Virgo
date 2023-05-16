import { diff_match_patch as DiffMatchPatch } from 'diff_match_patch'

const createDiffMatchPatch = () => {
  const diffMatchPatch = new DiffMatchPatch()
  const DIFF_IDENTIFIER = {
    INSERTION: 1, // 新增的
    DELETION: -1, // 删除的
    EQUALITY: 0 // 公共的
  }
  return {
    DIFF_IDENTIFIER,
    /**
         * diff字符串的变更
         * @param {String} prevText 上一次的内容
         * @param {String} currentText 这次要diff的内容
         * @return {{Array.<Array.<number|string>>}} diff后的结果 为一个二维数组
         */
    diffText(prevText, currentText) {
      const diffResults = diffMatchPatch.diff_main(prevText, currentText)
      return diffResults
    }
  }
}
// 初始化后导出
export default createDiffMatchPatch()
