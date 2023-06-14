<template>
  <ResultFrame>
    <div class="q-mb-md">
      <ChartFrame
        :chartId="chartId"
        @resize="resize"
        @download="emitDownload"
        :collapse="true"
      >
        <template #title>
          <q-icon name="fas fa-list"></q-icon>
          {{ $t('$splineChart') }}
        </template>
        <template #btns>
          <div class="q-mr-xs" v-if="getAllAuthPro('CsvDownload')">
            <NButton
              colorType="white"
              class="btn"
              @click.stop="emitDownload('xls')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              XLS DL
            </NButton>
          </div>
          <div class="q-mr-md" v-if="getAllAuthPro('CsvDownload')">
            <NButton
              colorType="white"
              class="btn"
              @click.stop="emitDownload('csv')"
            >
              <q-icon class="fas fa-download q-mr-xs"></q-icon>
              CSV DL
            </NButton>
          </div>
        </template>
        <template #content>
          <!-- TODO: Chart -->
          <div v-loading="loading">
            {{ result }}
          </div>
        </template>
      </ChartFrame>
    </div>
  </ResultFrame>
</template>
<script>
import { defineComponent, reactive, toRefs, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import store from 'src/store/index.js'

import { ResultFrame, ChartFrame, NButton } from 'src/components/'

export default defineComponent({
  name: '',
  components: {
    ResultFrame,
    ChartFrame,
    NButton
  },
  provides: [],
  props: {
    loading: {},
    result: {}
  },
  emits: [],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      chartId: ''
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
      () => prop.loading,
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
