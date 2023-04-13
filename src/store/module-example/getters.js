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

export function getAllAuthEnt(state) {
  return (auth) => {
    return state.allAuth.ent.includes(auth)
  }
}

export function getAllAuthPro(state) {
  return (auth) => {
    return state.allAuth.pro.includes(auth)
  }
}
