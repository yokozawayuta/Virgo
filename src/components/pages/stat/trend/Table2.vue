<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ isSimple ? 'カテゴリ別シェア(月別)' : $t('$trend_table6') }}
      </template>

      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          @changeSort="handleSort"
          :defaultSort="defaultSort"
          v-if="finish"
          border
        >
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
import { formatHeaderLabel } from '@/util/date'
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
    isSimple: {},
    isTg: {},
    isEnt: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [],
      dataTmp: cloneDeep(props.data.list),
      finish: true,
      defaultSort: { prop: '', order: '' }
    })

    if (props.isTg) {
      state.dataTmp.push(props.data.total_data.top_sum)
    } else if (!props.isSimple) {
      state.dataTmp.push(props.data.total_data.condition_sum)
    }

    const geneDate = []
    const tableName1 = [
      {
        label: props.isTg ? $t('$trend_table12') : $t('$trend_table7'),
        width: 'auto',
        minWidth: 300,
        prop: 'title',
        fixed: true,
        render(h, row) {
          return <div style="font-weight:700">{row.title}</div>
        }
      }
    ]
    const tableName2 = []
    const tableName3 = props.isSimple
      ? []
      : [
          {
            label: '',
            children: [
              {
                label: $t('$trend_table2'),
                width: 100,
                prop: 'total_' + props.showType,
                align: 'right',
                fitColumn: true,
                sortable: 'custom'
              },
              {
                label: $t('$trend_table3'),
                width: 100,
                prop: 'total_' + props.showType + '_share',
                align: 'right',
                fitColumn: true,
                sortable: 'custom'
              }
            ]
          }
        ]

    function geneData() {
      state.result = []
      let xAxisHasGened = false
      if (state.dataTmp.length === 0) {
        return
      }
      state.dataTmp.forEach((item, index) => {
        const trendObj = {
          title: item.title
        }
        const trend = item.trend || []
        trend.forEach((trendData, date) => {
          trendObj[trendData.date + '_' + props.showType] =
            props.showType === 'sales'
              ? numFormat(trendData[props.showType] / 1000)
              : numFormat(trendData[props.showType])
          trendObj[trendData.date + '_' + props.showType + '_o'] =
            trendData[props.showType] * 1
          trendObj[trendData.date + '_' + props.showType + '_share_o'] =
            trendData[props.showType + '_' + 'share']
          trendObj[trendData.date + '_' + props.showType + '_dod_o'] =
            trendData[props.showType + '_' + 'dod']
          trendObj[trendData.date + '_' + props.showType + '_share'] = getShare(
            trendData[props.showType + '_' + 'share'],
            '-'
          )
          trendObj[trendData.date + '_' + props.showType + '_dod'] = addPercent(
            numFormat(getXox(trendData[props.showType + '_' + 'dod'], '-'), 2),
            false
          )
          trendObj[trendData.date + '_' + props.showType + '_dod_sign'] =
            getUpOrDown(trendData[props.showType + '_' + 'dod'])
          if (!xAxisHasGened) {
            const date = String(trendData.date) // "202519" など
            const dateLabel = formatHeaderLabel(date)
            geneDate.push({ date, dateLabel })
          }
        })

        xAxisHasGened = true

        const total = item.total
        trendObj['total' + '_' + props?.showType] =
          props?.showType === 'sales'
            ? numFormat(
                total?.[props.showType] ? total?.[props.showType] / 1000 : 0
              )
            : numFormat(total?.[props.showType] ? total?.[props.showType] : 0)
        trendObj['total' + '_' + props?.showType + '_share'] = getShare(
          total?.[props?.showType + '_' + 'share']
            ? total?.[props?.showType + '_' + 'share']
            : 0
        )
        trendObj['total' + '_' + props?.showType + '_o'] =
          total?.[props.showType]

        trendObj['total' + '_' + props?.showType + '_share' + '_o'] =
          total?.[props?.showType + '_' + 'share']

        state.result.push(trendObj)
      })
    }

    function geneHeader() {
      const label =
        props.showType === 'sales'
          ? $t('$trend_table4')
          : props.isEnt
          ? $t('$trend_table11')
          : $t('$trend_table8')

      geneDate.forEach(({ date, dateLabel }, index) => {
        let header = {}

        header = {
          label: dateLabel,
          children: [
            {
              label,
              width: 150,
              prop: date + '_' + props.showType,
              align: 'right',
              fitColumn: true,
              sortable: 'custom'
            },
            {
              label: $t('$trend_table3'),
              width: 100,
              prop: date + '_' + props.showType + '_share',
              render(h, row) {
                return <div>{row[date + '_' + props.showType + '_share']}</div>
              },
              align: 'right',
              fitColumn: true,
              sortable: 'custom'
            }
          ]
        }

        if (props.isSimple) {
          header = {
            label: date,
            width: 100,
            prop: date + '_' + props.showType + '_share',
            render(h, row) {
              return <div>{row[date + '_' + props.showType + '_share']}</div>
            },
            align: 'right',
            fitColumn: true,
            sortable: 'custom'
          }
        }

        if (index > 0 && !props.isSimple) {
          header.children.push({
            label: $t('$trend_table9'),
            width: 100,
            prop: date + '_' + props.showType + '_dod',
            render(h, row) {
              return (
                <div class={row[date + '_' + props.showType + '_dod_sign']}>
                  <QIcon
                    name={
                      'fas fa-arrow-' +
                      row[date + '_' + props.showType + '_dod_sign']
                    }
                  ></QIcon>
                  {row[date + '_' + props.showType + '_dod']}
                </div>
              )
            },
            fitColumn: true,
            align: 'right',
            sortable: 'custom'
          })
        }

        tableName2.push(header)
      })

      state.tableName = [...tableName1, ...tableName2, ...tableName3]
      // state.tableName = [
      //   { label: $t('$trend_table10'), children: state.tableName, fixed: true }
      // ]
    }

    nextTick(() => {
      geneData()
      geneHeader()
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function handleSort({ prop, order }) {
      state.defaultSort.prop = prop
      state.defaultSort.order = order
      state.finish = false
      const propo = prop + '_o'
      function compareFunc(a, b) {
        if (a[propo] === null || a[propo] === '-') {
          return order === 'ascending' ? -1 : 1
        }
        if (b[propo] === null || b[propo] === '-') {
          return order === 'ascending' ? 1 : -1
        }
        if (a[propo] > b[propo]) {
          return order === 'ascending' ? 1 : -1
        } else if (b[propo] > a[propo]) {
          return order === 'ascending' ? -1 : 1
        } else {
          return 0
        }
      }
      state.result.sort(compareFunc)
      nextTick(() => {
        state.finish = true
      })
    }
    return {
      ...toRefs(state),
      emitDownload,
      handleSort
    }
  }
}
</script>
