<template>
  <ChartFrame>
    <template #title>
      <q-icon name="fas fa-list"></q-icon>
      リスト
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
        label: '日時',
        prop: 'date'
      },
      {
        label: '売上指数（千円）',
        prop: 'sales'
      },
      {
        label: 'ランク入り商品数',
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
