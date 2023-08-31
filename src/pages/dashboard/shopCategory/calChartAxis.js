// 把值拆解为一位数和10的多少次方的乘积
// 比如 120 = 1.2 * Math.pow(10, 2)
const parseDigitAndPow = (num) => {
  let pow = 0
  while (num < 1) {
    num = num * 10
    pow = pow - 1
  }
  while (num >= 10) {
    num = num / 10
    pow = pow + 1
  }
  return { digit: num, pow }
}

// 根据一位数拿到对应的 interval
// 第一个大于等于它的就是最合适的 interval
const parseInterval = (digit) => {
  const intervals = [1, 2, 3, 5, 10]
  for (const interval of intervals) {
    if (interval >= digit) {
      return interval
    }
  }
  throw Error(`digit: ${digit}，没有找到合法 interval `)
}

// 把浮点数运算引起的不准确问题格式化一下（对于太小的数这个方法就不准确了）
const formatFloat = (num) => {
  return Number(num.toFixed(8))
}

// 找到大于等于 num 的最佳 interval
const findInterval = (num) => {
  if (num <= 0) {
    throw Error(`num: ${num}，只能为大于 0 的值计算 interval`)
  }

  const { digit, pow } = parseDigitAndPow(num)
  const interval = parseInterval(digit)
  const realInterval = interval * Math.pow(10, pow)
  return formatFloat(realInterval)
}

// 双 y 轴时为了分隔线对齐，计算 interval 和 max
// num1 和 num2 分别是两组数据的最大值
const calChartAxis = (num1, num2) => {
  // 都为 0 时 返回 echarts 本身的默认值
  if (!num1 && !num2) {
    return [
      { interval: 0.2, max: 1 },
      { interval: 0.2, max: 1 }
    ]
  }

  // 如果有一个为 0 ，那么就直接按5份计算
  if (!num1) {
    return [
      {
        interval: 0.2,
        max: 1
      },
      {
        interval: findInterval(num2 / 5),
        max: formatFloat(findInterval(num2 / 5) * 5)
      }
    ]
  }
  if (!num2) {
    return [
      {
        interval: findInterval(num1 / 5),
        max: formatFloat(findInterval(num1 / 5) * 5)
      },
      {
        interval: 0.2,
        max: 1
      }
    ]
  }

  // 从 份数为 4 5 6 中取最好的情况
  const splitNumbers = [4, 5, 6]

  // 根据切分的份数计算出对应的 interval
  const intervals = splitNumbers.map((n) => {
    const num1Avg = num1 / n
    const num2Avg = num2 / n
    const interval1 = findInterval(num1Avg)
    const interval2 = findInterval(num2Avg)
    const percent = (num1Avg / interval1 + num2Avg / interval2) / 2
    return { interval1, interval2, percent }
  })

  // 看哪种情况实际的平均值最接近 interval
  const percents = intervals.map((x) => x.percent)
  const maxPercent = Math.max(...percents)
  const index = percents.findIndex((x) => x === maxPercent)

  const bestSplitNumber = splitNumbers[index]
  const bestInterval1 = intervals[index].interval1
  const bestInterval2 = intervals[index].interval2

  return [
    {
      interval: bestInterval1,
      max: formatFloat(bestInterval1 * bestSplitNumber)
    },
    {
      interval: bestInterval2,
      max: formatFloat(bestInterval2 * bestSplitNumber)
    }
  ]
}

export { calChartAxis }
