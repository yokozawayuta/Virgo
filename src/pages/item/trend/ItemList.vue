<template>
  <NTable
    :tableName="tableName"
    :tableData="resultState"
    :multipleSelect="false"
    border
    stripe
    v-if="initialMarket !== 'amazon'"
  ></NTable>
  <NTable
    :tableName="tableNameAmazon"
    :tableData="resultState"
    :multipleSelect="false"
    border
    stripe
    v-if="initialMarket === 'amazon'"
  ></NTable>
</template>
<script>
import { defineComponent } from 'vue'
import { useRoute } from 'vue-router'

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
    const route = useRoute()
    const initialMarket = route.query?.Cpage || 'rakuten'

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

    const tableNameAmazon = [
      {
        label: $t('$logDate'),
        prop: 'date'
      },
      {
        label: $t('$hotShop_table14'),
        prop: 'salesFormatted'
      }
    ]

    return {
      tableName,
      tableNameAmazon,
      initialMarket
    }
  }
})
</script>
