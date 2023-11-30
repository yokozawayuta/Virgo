<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ $t('$trend_table6') }}
      </template>

      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          border
          :arraySpanMethod="spanMethod"
          :header-cell-style="{ background: '#f5f7fa' }"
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
import { reactive, toRefs, nextTick, computed } from 'vue'

import dayjs from 'dayjs'

import { $t } from 'src/boot/i18n'
import { numFormat, getShare } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
export default {
  name: 'ScaleTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    segmentType: {},
    showType: {},
    searchType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })
    const date = computed(() => {
      if (props.data.data?.date?.date_start) {
        return (
          dayjs(props.data.data?.date?.date_start).format('YYYYMM') +
          '~' +
          dayjs(props.data.data?.date?.date_end).format('YYYYMM')
        )
      } else {
        return ''
      }
    })

    const compareDate = computed(() => {
      if (props.data.compare_data?.date?.date_start) {
        return (
          dayjs(props.data.compare_data?.date?.date_start).format('YYYYMM') +
          '~' +
          dayjs(props.data.compare_data?.date?.date_end).format('YYYYMM')
        )
      } else {
        return ''
      }
    })
    let geneData = null
    let spanMethod = null
    if (props.segmentType === 'market') {
      geneData = function () {
        const marketArr = ['rakuten', 'yahoo', 'amazon']

        marketArr.forEach((market) => {
          const item = {
            market: market.replace(market[0], market[0].toUpperCase())
          }
          if (props.data.data.total_data[market]) {
            if (props.showType === 'sales') {
              if (props.data.data.total_data[market][props.showType]) {
                item.total_data = numFormat(
                  props.data.data.total_data[market][props.showType] / 1000
                )
              } else {
                item.total_data = '-'
              }
            } else {
              item.total_data = numFormat(
                props.data.data.total_data[market][props.showType]
              )
            }

            item.total_data_share = getShare(
              props.data.data.total_data[market].share
            )
          }

          if (props.data.compare_data.total_data[market]) {
            if (props.showType === 'sales') {
              if (props.data.compare_data.total_data[market][props.showType]) {
                item.compare_total_data = numFormat(
                  props.data.compare_data.total_data[market][props.showType] /
                    1000
                )
              } else {
                item.compare_total_data = '-'
              }
            } else {
              item.compare_total_data = numFormat(
                props.data.compare_data.total_data[market][props.showType]
              )
            }
            item.compare_total_data_share = getShare(
              props.data.compare_data.total_data[market].share
            )
          }

          if (props.data.data.total_data[market]) {
            state.result.push(item)
          }
        })
      }
      nextTick(() => {
        state.tableName = [
          {
            label: $t('$segmentType_market'),
            prop: 'market',
            minWidth: '40%'
          },

          {
            label:
              props.showType === 'sales'
                ? $t('$hotShop_table23')
                : $t('$hotShop_table24'),
            width: 400,
            children: [
              {
                label: $t('$dateRange') + ': ' + date.value,
                width: 200,
                prop: 'total_data',
                align: 'right',
                fitColumn: true
              },
              {
                label: $t('$compareDateRange') + ': ' + compareDate.value,
                width: 200,
                prop: 'compare_total_data',
                align: 'right',
                fitColumn: true
              }
            ]
          },
          {
            label: $t('$share'),
            width: 400,
            children: [
              {
                label: $t('$dateRange') + ': ' + date.value,
                width: 200,
                prop: 'total_data_share',
                align: 'right',
                fitColumn: true
              },
              {
                label: $t('$compareDateRange') + ': ' + compareDate.value,
                width: 200,
                prop: 'compare_total_data_share',
                align: 'right',
                fitColumn: true
              }
            ]
          }
        ]
        geneData()
      })
    }

    if (props.segmentType === 'maker' && props.searchType === 'maker') {
      geneData = function () {
        const marketArr = ['rakuten', 'yahoo', 'amazon']

        marketArr.forEach((market) => {
          if (props.data.data.list[market]) {
            props.data.data.list[market].forEach((detail, index) => {
              if (!state.result[index]) {
                state.result[index] = {}
              }

              state.result[index].maker = detail.title
              state.result[index][market + '_total'] = detail[props.showType]
              state.result[index][market + '_compare_total'] =
                props.data.compare_data.list[market][index][props.showType]
            })
          }
        })
      }
      nextTick(() => {
        state.tableName = [
          {
            label: $t('$condition10'),
            prop: 'maker',
            minWidth: '40%'
          },

          {
            label:
              props.showType === 'sales'
                ? $t('$hotShop_table23')
                : $t('$hotShop_table24'),
            width: 400,
            children: [
              {
                label: $t('$dateRange') + ': ' + date.value,
                width: 200,
                children: [
                  {
                    label: $t('$stat_total'),
                    width: 100,
                    fitColumn: true,
                    render(h, row) {
                      let data = 0
                      if (row.rakuten_total) {
                        data += row.rakuten_total * 1
                      }
                      if (row.yahoo_total) {
                        data += row.yahoo_total * 1
                      }
                      if (row.amazon_total) {
                        data += row.amazon_total * 1
                      }
                      if (props.showType === 'sales') {
                        return numFormat(data / 1000)
                      } else {
                        return numFormat(data)
                      }
                    }
                  }
                ]
              },
              {
                label: $t('$compareDateRange') + ': ' + compareDate.value,
                width: 200,
                children: [
                  {
                    label: $t('$stat_total'),
                    width: 100,
                    fitColumn: true,
                    render(h, row) {
                      let data = 0
                      if (row.rakuten_compare_total) {
                        data += row.rakuten_compare_total
                      }
                      if (row.yahoo_compare_total) {
                        data += row.yahoo_compare_total
                      }
                      if (row.amazon_compare_total) {
                        data += row.amazon_compare_total
                      }
                      if (props.showType === 'sales') {
                        return numFormat(data / 1000)
                      } else {
                        return numFormat(data)
                      }
                    }
                  }
                ]
              }
            ]
          }
        ]

        const marketArr = ['amazon', 'yahoo', 'rakuten']

        marketArr.forEach((market) => {
          if (props.data.data.total_data[market]) {
            state.tableName[1].children[0].children.unshift({
              label: market.replace(market[0], market[0].toUpperCase()),
              width: 100,
              fitColumn: true,
              render(h, row) {
                if (props.showType === 'sales') {
                  if (row[market + '_total']) {
                    return numFormat(row[market + '_total'] / 1000)
                  } else {
                    return '-'
                  }
                } else {
                  return numFormat(row[market + '_total'])
                }
              }
            })
            state.tableName[1].children[1].children.unshift({
              label: market.replace(market[0], market[0].toUpperCase()),
              width: 100,
              fitColumn: true,
              render(h, row) {
                if (props.showType === 'sales') {
                  if (row[market + '_compare_total']) {
                    return numFormat(row[market + '_compare_total'] / 1000)
                  } else {
                    return '-'
                  }
                } else {
                  return numFormat(row[market + '_compare_total'])
                }
              }
            })
          }
        })
        geneData()
      })
    }

    if (
      props.segmentType === 'category' ||
      (props.segmentType === 'maker' && props.searchType === 'market')
    ) {
      geneData = function () {
        const marketArr = ['rakuten', 'yahoo', 'amazon']

        marketArr.forEach((market) => {
          if (props.data.data.list[market]) {
            const length = props.data.data.list[market].length
            props.data.data.list[market].forEach((detail, index) => {
              const item = {
                market: market.replace(market[0], market[0].toUpperCase())
              }
              if (index === 0) {
                item.rowSpan = length
              }

              item.category = detail.title

              if (props.showType === 'sales') {
                if (detail[props.showType]) {
                  item.data = numFormat(detail[props.showType] / 1000)
                } else {
                  item.data = '-'
                }
              } else {
                item.data = numFormat(detail[props.showType])
              }

              if (props.showType === 'sales') {
                if (
                  props.data.compare_data.list[market]?.[index]?.[
                    props.showType
                  ]
                ) {
                  item.compare_data = numFormat(
                    props.data.compare_data.list[market][index][
                      props.showType
                    ] / 1000
                  )
                } else {
                  item.compare_data = '-'
                }
              } else {
                item.compare_data = numFormat(
                  props.data.compare_data.list[market][index][props.showType]
                )
              }

              state.result.push(item)
            })
          }
        })
      }

      spanMethod = ({ row, column, rowIndex, columnIndex }) => {
        if (columnIndex === 0) {
          if (row.rowSpan) {
            return [row.rowSpan, 1]
          } else {
            return [0, 0]
          }
        }
      }
      nextTick(() => {
        state.tableName = [
          {
            label: $t('$segmentType_market'),
            prop: 'market',
            minWidth: '40%'
          },

          {
            label: $t('$category'),
            prop: 'category',
            minWidth: '40%'
          },

          {
            label:
              props.showType === 'sales'
                ? $t('$hotShop_table23')
                : $t('$hotShop_table24'),
            width: 400,
            children: [
              {
                label: $t('$dateRange') + ': ' + date.value,
                width: 200,
                prop: 'data',
                align: 'right',
                fitColumn: true
              },
              {
                label: $t('$compareDateRange') + ': ' + compareDate.value,
                width: 200,
                prop: 'compare_data',
                align: 'right',
                fitColumn: true
              }
            ]
          }
        ]
        geneData()
      })
    }

    function emitDownload(type) {
      emit('download', type)
    }

    return {
      ...toRefs(state),
      emitDownload,
      spanMethod
    }
  }
}
</script>
<style scoped lang="scss">
.btn {
  margin-right: 8px;
}
</style>
