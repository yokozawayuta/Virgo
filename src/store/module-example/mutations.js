export function setErrorExpired(state) {
  state.error = 'expired'
}
export function setError(state, message) {
  state.error = 'error'
  state.errorMsg = message
}

export function setErrorNoAuth(state) {
  state.error = 'noAuth'
}

export function resetError(state) {
  state.error = ''
}

export function setAuth(state, auth) {
  state.auth = auth
}

export function setAllAuth(state, auth) {
  state.allAuth = auth
}
