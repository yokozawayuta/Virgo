export function colorExplosive(number) {
  if (number < 2) return ''
  else if (number >= 2 && number < 5) {
    return 'color-blue'
  } else if (number >= 5 && number < 10) {
    return 'color-orange'
  } else {
    return 'color-red'
  }
}
