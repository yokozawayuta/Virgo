<template>
  <div>
    <ChartFrame @download="emitDownload" :collapse="true">
      <template #title>
        <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        リスト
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
    data: {
      default: {
        data: {
          date: {
            date_start: '2021-02-11',
            date_end: '2023-02-11'
          },
          list: {
            rakuten: [
              {
                title: 'その他住宅設備家電',
                sales: 1111,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 2222,
                share: 0.757
              }
            ],
            yahoo: [
              {
                title: 'その他住宅設備家電',
                sales: 3333,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 4444,
                share: 0.0017
              }
            ]
          },
          total_data: {
            rakuten: {
              title: 'rakuten',
              sales: 5555,
              num: 1214412,
              share: 0.757
            },
            yahoo: {
              title: 'yahoo',
              sales: 6666,
              num: 12144333312,
              share: 0.0757
            }
          }
        },
        compare_data: {
          date: {
            date_start: '2021-02-11',
            date_end: '2023-02-11'
          },
          list: {
            rakuten: [
              {
                title: 'その他住宅設備家電',
                sales: 11111,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 22222,
                share: 0.757
              }
            ],
            yahoo: [
              {
                title: 'その他住宅設備家電',
                sales: 33333,
                share: 0.757
              },
              {
                title: 'その他住宅設備家電3',
                sales: 44444,
                share: 0.0017
              }
            ]
          },
          total_data: {
            rakuten: {
              title: 'rakuten',
              sales: 55555,
              num: 1214412,
              share: 0.1757
            },
            yahoo: {
              title: 'yahoo',
              sales: 66666,
              num: 1214412,
              share: 0.6577
            }
          }
        }
      }
    },
    segmentType: {},
    showType: {},
    groupType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const state = reactive({
      result: [],
      tableName: []
    })

    let geneData = null
    if (props.segmentType === 'all_platform') {
      geneData = function () {
        const marketArr = ['rakuten', 'yahoo', 'amazon']

        marketArr.forEach((market) => {
          const item = {
            market
          }
          if (props.data.data.total_data[market]) {
            item.total_data = numFormat(
              props.data.data.total_data[market][props.showType]
            )
            item.total_data_share = getShare(
              props.data.data.total_data[market].share
            )
          }

          if (props.data.compare_data.total_data[market]) {
            item.compare_total_data = numFormat(
              props.data.compare_data.total_data[market][props.showType]
            )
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
            label: 'プラットフォーム',
            prop: 'market',
            minWidth: '40%'
          },

          {
            label: '売上指数(千円)',
            width: 400,
            children: [
              {
                label:
                  '期間：' +
                  props.data.data.date.date_start +
                  '~' +
                  props.data.data.date.date_end,
                width: 200,
                prop: 'total_data',
                align: 'right',
                fitColumn: true
              },
              {
                label:
                  '比較期間：' +
                  props.data.compare_data.date.date_start +
                  '~' +
                  props.data.compare_data.date.date_end,
                width: 200,
                prop: 'compare_total_data',
                align: 'right',
                fitColumn: true
              }
            ]
          },
          {
            label: '比率',
            width: 400,
            children: [
              {
                label:
                  '期間：' +
                  props.data.data.date.date_start +
                  '~' +
                  props.data.data.date.date_end,
                width: 200,
                prop: 'total_data_share',
                align: 'right',
                fitColumn: true
              },
              {
                label:
                  '比較期間：' +
                  props.data.compare_data.date.date_start +
                  '~' +
                  props.data.compare_data.date.date_end,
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

    if (props.segmentType === 'maker') {
      geneData = function () {
        const marketArr = ['rakuten', 'yahoo', 'amazon']

        marketArr.forEach((market) => {
          let item

          if (props.data.data.list[market]) {
            props.data.data.list[market].forEach((detail, index) => {
              item = {}
              item.maker = detail.title
              item[market + '_total'] = detail[props.showType]
              item[market + '_compare_total'] =
                props.data.compare_data.list[market][index][props.showType]
              state.result.push(item)
            })
          }
        })
      }
      nextTick(() => {
        state.tableName = [
          {
            label: 'メーカー',
            prop: 'maker',
            minWidth: '40%'
          },

          {
            label: '売上指数(千円)',
            width: 400,
            children: [
              {
                label:
                  '期間：' +
                  props.data.data.date.date_start +
                  '~' +
                  props.data.data.date.date_end,
                width: 200,
                children: [
                  {
                    label: '总计',
                    width: 100,
                    render(h, row) {
                      let data = 0
                      if (row.rakuten_total) {
                        data += row.rakuten
                      }
                      if (row.yahoo_total) {
                        data += row.rakuten
                      }
                      if (row.amazon_total) {
                        data += row.rakuten
                      }
                      return data
                    }
                  }
                ]
              },
              {
                label:
                  '比較期間：' +
                  props.data.compare_data.date.date_start +
                  '~' +
                  props.data.compare_data.date.date_end,
                width: 200,
                children: [
                  {
                    label: '总计',
                    width: 100,
                    render(h, row) {
                      let data = 0
                      if (row.rakuten_compare_total) {
                        data += row.rakuten
                      }
                      if (row.yahoo_compare_total) {
                        data += row.rakuten
                      }
                      if (row.amazon_compare_total) {
                        data += row.rakuten
                      }
                      return data
                    }
                  }
                ]
              }
            ]
          }
        ]

        const marketArr = ['rakuten', 'yahoo', 'amazon']

        marketArr.forEach((market) => {
          if (props.data.data.total_data[market]) {
            state.tableName[1].children[0].children.unshift({
              label: market,
              width: 100,
              prop: market + '_total'
            })
            state.tableName[1].children[1].children.unshift({
              label: market,
              width: 100,
              prop: market + '_compare_total'
            })
          }
        })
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
