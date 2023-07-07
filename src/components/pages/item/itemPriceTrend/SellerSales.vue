<template>
  <ChartFrame id="seller-sales-table" @download="download">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
      {{ $t('$sellerSales') }}
    </template>
    <template #btns>
      <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('xls')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          XLS DL
        </NButton>
      </div>
      <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
        <NButton colorType="white" class="btn" @click.stop="download('csv')">
          <q-icon class="fas fa-download q-mr-xs"></q-icon>
          CSV DL
        </NButton>
      </div>
    </template>
    <template #content>
      <NTable
        :tableName="state.tableName"
        :tableData="state.data"
        :multipleSelect="false"
        border
        stripe
      />
    </template>
  </ChartFrame>
</template>
<script>
import { reactive, defineComponent, watch, onMounted } from 'vue'

import { $t } from 'src/boot/i18n'
import { ChartFrame } from 'src/components'
import store from 'src/store/index.js'
import { numFormat } from 'src/util'

import NButton from 'src/components/NButton.vue'
import NTable from 'src/components/NTable.vue'

export default defineComponent({
  components: {
    NButton,
    NTable,
    ChartFrame
  },
  emits: ['downloadSeller'],
  props: {
    resultState: { require: true }
  },
  setup(props, { emit }) {
    const state = reactive({
      tableName: [],
      data: []
    })

    const createTableData = () => {
      if (!props.resultState.seller?.list) return

      state.data = props.resultState.seller.list.map((list) => ({
        shop_title: list.shop_title,
        last_30_price: numFormat(list.last_30_price),
        last_7_sales: numFormat(list.last_7_sales),
        last_14_sales: numFormat(list.last_14_sales),
        last_30_sales: numFormat(list.last_30_sales)
      }))
    }

    watch(() => props.resultState.seller, createTableData)
    onMounted(createTableData)

    state.tableName = [
      { label: $t('$shopName'), prop: 'shop_title' },
      { label: $t('$price2'), prop: 'last_30_price' },
      { label: $t('$last_7_sales'), prop: 'last_7_sales' },
      { label: $t('$last_14_sales'), prop: 'last_14_sales' },
      { label: $t('$last_30_sales'), prop: 'last_30_sales' }
    ]

    const download = (type) => emit('downloadSeller', type)
    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    return {
      state,
      download,
      getAllAuthPro
    }
  }
})
</script>

<style scoped lang="scss">
#seller-sales-table {
  margin: 10px auto;
}
</style>
