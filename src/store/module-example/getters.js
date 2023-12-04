export function getError(state) {
  return state.error
}

export function getErrorMsg(state) {
  return state.errorMsg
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

export function getAllAuthOther(state) {
  return (auth) => {
    return state.allAuth.other[auth]
  }
}
export function getAllAuthInfo(state) {
  return (auth) => {
    return state.allAuth.info[auth]
  }
}

export function getCalculation(state, market) {
  return state.calculation[market]
}
