<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ type === 'month' ? $t('$shop_detail_31') : $t('$shop_detail_30') }}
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
import { reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'
import Tooltip from 'src/components/Tooltip'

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
    const categorySearchAuth = {
      rakuten: 'CategorySearch',
      yahoo: 'YahooCategorySearch',
      amazon: 'AmazonCategorySearch'
    }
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
        label: $t('$shop_detail_1'),
        prop: 'date',
        width: 'auto'
      },
      {
        prop: 'sales',
        align: 'right',
        headerRender() {
          let msg = ''
          if (state.market === 'rakuten') {
            msg = $t('$shop_detail_38')
          } else if (state.market === 'yahoo') {
            msg = $t('$shop_detail_39')
          } else {
            msg = $t('$shop_detail_40')
          }

          return (
            <div>
              {$t('$shop_detail_32')}
              <Tooltip msg={msg}></Tooltip>
            </div>
          )
        },
        width: 400
      },
      {
        prop: 'hot_item_num',
        align: 'right',
        headerRender() {
          const msg = $t('$shop_detail_41')
          return (
            <div>
              {$t('$shop_detail_33')}
              <Tooltip msg={msg}></Tooltip>
            </div>
          )
        },
        width: 400
      },
      {
        label: $t('$shop_detail_42'),
        render(h, row) {
          return (
            <span
              class="shop-operate"
              onClick={() => {
                emitJump(row.date)
              }}
            >
              {$t('$shop_operate')}
            </span>
          )
        },
        width: 100
      }
    ]

    function geneHeader() {
      state.tableName = cloneDeep(tableNameList)
      if (
        state.market === 'amazon' ||
        (!getAllAuthPro('Version20150605') &&
          !getAllAuthPro(categorySearchAuth[state.market]))
      ) {
        state.tableName.splice(2, 2)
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
