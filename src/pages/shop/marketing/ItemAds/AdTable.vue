<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$shop_tableName36') }}
        </div>
      </template>
      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          border
          :arraySpanMethod="spanMethod"
          :headerMethod="headerStyle"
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
import { reactive, toRefs, watch, inject } from 'vue'
import { useRoute } from 'vue-router'

import { cloneDeep } from 'lodash'
import { QIcon } from 'quasar'

import { $t } from 'src/boot/i18n'
import { getSmallImg as getSmallImgUtil } from 'src/util/getSmallImg.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
export default {
  name: 'AdTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    searchType: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      tableName: [],
      market: route.query?.Cpage || 'rakuten'
    })

    const shopTitle = inject('shopTitle')

    function geneData() {
      if (!props.data?.list) {
        state.result = []
        return
      }
      const dataTmp = []
      props.data?.list.forEach((item) => {
        item.sales = numFormat(item.sales / 1000)
        item.hot_item_num = numFormat(item.hot_item_num)
        let flag = false
        if (props.searchType === 2) {
          dataTmp.push({ ...item })
        } else {
          item.ads?.forEach((ad) => {
            dataTmp.push({
              ...item,
              ...ad,
              rowSpan: !flag ? item.ads.length : ''
            })
            flag = true
          })
        }
      })
      state.result = dataTmp
    }

    const tableNameListWeb = [
      {
        label: $t('$shop_marketing_1'),
        width: 90,
        render(h, row) {
          return (
            <img
              src={getSmallImg(state.market, row.item_image)}
              style="width:60px"
            ></img>
          )
        }
      },
      {
        label: $t('$shop_marketing_1'),
        render(h, row) {
          if (row.on_record) {
            return (
              <a href={row.item_url} target="_blank">
                {row.item_title}
              </a>
            )
          } else {
            return (
              <div>
                <div>
                  <a href={row.item_url} target="_blank">
                    {row.item_title}
                  </a>
                </div>
                <div>
                  <img
                    src={require('../../../../assets/img/flat_icn_shop.gif')}
                  ></img>
                  {shopTitle.value}{' '}
                </div>
              </div>
            )
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        prop: 'rank_cid_path_name',
        render(h, row) {
          if (row.rank_cid_path_name === '') {
            return '--'
          } else {
            return <span>{row.rank_cid_path_name}</span>
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        prop: 'rank',
        align: 'right',
        width: 90,
        render(h, row) {
          if (row.rank === '') {
            return '--'
          } else {
            return <span>{row.rank}</span>
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        width: 90,
        align: 'right',
        render(h, row) {
          let icon = ''
          if (row.rank_rise_flag * 1 === 1) {
            icon = (
              <span style="color:#FF0000">
                <QIcon name="fas fa-arrow-up"></QIcon>
              </span>
            )
          } else if (row.rank_rise_flag * 1 === -1) {
            icon = (
              <span style="color:#0000FF">
                <QIcon name="fas fa-arrow-down"></QIcon>
              </span>
            )
          }

          if (row.rank_diff !== '') {
            return (
              <div>
                (<span>{row.rank_diff}</span>
                {icon})
              </div>
            )
          } else {
            return '--'
          }
        }
      },
      {
        label: $t('$shop_marketing_3'),
        prop: 'type'
      },
      {
        label: $t('$shop_marketing_4'),
        prop: 'title'
      },
      {
        label: $t('$shop_marketing_5'),

        render(h, row) {
          if (row.url) {
            return (
              <a href={row.url} target="_blank">
                {$t('$shop_marketing_6')}
              </a>
            )
          } else {
            return ''
          }
        }
      },
      {
        label: $t('$shop_marketing_7'),
        prop: 'content'
      }
    ]

    const tableNameListMail = [
      {
        label: $t('$shop_marketing_1'),
        width: 90,
        render(h, row) {
          return (
            <img
              src={getSmallImg(state.market, row.item_image)}
              style="width: 60px"
            ></img>
          )
        }
      },
      {
        label: $t('$shop_marketing_1'),
        render(h, row) {
          if (row.on_record) {
            return (
              <a href={row.item_url} target="_blank">
                {row.item_title}
              </a>
            )
          } else {
            return (
              <div>
                <div>
                  <a href={row.item_url} target="_blank">
                    {row.item_title}
                  </a>
                </div>
                <div>
                  <img
                    src={require('../../../../assets/img/flat_icn_shop.gif')}
                  ></img>
                  {shopTitle.value}{' '}
                </div>
              </div>
            )
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        prop: 'rank_cid_path_name',
        render(h, row) {
          if (row.rank_cid_path_name === '') {
            return '--'
          } else {
            return <span>{row.rank_cid_path_name}</span>
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        prop: 'rank',
        width: 90,
        render(h, row) {
          if (row.rank === '') {
            return '--'
          } else {
            return <span>{row.rank}</span>
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        width: 90,
        render(h, row) {
          let icon = ''
          if (row.rank_rise_flag * 1 === 1) {
            icon = (
              <span style="color:#FF0000">
                <QIcon name="fas fa-arrow-up"></QIcon>
              </span>
            )
          } else if (row.rank_rise_flag * 1 === -1) {
            icon = (
              <span style="color:#0000FF">
                <QIcon name="fas fa-arrow-down"></QIcon>
              </span>
            )
          }

          if (row.rank_diff !== '') {
            return (
              <div>
                (<span>{row.rank_diff}</span>
                {icon})
              </div>
            )
          } else {
            return '--'
          }
        }
      },
      {
        label: $t('$shop_marketing_3'),
        prop: 'type'
      },
      {
        label: $t('$shop_marketing_4'),
        prop: 'title'
      }
    ]

    const tableNameListSearch = [
      {
        label: $t('$shop_marketing_1'),
        width: 90,
        render(h, row) {
          return (
            <img
              src={getSmallImg(state.market, row.item_image)}
              style="width: 60px"
            ></img>
          )
        }
      },
      {
        label: $t('$shop_marketing_1'),
        render(h, row) {
          if (row.on_record) {
            return (
              <a href={row.item_url} target="_blank">
                {row.item_title}
              </a>
            )
          } else {
            return (
              <div>
                <div>
                  <a href={row.item_url} target="_blank">
                    {row.item_title}
                  </a>
                </div>
                <div>
                  <img
                    src={require('../../../../assets/img/flat_icn_shop.gif')}
                  ></img>
                  {shopTitle.value}{' '}
                </div>
              </div>
            )
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        prop: 'rank_cid_path_name',
        render(h, row) {
          if (row.rank_cid_path_name === '') {
            return '--'
          } else {
            return <span>{row.rank_cid_path_name}</span>
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        prop: 'rank',
        width: 90,
        render(h, row) {
          if (row.rank === '') {
            return '--'
          } else {
            return <span>{row.rank}</span>
          }
        }
      },
      {
        label: $t('$shop_marketing_2'),
        width: 90,
        render(h, row) {
          let icon = ''
          if (row.rank_rise_flag * 1 === 1) {
            icon = (
              <span style="color:#FF0000">
                <QIcon name="fas fa-arrow-up"></QIcon>
              </span>
            )
          } else if (row.rank_rise_flag * 1 === -1) {
            icon = (
              <span style="color:#0000FF">
                <QIcon name="fas fa-arrow-down"></QIcon>
              </span>
            )
          }

          if (row.rank_diff !== '') {
            return (
              <div>
                (<span>{row.rank_diff}</span>
                {icon})
              </div>
            )
          } else {
            return '--'
          }
        }
      },
      {
        label: $t('$shop_marketing_8'),
        children: [
          {
            label: $t('$shop_marketing_9'),
            render(h, row) {
              const result = []
              row.click_word?.forEach((item) => {
                result.push(<div>{item}</div>)
              })
              return result
            }
          },
          {
            label: $t('$shop_marketing_10'),
            render(h, row) {
              const result =
                row.rpp_word?.length > 20
                  ? row.rpp_word.splice(0, 20).join(',') + '...'
                  : row.rpp_word?.length > 0
                  ? row.rpp_word?.join(',')
                  : ''

              return <div>{result}</div>
            }
          }
        ]
      }
    ]
    function geneHeader() {
      if (props.searchType === 1) {
        state.tableName = cloneDeep(tableNameListWeb)
      } else if (props.searchType === 3) {
        state.tableName = cloneDeep(tableNameListMail)
      } else {
        state.tableName = cloneDeep(tableNameListSearch)
        if (state.market === 'yahoo') {
          state.tableName.pop()
        }
      }
    }

    watch(
      () => props.data,
      () => {
        geneData()
        geneHeader()
      },
      {
        immediate: true
      }
    )

    function headerStyle({ row, rowIndex, columnIndex }) {
      if (rowIndex === 0) {
        row[0].colSpan = 2
        if (columnIndex === 1) {
          return { display: 'none' }
        }

        row[2].colSpan = 3
        row[3].colSpan = 0
        row[4].colSpan = 0
        if (columnIndex === 3) {
          return { display: 'none' }
        } else if (columnIndex === 4) {
          return { display: 'none' }
        }
      }
    }

    function spanMethod({ row, column, rowIndex, columnIndex }) {
      let colmap = []
      if (props.searchType === 1) {
        colmap = [0, 1, 2, 3, 4]
      }
      if (colmap.includes(columnIndex)) {
        if (row.rowSpan) {
          return [row.rowSpan, 1]
        } else {
          return [0, 0]
        }
      }
    }
    function emitDownload(type) {
      emit('download', type)
    }

    function getSmallImg(market, imgUrl) {
      if (!imgUrl) {
        imgUrl = ''
      }
      return getSmallImgUtil(market, imgUrl)
    }

    return {
      ...toRefs(state),
      emitDownload,
      spanMethod,
      headerStyle,
      shopTitle
    }
  }
}
</script>
<style scoped lang="scss"></style>
