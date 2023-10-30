<template>
  <ChartFrame id="daily-price-table" @download="download">
    <template #title>
      <font-awesome-icon :icon="['fas', 'th-list']" class="b-mr-10" />
      {{ $t('$price2') }}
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
import { defineComponent, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'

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
      prices: [],
      data: [],
      tableName: []
    })

    const createTableData = () => {
      const { prices } = props.resultState
      const tableName = [{ label: $t('$logDate'), prop: 'date' }]
      const tableData = []

      prices?.dates.forEach((date) => tableData.push({ date }))

      prices?.list.forEach((list) => {
        tableName.push({ label: list.asin, prop: list.asin, align: 'right' })

        list.price.forEach((price) => {
          const row = tableData.find(({ date }) => date === price.date)
          if (!row) return

          row[list.asin] = numFormat(price.value)
        })
      })

      state.tableName = tableName
      state.data = tableData
    }

    const download = (type) => {
      const option = {
        type,
        isPrice: true
      }
      emit('download', option)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }
    const route = useRoute()
    watch(
      () => props.resultState.prices,
      (newVal) => {
        console.log(props.resultState.prices?.list)
        if (!route.query.asin && props.resultState.prices?.list) {
          console.log(123123)
          createTableData()
        }
      },
      {
        deep: true
      }
    )

    return {
      state,
      download,
      getAllAuthPro
    }
  }
})
</script>

<style scoped lang="scss">
#daily-price-table {
  margin: 10px auto;
}
</style>
