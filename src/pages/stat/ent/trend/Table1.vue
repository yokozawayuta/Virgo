<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ getTableLabelText() }}
      </template>

      <template #content>
        <NTable :tableName="tableName" :tableData="result">
          <template #empty>
            <div style="color: #000">
              {{ $t('$scale_table9') }}
            </div>
          </template>
        </NTable>
      </template>
    </ChartFrame>
  </div>
</template>
<script>
import { reactive, toRefs, nextTick } from 'vue'

import { cloneDeep } from 'lodash'
import { QIcon } from 'quasar'

import { $t } from '@/boot/i18n'
import ChartFrame from '@/components/ChartFrame'
import NTable from '@/components/NTable'
import {
  numFormat,
  getXox,
  addPercent,
  getUpOrDown,
  getShare
} from '@/util/numFormat.js'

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
    },
    segmentType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [],
      segmentTypeMap: {
        category: $t('$trend_tablep4'),
        maker: $t('$trend_tablep5'),
        gender: $t('$trend_tablep6'),
        price_segment: $t('$trend_tablep7'),
        brand: $t('$trend_tablep8')
      }
    })

    const geneDate = []
    const tableName1 = [
      {
        label: '',
        width: 'auto',
        minWidth: 300,
        fixed: true,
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
            align: 'right',
            fitColumn: true
          },
          {
            label: $t('$trend_table3'),
            width: 100,
            prop: 'total_' + props.showType + '_share',
            align: 'right',
            fitColumn: true
          }
        ]
      }
    ]

    function geneData() {
      const dataTmp = cloneDeep(props.data.list || [])
      console.log(dataTmp, 'dataTmp')
      if (props.data.total_data) {
        if (props.segmentType !== 'maker') {
          dataTmp.push(props.data.total_data.condition_sum)
          dataTmp.push(props.data.total_data.category_sum)
          dataTmp.push(props.data.total_data.category_sum_cut)
        } else {
          dataTmp.push(props.data.total_data.top_sum)
          dataTmp.push(props.data.total_data.other_sum)
          dataTmp.push(props.data.total_data.category_sum)
          dataTmp.push(props.data.total_data.category_sum_cut)
        }
      }

      let xAxisHasGened = false
      dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title
        }
        const trend = item.trend
        trend.forEach((trendData, date) => {
          trendObj[trendData.date + '_' + props.showType] =
            props.showType === 'sales'
              ? numFormat(trendData[props.showType] / 1000)
              : numFormat(trendData[props.showType])
          trendObj[trendData.date + '_' + props.showType + '_share'] = getShare(
            trendData[props.showType + '_' + 'share']
          )
          trendObj[trendData.date + '_' + props.showType + '_dod'] = addPercent(
            numFormat(getXox(trendData[props.showType + '_' + 'dod'], '-'), 2),
            false
          )

          trendObj[trendData.date + '_' + props.showType + '_dod_sign'] =
            getUpOrDown(trendData[props.showType + '_' + 'dod'])
          if (!xAxisHasGened) {
            geneDate.push(trendData.date)
          }
        })

        xAxisHasGened = true

        const total = item.total
        trendObj['total' + '_' + props.showType] =
          props.showType === 'sales'
            ? numFormat(total[props.showType] / 1000)
            : numFormat(total[props.showType])
        trendObj['total' + '_' + props.showType + '_share'] = getShare(
          total[props.showType + '_' + 'share']
        )
        state.result.push(trendObj)
        console.log(trendObj, 'trendObj')
      })
    }

    function geneHeader() {
      const label =
        props.showType === 'sales'
          ? $t('$trend_table4')
          : props.showType === 's_item_count'
          ? $t('$sku') + '(' + $t('$sku_unit') + ')'
          : $t('$trend_table5')
      geneDate.forEach((date, index) => {
        let header = ''
        if (props.showType === 's_item_count') {
          header = {
            label: date,
            children: [
              {
                label,
                width: 130,
                align: 'right',
                prop: date + '_' + props.showType,
                fitColumn: true
              }
            ]
          }
        } else {
          header = {
            label: date,
            children: [
              {
                label,
                width: 130,
                align: 'right',
                prop: date + '_' + props.showType,
                fitColumn: true
              },
              {
                label: $t('$trend_table3'),
                minWidth: 140,
                align: 'right',
                fitColumn: true,
                render(h, row) {
                  if (index > 0) {
                    return (
                      <div style="display:flex; justify-content: flex-end">
                        {row[date + '_' + props.showType + '_share']}
                        <span
                          class={row[date + '_' + props.showType + '_dod_sign']}
                          style="margin-left: 10px; white-space: nowrap;"
                        >
                          <QIcon
                            name={
                              'fas fa-arrow-' +
                              row[date + '_' + props.showType + '_dod_sign']
                            }
                          ></QIcon>
                          {row[date + '_' + props.showType + '_dod']}
                        </span>
                      </div>
                    )
                  } else {
                    return (
                      <div style="display:flex; justify-content: flex-end">
                        {row[date + '_' + props.showType + '_share']}
                      </div>
                    )
                  }
                }
              }
            ]
          }
        }

        tableName2.push(header)
      })
      if (props.showType === 's_item_count') {
        state.tableName = [...tableName1, ...tableName2]
      } else {
        state.tableName = [...tableName1, ...tableName2, ...tableName3]
      }
    }

    nextTick(() => {
      geneData()
      geneHeader()
    })
    function emitDownload(type) {
      emit('download', type)
    }
    function getTableLabelText() {
      let p1 = ''
      if (props.showType === 'sales') {
        p1 = $t('$trend_tablep2')
      } else if (props.showType === 's_item_count') {
        p1 = $t('$sku')
      } else {
        p1 = $t('$trend_tablep3')
      }

      return state.segmentTypeMap[props.segmentType] + p1 + $t('$trend_tablep1')
    }
    return {
      ...toRefs(state),
      emitDownload,
      getTableLabelText
    }
  }
}
</script>
