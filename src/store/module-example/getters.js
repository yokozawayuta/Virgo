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
  console.log(state.allAuth.info)
  return (auth) => {
    return state.allAuth.info[auth]
  }
}
