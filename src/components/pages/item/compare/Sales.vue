<template>
  <ItemCompareSalesCondition
    @emitSearch="emitSearch"
    @validate="emitValidate"
  />
  <ItemCompareSalesChart
    v-if="loading"
    :loading="loading"
    @download="emitDownload"
  />
</template>
<script>
import { defineComponent, reactive, toRefs, inject } from 'vue'

import ItemCompareSalesChart from 'src/components/pages/item/compare/partials/ItemCompareSalesChart.vue'
import ItemCompareSalesCondition from 'src/components/pages/item/compare/partials/ItemCompareSalesCondition.vue'

export default defineComponent({
  name: '',
  components: {
    ItemCompareSalesCondition,
    ItemCompareSalesChart
  },
  provides: [],
  injects: [
    'monthlySalesResult',
    'dateStart',
    'dateEnd',
    'checkedUniqueItemCodes'
  ],
  props: {
    loading: {
      default: false
    }
  },
  emits: ['download', 'emitSearch', 'validate'],
  setup(_, { emit }) {
    const state = reactive({
      result: inject('monthlySalesResult'),
      dateStart: inject('dateStart'),
      dateEnd: inject('dateEnd'),
      checkerUniqueItemCodes: inject('checkedUniqueItemCodes')
    })

    const emitSearch = () => {
      emit('emitSearch')
    }

    const emitDownload = (type) => {
      emit('download', type)
    }

    const emitValidate = () => {
      emit('validate')
    }

    // watch(
    //   () => state.dateEnd,
    //   () => {
    //     nextTick(() => {
    //       emitSearch()
    //     })
    //   }
    // )

    return {
      emitValidate,
      emitDownload,
      emitSearch,
      ...toRefs(state)
    }
  }
})
</script>
