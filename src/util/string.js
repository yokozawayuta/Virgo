/**
 * string To camel case
 * @param {string} str
 * @returns string
 */
export const toCamelize = function (str) {
  return str.replace(/\b\w/g, function (char) {
    return char.toUpperCase()
  })
}

/**
* stringかstringの配列をstringに統一する
* @param {string | string[]} value
* @returns string
*/
export const arrayToString = (value) => {
  return Array.isArray(value) ? value.join() : value
}
