<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title> <q-icon name="fas fa-list"></q-icon>{{$t('$trend_table6')}}</template>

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
import { numFormat, getXox, addPercent, getUpOrDown } from 'src/util/numFormat.js'
import { QIcon } from 'quasar'
import { cloneDeep } from 'lodash'
import { $t } from 'src/boot/i18n'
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
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })

    const geneDate = []
    const tableName1 = [
      {
        label: $t('$trend_table7'),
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
            label: $t('$trend_table2'),
            width: 100,
            prop: 'total_' + props.showType,
            align: 'right'
          },
          {
            label: $t('$trend_table3'),
            width: 100,
            prop: 'total_' + props.showType + '_share',
            align: 'right'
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
            addPercent(numFormat(trendData[props.showType + '_' + 'share'] * 100, 2), false)
          trendObj[trendData.date + '_' + props.showType + '_dod'] =
            addPercent(numFormat(getXox(trendData[props.showType + '_' + 'dod']), 2))
          trendObj[trendData.date + '_' + props.showType + '_dod_sign'] = getUpOrDown(trendData[props.showType + '_' + 'dod'])
          if (!xAxisHasGened) {
            geneDate.push(trendData.date)
          }
        })

        xAxisHasGened = true

        const total = item.total
        trendObj['total' + '_' + props.showType] = numFormat(total[props.showType])
        trendObj['total' + '_' + props.showType + '_share'] = addPercent(numFormat(total[props.showType + '_' + 'share'] * 100, 2), false)
        state.result.push(trendObj)
      })
    }

    function geneHeader() {
      const label = props.showType === 'sales' ? $t('$trend_table4') : $t('$trend_table8')
      geneDate.forEach((date, index) => {
        const header = {
          label: date,
          children: [
            {
              label,
              width: 150,
              prop: date + '_' + props.showType,
              align: 'right'
            },
            {
              label: $t('$trend_table3'),
              width: 100,
              render(h, row) {
                return <div>{row[date + '_' + props.showType + '_share']}</div>
              },
              align: 'right'
            }
          ]
        }

        if (index > 0) {
          header.children.push({
            label: $t('$trend_table9'),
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
            },
            align: 'right'
          })
        }

        tableName2.push(header)
      })

      state.tableName = [...tableName1, ...tableName2, ...tableName3]
      state.tableName = [{ label: $t('$trend_table10'), children: state.tableName }]
    }
    geneData()
    geneHeader()
    function emitDownload(type) {
      emit('download', type)
    }

    return {
      ...toRefs(state),
      emitDownload
    }
  }
}
</script>
