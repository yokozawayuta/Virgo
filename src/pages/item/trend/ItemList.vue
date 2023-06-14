<template>
  <NTable
    :tableName="tableName"
    :tableData="resultState"
    :multipleSelect="false"
    border
    stripe
  ></NTable>
</template>
<script>
import { defineComponent } from 'vue'

import { $t } from 'src/boot/i18n'

import NTable from 'src/components/NTable.vue'
export default defineComponent({
  name: 'trackItemList',
  components: {
    NTable
  },
  props: {
    resultState: {
      require: true
    },
    isLoading: {
      type: Boolean
    }
  },
  setup(props, { emit }) {
    const tableName = [
      {
        label: $t('$logDate'),
        prop: 'date'
      },
      {
        label: $t('$hotShop_table14'),
        prop: 'salesFormatted'
      },
      {
        label: $t('$shop_detail_24'),
        prop: 'hot_item_num'
      }
    ]

    return {
      tableName
    }
  }
})
</script>
<style lang="scss" scoped></style>
