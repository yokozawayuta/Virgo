<template>
  <ChartFrame id="daily-sales-table" @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
      {{ $t('$detail') }}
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
import { defineComponent, onMounted, reactive, watch } from 'vue'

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
  emits: ['download'],
  props: {
    resultState: { require: true }
  },
  setup(props, { emit }) {
    const state = reactive({
      data: [],
      tableName: [
        { label: $t('$logDate'), prop: 'date' },
        { label: $t('$asinSalesUnit'), prop: 'sales', align: 'right' }
      ]
    })

    const createTableData = () => {
      state.data = props.resultState?.sales.map((value) => {
        return {
          date: value.date,
          sales: numFormat(value.sales)
        }
      })
    }

    const download = (type) => {
      const option = {
        type,
        isPrice: true
      }
      emit('download', option)
    }
    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    watch(() => props.resultState.sales, createTableData)
    onMounted(createTableData)

    return {
      state,
      download,
      getAllAuthPro
    }
  }
})
</script>

<style scoped lang="scss">
#daily-sales-table {
  margin: 10px auto;
}
</style>
