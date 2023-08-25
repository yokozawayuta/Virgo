<template>
  <ChartFrame @download="download">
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
        :tableName="tableName"
        :tableData="state.data"
        :multipleSelect="false"
        border
        stripe
      />
    </template>
  </ChartFrame>
</template>

<script>
import { reactive, defineComponent, onMounted, watch } from 'vue'

import { ChartFrame } from 'src/components'
import store from 'src/store/index.js'
import { numFormat } from 'src/util/numFormat'

import NButton from 'src/components/NButton.vue'
import NTable from 'src/components/NTable.vue'

export default defineComponent({
  components: {
    NButton,
    NTable,
    ChartFrame
  },
  emits: ['downloadMonth'],
  props: {
    resultState: { require: true }
  },
  setup(props, { emit }) {
    const tableName = [
      { label: '月別', prop: 'date' },
      { label: '売上指数（千円）', prop: 'sales', align: 'right' }
    ]

    const state = reactive({ data: [] })

    const createTableData = () => {
      state.data =
        props.resultState?.monthly.map((value) => ({
          date: value.date,
          sales: numFormat(value.sales)
        })) ?? []
    }

    const download = (type) => emit('downloadMonth', type)
    const getAllAuthPro = (auth) => store.getters['example/getAllAuthPro'](auth)

    watch(() => props.resultState.monthly, createTableData)
    onMounted(createTableData)

    return {
      tableName,
      state,
      download,
      getAllAuthPro
    }
  }
})
</script>
