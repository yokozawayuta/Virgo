<template>
  <ChartFrame>
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      {{ $t('$trend_table6') }}
    </template>
    <template #content>
      <div class="table-content" v-loading="isLoading">
        <NTable
          :tableName="tableName"
          :tableData="resultState"
          :multipleSelect="false"
          border
          stripe
        ></NTable>
      </div>
    </template>
  </ChartFrame>
</template>
<script>
import { defineComponent } from 'vue'
import { $t } from 'src/boot/i18n'
import ChartFrame from 'src/components/ChartFrame'
import NTable from 'src/components/NTable.vue'
export default defineComponent({
  name: 'trackItemList',
  components: {
    ChartFrame,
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
        prop: 'sales'
      },
      {
        label: $t('$hotShop_table24'),
        prop: 'hot_item_num'
      }
    ]

    return {
      tableName
    }
  }
})
</script>
<style lang="scss" scoped>
</style>
