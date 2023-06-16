<template>
  <ChartFrame @download="download">
    <template #title>
      <q-icon name="fa fa-fw aj_panel-header-icon-primary fa-th-list"></q-icon>
      {{ $t('$detail') }}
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
import { numFormat } from 'src/util/numFormat'
// import { $t } from 'src/boot/i18n'

import NTable from 'src/components/NTable.vue'

export default defineComponent({
  components: {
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

    return {
      tableName,
      state,
      download
    }
  }
})
</script>
