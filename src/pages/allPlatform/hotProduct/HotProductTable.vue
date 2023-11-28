<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        人気製品
      </template>

      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          border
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
import { reactive, toRefs, nextTick } from 'vue'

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
      default: [
        {
          rank: 1,
          title: 'xxx',
          maker_title: '222sssss',
          jan: 'xxx22222',
          rakuten: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          yahoo: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          amazon: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          }
        },
        {
          rank: 2,
          title: 'xxx',
          maker_title: '222sssss',
          jan: 'xxx22222',
          rakuten: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          yahoo: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          },
          amazon: {
            data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            },
            compare_data: {
              start_date: '2023-01',
              end_date: '2023-10',
              sales: 3000,
              avg_price: 2564
            }
          }
        }
      ]
    },
    segmentType: {},
    showType: {},
    groupType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: [],
      data_start: '',
      data_end: ''
    })

    let geneData = null
    geneData = function () {
      const marketArr = ['rakuten', 'yahoo', 'amazon']
      props.data.forEach((item) => {
        const row = {}
        row.rank = item.rank
        row.title = item.title
        row.maker_title = item.maker_title
        row.jan = item.maker_title
        marketArr.forEach((market) => {
          row[market + '_' + props.showType] = item[market].data[props.showType]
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
