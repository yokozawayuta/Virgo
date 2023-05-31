<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-list"></q-icon>
        </div>
      </template>
      <template #content>
        <NTable :tableName="tableName" :tableData="result" border :arraySpanMethod="spanMethod">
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
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs, watch } from 'vue'
import { numFormat } from 'src/util/numFormat.js'
// import { $t } from 'src/boot/i18n'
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
      props.data?.list.forEach(item => {
        item.sales = numFormat(item.sales / 1000)
        item.hot_item_num = numFormat(item.hot_item_num)
        let flag = false
        item.ads.forEach(ad => {
          dataTmp.push({ ...item, ...ad, rowSpan: !flag ? item.ads.length : '' })
          flag = true
        })
      })
      state.result = dataTmp
    }

    const tableNameListWeb = [
      {
        label: '日時',
        prop: 'date'
      },
      {
        label: 'ランク入り商品数',
        prop: 'hot_item_num'
      },
      {
        label: '売上指数（千円）',
        prop: 'sales'
      },
      {
        label: 'タイプ',
        prop: 'type'
      },
      {
        label: 'タイトル',
        prop: 'title'
      },
      {
        label: '広告ページ',
        prop: 'ad_page',
        render(h, row) {
          if (row.ad_page) {
            return (<a href={row.ad_page} target="_blank">掲載ページへ</a>)
          } else {
            return ''
          }
        }
      },
      {
        label: 'ショップページ',
        prop: 'shop_page',
        render(h, row) {
          if (row.shop_page) {
            return (<a href={row.shop_page} target="_blank">掲載ページへ</a>)
          } else {
            return ''
          }
        }
      },
      {
        label: '内容',
        prop: 'content'
      }
    ]

    const tableNameListMail = [
      {
        label: '日時',
        prop: 'date'
      },
      {
        label: 'ランク入り商品数',
        prop: 'hot_item_num'
      },
      {
        label: '売上指数（千円）',
        prop: 'sales'
      },
      {
        label: 'タイプ',
        prop: 'type'
      },
      {
        label: 'タイトル',
        prop: 'title'
      }
    ]

    const tableNameListSearch = [
      {
        label: '日時',
        prop: 'date'
      },
      {
        label: 'ランク入り商品数',
        prop: 'hot_item_num'
      },
      {
        label: '売上指数（千円）',
        prop: 'sales'
      },
      {
        label: '広告ページ',
        prop: 'ad_page',
        render(h, row) {
          if (row.ad_page) {
            return (<a href={row.ad_page} target="_blank">掲載ページへ</a>)
          } else {
            return ''
          }
        }
      },
      {
        label: 'CPCテキスト',
        prop: 'cpc_text'
      }, {
        label: 'CPC画像',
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
