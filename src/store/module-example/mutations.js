export function setErrorExpired(state) {
  state.error = 'expired'
}
export function setError(state) {
  state.error = 'error'
}

export function resetError(state) {
  state.error = ''
}
