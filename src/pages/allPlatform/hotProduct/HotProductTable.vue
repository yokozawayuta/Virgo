<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        {{ $t('$stat_hot_item') }}
      </template>

      <template #content>
        <NTable :tableName="tableName" :tableData="result" border>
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
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
export default {
  name: 'HotProductTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {
      default: []
    },
    searchType: {},
    showType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [],
      data_start: '',
      data_end: ''
    })

    const date = computed(() => {
      if (props.data.length <= 0) {
        return ''
      }
      if (props.searchType === 'jan') {
        return (
          dayjs(props.data[0].total.data.start_date).format('YYYYMM') +
          '~' +
          dayjs(props.data[0].total.data.end_date).format('YYYYMM')
        )
      } else if (props.searchType === 'market') {
        let marketKey = ''
        if (props.data[0].rakuten) {
          marketKey = 'rakuten'
        } else if (props.data[0].yahoo) {
          marketKey = 'yahoo'
        } else if (props.data[0].amazon) {
          marketKey = 'amazon'
        }
        if (marketKey) {
          return (
            dayjs(props.data[0][marketKey].data.start_date).format('YYYYMM') +
            '~' +
            dayjs(props.data[0][marketKey].data.end_date).format('YYYYMM')
          )
        } else {
          return ''
        }
      }
      return ''
    })

    const compareDate = computed(() => {
      if (props.data.length <= 0) {
        return ''
      }
      if (props.searchType === 'jan') {
        return (
          dayjs(props.data[0].total.compare_data.start_date).format('YYYYMM') +
          '~' +
          dayjs(props.data[0].total.compare_data.end_date).format('YYYYMM')
        )
      } else if (props.searchType === 'market') {
        let marketKey = ''
        if (props.data[0].rakuten) {
          marketKey = 'rakuten'
        } else if (props.data[0].yahoo) {
          marketKey = 'yahoo'
        } else if (props.data[0].amazon) {
          marketKey = 'amazon'
        }
        if (marketKey) {
          return (
            dayjs(props.data[0][marketKey].compare_data.start_date).format(
              'YYYYMM'
            ) +
            '~' +
            dayjs(props.data[0][marketKey].compare_data.end_date).format(
              'YYYYMM'
            )
          )
        } else {
          return ''
        }
      }
      return ''
    })

    let geneData = null

    if (props.searchType === 'market') {
      geneData = function () {
        const marketArr = ['rakuten', 'yahoo', 'amazon']
        props.data.forEach((item) => {
          const row = {}
          row.rank = item.rank
          row.title = item.title
          row.maker_title = item.maker_title
          row.jan = item.jan
          marketArr.forEach((market) => {
            if (item[market]) {
              row[market + '_' + props.showType] =
                item[market].data[props.showType]
              row[market + '_avg_price'] = item[market].data.avg_price

              row[market + '_compare_' + props.showType] =
                item[market].compare_data[props.showType]
              row[market + '_compare_avg_price'] =
                item[market].compare_data.avg_price
            }
          })
          state.result.push(row)
        })
      }
      nextTick(() => {
        state.tableName = [
          {
            label: $t('$trend_index4'),
            prop: 'rank',
            width: 100
          },
          {
            label: $t('$stat_item_title'),
            prop: 'title',
            width: 'auto',
            minWidth: 400
          },
          {
            label: $t('$stat_maker'),
            prop: 'maker_title',
            width: 200
          },
          {
            label: $t('$stat_JAN'),
            prop: 'jan',
            width: 200
          }
        ]
        if (props.data.length > 0) {
          const marketArr = ['rakuten', 'yahoo', 'amazon']

          marketArr.forEach((market) => {
            if (props.data[0][market]) {
              state.tableName.push({
                label: market.replace(market[0], market[0].toUpperCase()),
                width: 400,
                children: [
                  {
                    label: date.value,

                    children: [
                      {
                        label:
                          props.showType === 'sales'
                            ? $t('$stat_jan_sales_table1')
                            : $t('$stat_jan_salesNum_table1'),
                        width: 160,
                        fitColumn: true,
                        render(h, row) {
                          return (
                            <div>
                              <div style="border-bottom: 1px solid #eee">
                                {props.showType === 'sales'
                                  ? row[market + '_' + props.showType]
                                    ? numFormat(
                                        row[market + '_' + props.showType] /
                                          1000
                                      )
                                    : '0'
                                  : numFormat(
                                      row[market + '_' + props.showType]
                                    )}
                              </div>
                              <div>{numFormat(row[market + '_avg_price'])}</div>
                            </div>
                          )
                        }
                      }
                    ]
                  },
                  {
                    label: compareDate.value,

                    children: [
                      {
                        label:
                          props.showType === 'sales'
                            ? $t('$stat_jan_sales_table1')
                            : $t('$stat_jan_salesNum_table1'),
                        width: 160,
                        fitColumn: true,
                        render(h, row) {
                          return (
                            <div>
                              <div style="border-bottom: 1px solid #eee">
                                {props.showType === 'sales'
                                  ? row[market + '_compare_' + props.showType]
                                    ? numFormat(
                                        row[
                                          market + '_compare_' + props.showType
                                        ] / 1000
                                      )
                                    : '0'
                                  : numFormat(
                                      row[market + '_compare_' + props.showType]
                                    )}
                              </div>
                              <div>
                                {numFormat(row[market + '_compare_avg_price'])}
                              </div>
                            </div>
                          )
                        }
                      }
                    ]
                  }
                ]
              })
            }
          })
        }

        geneData()
      })
    }

    if (props.searchType === 'jan') {
      geneData = function () {
        props.data.forEach((item) => {
          const row = {}
          row.rank = item.rank
          row.title = item.title
          row.maker_title = item.maker_title
          row.jan = item.jan

          row[props.showType] = item.total.data[props.showType]
          row.avg_price = item.total.data.avg_price

          row['compare_' + props.showType] =
            item.total.compare_data[props.showType]
          row.compare_avg_price = item.total.compare_data.avg_price

          state.result.push(row)
        })
      }
      nextTick(() => {
        state.tableName = [
          {
            label: $t('$trend_index4'),
            prop: 'rank',
            width: 100
          },
          {
            label: $t('$stat_item_title'),
            prop: 'title',
            width: 'auto',
            minWidth: 400
          },
          {
            label: $t('$stat_maker'),
            prop: 'maker_title',
            width: 200
          },
          {
            label: $t('$stat_JAN'),
            prop: 'jan',
            width: 200
          }
        ]
        if (props.data.length > 0) {
          state.tableName.push(
            {
              label: date.value,
              children: [
                {
                  label:
                    props.showType === 'sales'
                      ? $t('$hotShop_table23')
                      : $t('$hotShop_table24'),
                  width: 160,
                  fitColumn: true,
                  render(h, row) {
                    return (
                      <div>
                        <div>
                          {props.showType === 'sales'
                            ? row[props.showType]
                              ? numFormat(row[props.showType] / 1000)
                              : '0'
                            : numFormat(row[props.showType])}
                        </div>
                      </div>
                    )
                  }
                },

                {
                  label: $t('$stat_avg_price'),
                  width: 160,
                  fitColumn: true,
                  render(h, row) {
                    return (
                      <div>
                        <div>{numFormat(row.avg_price)}</div>
                      </div>
                    )
                  }
                }
              ]
            },
            {
              label: compareDate.value,
              children: [
                {
                  label:
                    props.showType === 'sales'
                      ? $t('$hotShop_table23')
                      : $t('$hotShop_table24'),
                  width: 160,
                  fitColumn: true,
                  render(h, row) {
                    return (
                      <div>
                        <div>
                          {props.showType === 'sales'
                            ? row['compare_' + props.showType]
                              ? numFormat(
                                  row['compare_' + props.showType] / 1000
                                )
                              : '0'
                            : numFormat(row['compare_' + props.showType])}
                        </div>
                      </div>
                    )
                  }
                },

                {
                  label: $t('$stat_avg_price'),
                  width: 160,
                  fitColumn: true,
                  render(h, row) {
                    return (
                      <div>
                        <div>{numFormat(row.compare_avg_price)}</div>
                      </div>
                    )
                  }
                }
              ]
            }
          )
        }

        geneData()
      })
    }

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
<style scoped lang="scss">
.btn {
  margin-right: 8px;
}
:deep(.cell) {
  width: 100% !important;
}
</style>
