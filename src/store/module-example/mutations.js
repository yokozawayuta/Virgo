export function setErrorExpired(state) {
  state.error = 'expired'
}
export function setError(state) {
  state.error = 'error'
}

export function setErrorNoAuth(state) {
  state.error = 'noAuth'
}

export function resetError(state) {
  state.error = ''
}
