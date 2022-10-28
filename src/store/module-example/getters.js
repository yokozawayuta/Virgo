export function getError(state) {
  return state.error
}

export function getErrorMsg(state) {
  return state.errorMsg
}

export function getAuth(state) {
  return (auth) => {
    return state.auth[auth]
  }
}
