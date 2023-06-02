<template>
  <div>
    <ChartFrame @download="emitDownload">
      <template #title>
        <div class="title">
          <q-icon name="fas fa-chart-list"></q-icon>
          詳細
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
// refer to shop > shopCompare > shopTrend > MonthTable.vue
import { defineComponent, reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'
import { cloneDeep } from 'lodash'

import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable'

export default defineComponent({
  name: 'TitleTable',
  components: {
    ChartFrame,
    NTable
  },
  props: {
    data: {}
  },
  emits: ['download'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      tableName: [],
      result: []
    })

    const tableNameList = []

    const generateData = () => {
      state.result = []
      //
      state.result.push()
    }

    const generateHeader = () => {
      //
      state.tableName = cloneDeep(tableNameList)
      //
      state.tableName.push()
    }

    watch(
      () => prop.data,
      () => {
        generateHeader()
        generateData()
      },
      {
        immediate: true,
        deep: true
      }
    )

    const emitDownload = (type) => {
      emit('download', type)
    }

    return {
      emitDownload,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss"></style>
