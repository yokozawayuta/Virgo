<template>
  <ChartFrame @download="download">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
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
        :tableData="state"
        :multipleSelect="false"
        border
        stripe
      />
    </template>
  </ChartFrame>
</template>

<script>
import { computed, defineComponent } from 'vue'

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
  emits: ['download'],
  props: {
    resultState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const tableName = [
      {
        label: '月別',
        prop: 'date'
      },
      {
        label: '売上指数（千円）',
        prop: 'sales'
      }
    ]

    const state = computed(() => {
      const data = props.resultState.monthly.map((value) => {
        return {
          date: value.date,
          sales: numFormat(value.sales)
        }
      })
      return data
    })

    const download = (type) => {
      const params = {
        type,
        isDay: false
      }
      emit('download', params)
    }

    const getAllAuthPro = (auth) => {
      return store.getters['example/getAllAuthPro'](auth)
    }

    return {
      tableName,
      state,
      download,
      getAllAuthPro
    }
  }
})
</script>
