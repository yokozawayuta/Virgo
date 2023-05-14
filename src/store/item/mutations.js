export const increment = state => {
  state.count++
}
// export const refreshStart = state => {
//   state.refresh = true
// }
// export const refreshEnd = state => {
//   state.refresh = false
// }
export const setNoticeItemLimit = (state, payload) => {
  state.limit = payload
}
export const setNoticeItemCount = (state, payload) => {
  state.count = payload
}
