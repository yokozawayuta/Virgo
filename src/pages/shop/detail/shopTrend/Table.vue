<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-bar"></q-icon>
          {{ type === 'month' ? '月次' : '日次' }}
        </div>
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
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import { reactive, toRefs, watch } from 'vue'
import { numFormat } from 'src/util/numFormat.js'
import Tooltip from 'src/components/Tooltip'
import { cloneDeep } from 'lodash'
// import { $t } from 'src/boot/i18n'
import { useRoute } from 'vue-router'
import store from 'src/store/index.js'
export default {
  name: 'TrendTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    type: {} // month day
  },
  emits: ['download', 'jump'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      tableName: [],
      market: route.query?.Cpage || 'rakuten'
    })

    function geneData() {
      state.result = []
      const dataTmp = cloneDeep(props.data?.list?.[0]?.trend || [])
      if (dataTmp.length === 0) {
        return
      }
      dataTmp.forEach((item, index) => {
        const dataObj = {
          date: item.date,
          sales: numFormat(item.sales / 1000),
          hot_item_num: numFormat(item.hot_item_num)
        }
        state.result.push(dataObj)
      })
    }

    const tableNameList = [
      {
        label: '日時',
        prop: 'date',
        width: 'auto'
      },
      {
        prop: 'sales',
        headerRender() {
          let msg = ''
          if (state.market === 'rakuten') {
            msg =
              '楽天のランキング順位、レビュー数、価格、トレンドから算出した過去の売上推定値です'
          } else if (state.market === 'yahoo') {
            msg =
              'Yahooのランキング順位、レビュー数、価格、トレンドから算出した過去の売上推定値です'
          } else {
            msg =
              'Amazonのランキング順位、レビュー数、価格、トレンドから算出した過去の売上推定値です'
          }

          return (
            <div>
              売上指数（千円）
              <Tooltip msg={msg}></Tooltip>
            </div>
          )
        },
        width: 400
      },
      {
        prop: 'hot_item_num',
        headerRender() {
          const msg = 'ショップの所持する商品の中からランキング入りしている商品数を確認することができます。'
          return (
            <div>
              ランク入り商品数
              <Tooltip msg={msg}></Tooltip>
            </div>
          )
        },
        width: 400
      },
      {
        label: '操作',
        render(h, row) {
          return (
                <div><img src='op-detail.png' class="b-pointer" onClick={() => emitJump(row.date)}></img></div>
          )
        },
        width: 100

      }
    ]

    function geneHeader() {
      state.tableName = cloneDeep(tableNameList)
      if (state.market === 'amazon' || (!getAllAuthPro('Version20150605') && !getAllAuthPro('CategorySearch'))) {
        state.tableName.splice(2, 2)
      }
    }

    watch(() => props.data, () => {
      geneData()
      geneHeader()
    }, {
      immediate: true
    })

    function emitDownload(type) {
      emit('download', type)
    }

    function emitJump(date) {
      emit('jump', date)
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    return {
      ...toRefs(state),
      emitDownload
    }
  }
}
</script>
<style scoped lang="scss"></style>
