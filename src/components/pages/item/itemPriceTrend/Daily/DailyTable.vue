<template>
  <SalesTable :resultState="resultState" @download="download" />
  <PriceTable :resultState="resultState" @download="download" />
</template>

<script>
import { defineComponent } from 'vue'

import PriceTable from 'src/components/pages/item/itemPriceTrend/Daily/Table/PriceTable.vue'
import SalesTable from 'src/components/pages/item/itemPriceTrend/Daily/Table/SalesTable.vue'

export default defineComponent({
  components: {
    SalesTable,
    PriceTable
  },
  emits: ['download'],
  props: {
    resultState: { require: true }
  },
  setup(props, { emit }) {
    const download = (type) => emit('download', { type })

    return {
      download
    }
  }
})
</script>
