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
  name: 'ScaleTable',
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
          row.jan = item.maker_title
          marketArr.forEach((market) => {
            row[market + '_' + props.showType] =
              item[market].data[props.showType]
            row[market + '_avg_price'] = item[market].data.avg_price

            row[market + '_compare_' + props.showType] =
              item[market].compare_data[props.showType]
            row[market + '_compare_avg_price'] =
              item[market].compare_data.avg_price
          })
          state.result.push(row)
        })
      }
      nextTick(() => {
        state.tableName = [
          {
            label: 'プラットフォーム',
            prop: 'rank',
            width: 100
          },
          {
            label: '制品名',
            prop: 'title',
            width: 100
          },
          {
            label: 'メーカー名',
            prop: 'maker_title',
            width: 100
          },
          {
            label: 'JAN',
            prop: 'jan',
            width: 100
          }
        ]
        if (props.data.length > 0) {
          const marketArr = ['rakuten', 'yahoo', 'amazon']

          marketArr.forEach((market) => {
            if (props.data[0][market]) {
              state.tableName.push({
                label: market,
                width: 400,
                children: [
                  {
                    label:
                      props.data[0][market].data.start_date +
                      '~' +
                      props.data[0][market].data.end_date,
                    width: 200,

                    children: [
                      {
                        label: '売上指数(千円)/平均価格(円)',
                        width: 200,
                        render(h, row) {
                          return (
                            <div>
                              <div>
                                {numFormat(row[market + '_' + props.showType])}
                              </div>
                              <div>{numFormat(row[market + '_avg_price'])}</div>
                            </div>
                          )
                        }
                      }
                    ]
                  },
                  {
                    label:
                      props.data[0][market].compare_data.start_date +
                      '~' +
                      props.data[0][market].compare_data.end_date,
                    width: 200,

                    children: [
                      {
                        label: '売上指数(千円)/平均価格(円)',
                        width: 200,
                        render(h, row) {
                          return (
                            <div>
                              <div>
                                {numFormat(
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
            width: 100
          },
          {
            label: $t('$stat_maker'),
            prop: 'maker_title',
            width: 100
          },
          {
            label: $t('$stat_JAN'),
            prop: 'jan',
            width: 100
          }
        ]
        if (props.data.length > 0) {
          state.tableName.push(
            {
              label: date.value,
              width: 400,

              children: [
                {
                  label:
                    props.showType === 'sales'
                      ? $t('$hotShop_table23')
                      : $t('$hotShop_table24'),
                  width: 200,
                  render(h, row) {
                    return (
                      <div>
                        <div>{numFormat(row[props.showType])}</div>
                      </div>
                    )
                  }
                },

                {
                  label: $t('$stat_avg_price'),
                  width: 200,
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
              width: 200,

              children: [
                {
                  label:
                    props.showType === 'sales'
                      ? $t('$hotShop_table23')
                      : $t('$hotShop_table24'),
                  width: 200,
                  render(h, row) {
                    return (
                      <div>
                        <div>{numFormat(row['compare_' + props.showType])}</div>
                      </div>
                    )
                  }
                },

                {
                  label: $t('$stat_avg_price'),
                  width: 200,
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
</style>
