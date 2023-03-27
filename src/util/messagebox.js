import { ElMessageBox } from 'element-plus'
function warnMessageBox(message1, title) {
  ElMessageBox.confirm(message1, title, {
    confirmButtonText: 'ok',
    width: 440,
    customClass: 'warning-dialog',
    showCancelButton: false
  }).then(() => {})
}

// function echartsBARtOTAL() {
//   return option = {
//     tooltip: {
//       trigger: 'axis',
//       axisPointer: {
//         // Use axis to trigger tooltip
//         type: 'shadow' // 'shadow' as default; can also be 'line' or 'shadow'
//       }
//     },
//     legend: {},
//     grid: {
//       left: '3%',
//       right: '4%',
//       bottom: '3%',
//       containLabel: true
//     },
//     xAxis: {
//       type: 'category',
//       data: ['Mon', 'Tue', 'Wed', 'Thu'],
//       axisLabel: {
//         interval: 500,
//         rotate: 40
//       }
//     },
//     yAxis: {
//       type: 'value'
//     },
//     series: [
//       {
//         name: 'Direct',
//         type: 'bar',
//         stack: 'total',
//         barWidth: '100%', // 柱图宽度
//         barGap: '1%', // 柱图间距
//         label: {
//           show: true
//         },
//         emphasis: {
//           focus: 'none'
//         },
//         axisTick: { length: 5 },
//         data: [50, 20, 10, 15]
//       },
//       {
//         name: 'Mail Ad',
//         type: 'bar',
//         stack: 'total',
//         label: {
//           show: true
//         },
//         emphasis: {
//           focus: 'none'
//         },
//         data: [20, 10, 30, 40]
//       },
//       {
//         name: 'Affiliate Ad',
//         type: 'bar',
//         stack: 'total',
//         label: {
//           show: true
//         },
//         emphasis: {
//           focus: 'none'
//         },
//         data: [20, 20, 10, 15]
//       },
//       {
//         name: 'Video Ad',
//         type: 'bar',
//         stack: 'total',
//         label: {
//           show: true
//         },
//         emphasis: {
//           focus: 'none'
//         },
//         data: [10, 50, 50, 30]
//       }
//     ]
//   }
// }
export { warnMessageBox }
