export function getError(state) {
  return state.error
}

export function getErrorMsg(state) {
  return state.errorMsg
}

// ent pro 兼容版本修改是出现的错误，新api不会有这俩个key
export function getAllAuth(state) {
  return (auth) => {
    return (
      state.allAuth.auth?.includes(auth) ||
      state.allAuth.ent?.includes(auth) ||
      state.allAuth.pro?.includes(auth)
    )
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
