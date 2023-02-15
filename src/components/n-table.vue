<template>
  <el-table>
    <el-table-column type="selection" width="75" v-if="checkAll" label="xuanzhe">
    </el-table-column>
    <el-table-column v-for="(item,index) in tableName" :key="index" :label="item.label" :prop="item.prop" :fixed="item.fixed" :min-width="item.width" align="center">
      <el-table-column v-for="(items, index1) in item?.children" :key="index1" :label="items.label" :prop="items.prop" :fixed="items.fixed" :min-width="items.width" align="center">
        <template #header v-if="items?.needHeader">
          <span>{{ items.label }}</span>
        </template>
        <template #default="scope">
          <span>{{ scope.row[items.prop] }}</span>
        </template>
      </el-table-column>
      <template v-if="item?.needTitle" #header>
        <span>{{ item.label }}
          <tooltip
                msg="楽天のランキング順位、レビュー数、価格、トレンドから算出した直近の売上推定値です。"
              ></tooltip>
        </span>
      </template>
      <!-- <template #default="scope">
        <span>{{ scope.row[item.prop] }}</span>
      </template> -->
    </el-table-column>
  </el-table>
</template>
<script>
import { defineComponent } from 'vue'
import Tooltip from './Tooltip.vue'

export default defineComponent({
  components: { Tooltip },
  props: {
    tableName: { // 列名称数组
      type: Array,
      default: () => []
    },
    tableData: { // 表格数据
      type: Array,
      default: () => []
    },
    selectData: { // 已经勾选得数据，主要用来分页多选，或者默认勾选
      type: Array,
      default: () => []
    },
    checkAll: { // 是否多选
      type: Boolean,
      default: true
    }
  },
  setup(prop, { emit }) {
    console.log(prop.tableName)
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table__header .el-table-column--selection .cell .el-checkbox:after) {
  color: #333;
  content: "選択";
  font-size: 16px;
  margin-left: 5px;
  font-weight: bold;
  }
</style>
