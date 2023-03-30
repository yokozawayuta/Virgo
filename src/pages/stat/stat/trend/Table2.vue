<template>
  <div>
    <ChartFrame>
      <template #title> <q-icon name="fas fa-list"></q-icon> リスト </template>

      <template #content>
        <NTable :tableName="tableName" :tableData="result"></NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs } from 'vue'
import { numFormat } from 'src/util/numFormat.js'
import { QIcon } from 'quasar'
import { cloneDeep } from 'lodash'
export default {
  name: 'Table1',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    showType: {
      default: 'sales'
    }
  },
  setup(props) {
    const state = reactive({
      result: [],
      tableName: []
    })

    const geneDate = []
    const tableName1 = [
      {
        label: 'ジャンル名',
        width: 'auto',
        prop: 'title',
        render(h, row) {
          return <div style="font-weight:700">{row.title}</div>
        }
      }
    ]
    const tableName2 = []
    const tableName3 = [
      {
        label: '',
        width: 200,
        children: [
          {
            label: '総計',
            width: 100,
            prop: 'total_' + props.showType
          },
          {
            label: 'シェア',
            width: 100,
            prop: 'total_' + props.showType + '_share'
          }
        ]
      }
    ]

    function geneData() {
      const dataTmp = cloneDeep(props.data.list)
      dataTmp.push(props.data.total_data.condition_sum)
      dataTmp.push(props.data.total_data.category_sum)
      dataTmp.push(props.data.total_data.category_sum_cut)
      let xAxisHasGened = false
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title
        }
        const trend = item.trend
        trend.forEach((trendData, date) => {
          trendObj[trendData.date + '_' + props.showType] = numFormat(
            trendData[props.showType]
          )
          trendObj[trendData.date + '_' + props.showType + '_share'] =
            numFormat(trendData[props.showType + '_' + 'share'] * 100) + '%'
          trendObj[trendData.date + '_' + props.showType + '_dod'] =
            numFormat(trendData[props.showType + '_' + 'dod'] * 100) + '%'

          trendObj[trendData.date + '_' + props.showType + '_dod_sign'] =
            typeof trendData[props.showType + '_' + 'dod'] === 'number'
              ? trendData[props.showType + '_' + 'dod'] > 1
                ? 'up'
                : 'down'
              : 'none'
          if (!xAxisHasGened) {
            geneDate.push(trendData.date)
          }
        })

        xAxisHasGened = true

        const total = item.total
        trendObj['total' + '_' + props.showType] = numFormat(total[props.showType])
        trendObj['total' + '_' + props.showType + '_share'] =
          numFormat(total[props.showType + '_' + 'share'] * 100) + '%'
        state.result.push(trendObj)
      })
    }

    function geneHeader() {
      geneDate.forEach((date, index) => {
        const header = {
          label: date,
          children: [
            {
              label: '売上指数 (千円)',
              width: 150,
              prop: date + '_' + props.showType
            },
            {
              label: 'シェア',
              width: 100,
              render(h, row) {
                return <div>{row[date + '_' + props.showType + '_share']}</div>
              }
            }
          ]
        }

        if (index > 0) {
          header.children.push({
            label: '先月比',
            width: 100,
            render(h, row) {
              return (
                <div class={row[date + '_' + props.showType + '_dod_sign']}>
                  <QIcon
                    name={
                      'fas fa-arrow-' + row[date + '_' + props.showType + '_dod_sign']
                    }
                  ></QIcon>
                  {row[date + '_' + props.showType + '_dod']}
                </div>
              )
            }
          })
        }

        tableName2.push(header)
      })

      state.tableName = [...tableName1, ...tableName2, ...tableName3]
      state.tableName = [{ label: '全ジャンル情勢', children: state.tableName }]
    }
    geneData()
    geneHeader()
    return {
      ...toRefs(state)
    }
  }
}
</script>
