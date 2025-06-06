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

export function setAllAuth(state, auth) {
  state.allAuth = auth
}

export function setReportLayoutVisible(state, status) {
  state.reportLayoutVisible = status
}

export function setCalculation(state, data) {
  state.calculation[data.market] = data.calculation
  const marketKey = {
    rakuten: 'rCalculation',
    yahoo: 'yCalculation',
    amazon: 'aCalculation',
    amazontree: 'aCalculation',
    amazonNet: 'aCalculation'
  }

  console.log(marketKey[data.market]);
  console.log(data.calculation);

  window.localStorage.setItem(marketKey[data.market], data.calculation)
}
