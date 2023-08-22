<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
        </div>
      </template>
      <template #content>
        <NTable
          :tableName="tableName"
          :tableData="result"
          border
          :arraySpanMethod="spanMethod"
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
import { reactive, toRefs, watch } from 'vue'

import { $t } from 'src/boot/i18n'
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
    const state = reactive({
      result: [],
      tableName: []
    })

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
        item.ads.forEach((ad) => {
          dataTmp.push({
            ...item,
            ...ad,
            rowSpan: !flag ? item.ads.length : ''
          })
          flag = true
        })
      })
      state.result = dataTmp
    }

    const tableNameListWeb = [
      {
        label: $t('$shop_marketing_14'),
        prop: 'date'
      },
      {
        label: $t('$shop_marketing_15'),
        align: 'right',
        prop: 'hot_item_num'
      },
      {
        label: $t('$shop_marketing_16'),
        align: 'right',
        prop: 'sales'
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
        prop: 'ad_page',
        render(h, row) {
          if (row.ad_page) {
            return (
              <a
                href={row.ad_page}
                target="_blank"
                class="shop-hover-underline"
              >
                {$t('$shop_marketing_6')}
              </a>
            )
          } else {
            return ''
          }
        }
      },
      {
        label: $t('$shop_marketing_17'),
        prop: 'shop_page',
        render(h, row) {
          if (row.shop_page) {
            return (
              <a
                href={row.shop_page}
                target="_blank"
                class="shop-hover-underline"
              >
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
        label: $t('$shop_marketing_14'),
        prop: 'date'
      },
      {
        label: $t('$shop_marketing_15'),
        prop: 'hot_item_num'
      },
      {
        label: $t('$shop_marketing_16'),
        prop: 'sales'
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
        label: $t('$shop_marketing_14'),
        prop: 'date'
      },
      {
        label: $t('$shop_marketing_15'),
        prop: 'hot_item_num'
      },
      {
        label: $t('$shop_marketing_16'),
        prop: 'sales'
      },
      {
        label: $t('$shop_marketing_5'),
        prop: 'ad_page',
        render(h, row) {
          if (row.ad_page) {
            return (
              <a href={row.ad_page} target="_blank">
                {$t('$shop_marketing_6')}
              </a>
            )
          } else {
            return ''
          }
        }
      },
      {
        label: $t('$shop_marketing_18'),
        prop: 'cpc_text'
      },
      {
        label: $t('$shop_marketing_19'),
        prop: 'cpc_img'
      }
    ]
    function geneHeader() {
      if (props.searchType === 1) {
        state.tableName = tableNameListWeb
      } else if (props.searchType === 3) {
        state.tableName = tableNameListMail
      } else {
        state.tableName = tableNameListSearch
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

    function spanMethod({ row, column, rowIndex, columnIndex }) {
      const colmap = [0, 1, 2]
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

    return {
      ...toRefs(state),
      emitDownload,
      spanMethod
    }
  }
}
</script>
<style scoped lang="scss"></style>
