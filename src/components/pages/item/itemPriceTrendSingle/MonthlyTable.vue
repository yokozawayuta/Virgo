<template>
  <NTable
    :tableName="tableName"
    :tableData="state"
    :multipleSelect="false"
    border
    stripe
  />
</template>

<script>
import { computed, defineComponent } from 'vue'

import { numFormat } from 'src/util/numFormat'
// import { $t } from 'src/boot/i18n'

import NTable from 'src/components/NTable.vue'

export default defineComponent({
  components: {
    NTable
  },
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

    return {
      tableName,
      state
    }
  }
})
</script>
