<template>
  <ResultFrame>
    <ChartFrame
      :chartId="chartId"
      @resize="resize"
      @download="emitDownload"
      :collapse="false"
    >
      <template #title>
        <q-icon name="fas fa-list"></q-icon>
        {{ $t('$detail') }}
      </template>
      <template #btns>
        <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'xls')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            XLS DL
          </NButton>
        </div>
        <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
          <NButton
            colorType="white"
            class="btn"
            @click.stop="fetchItemData('download', 'csv')"
          >
            <q-icon class="fas fa-download q-mr-xs"></q-icon>
            CSV DL
          </NButton>
        </div>
      </template>
      <template #content>
        <div class="table-content" v-loading="loading">
          <NTable
            border
            stripe
            scrollbar-always-on
            :tableName="tableName"
            :tableData="tableData"
          ></NTable>
        </div>
      </template>
    </ChartFrame>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import store from 'src/store/index.js'

import { ResultFrame, ChartFrame, NButton, NTable } from 'src/components/'

export default defineComponent({
  name: '',
  components: {
    ResultFrame,
    ChartFrame,
    NTable,
    NButton
  },
  provides: [],
  props: {},
  emits: [],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      chartId: '',
      loading: false,
      tableName: [],
      tableData: []
    })

    const emitDownload = (type) => {
      emit('download', type)
    }

    const resize = () => {
      //
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    watch(
      () => state.loading,
      () => {}
    )

    onMounted(() => {
      //
    })

    return {
      resize,
      emitDownload,
      getAllAuthPro,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped></style>
