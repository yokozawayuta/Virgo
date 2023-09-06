<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
          {{ $t('$shop_detail_9') }}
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
import { numFormat } from 'src/util/numFormat.js'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'

export default {
  name: 'TrendTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {},
    searchLevel: {}
  },
  emits: ['download'],
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      result: [],
      tableName: [],
      market: route.query?.Cpage || 'rakuten'
    })

    function geneData() {
      const dataTmp = cloneDeep(props.data?.list || [])

      dataTmp.forEach((item, index) => {
        item.sales = numFormat(item.sales / 1000)
        item.hot_item_num = numFormat(item.hot_item_num)
        item.category.forEach((item2, index) => {
          item['categoryLv' + index] = item2.cid_path_title
        })
      })

      state.result = dataTmp
    }

    const tableNameList = [
      {
        label: $t('$shop_detail_32'),
        prop: 'sales',
        align: 'right'
      },
      {
        label: $t('$shop_detail_33'),
        prop: 'hot_item_num',
        align: 'right'
      }
    ]

    function geneHeader() {
      state.tableName = cloneDeep(tableNameList)
      const label = [
        $t('$shop_detail_48'),
        $t('$shop_detail_49'),
        $t('$shop_detail_50'),
        $t('$shop_detail_51'),
        $t('$shop_detail_52')
      ]
      let level = ''
      if (props.searchLevel === 'leaf') {
        level = 5
      } else {
        level = props.searchLevel
      }
      for (let i = level - 1; i >= 0; i--) {
        state.tableName.unshift({
          label: label[i],
          prop: 'categoryLv' + i
        })
      }

      if (state.market === 'amazon') {
        state.tableName.pop()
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

    return {
      ...toRefs(state),
      emitDownload
    }
  }
}
</script>
