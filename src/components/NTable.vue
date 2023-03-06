<template>
  <el-table
    v-bind="$attrs"
    ref = 'TableRef'
    :data="tableData"
    :cell-style="top"
    v-stickyHeader
    @sort-change='changeSort'
    @select="selectHandle"
    :default-sort="defaultSort"
    @select-all="selectAllHandle">
      <el-table-column v-for="(item,index) in tableName" :sortable='item?.sortable || false'  :label="item?.label" :prop="item?.prop" :fixed="item?.fixed" :width="item?.width" :resizable="false" align="center" :key="index" :type="item?.type">
        <template #header v-if="item?.headerRender">
          <Extend :render="item?.headerRender"></Extend>
        </template>
        <template #default="scope" v-if="item?.children?.length <= 0">
          <Extend :render="item?.render" :params="scope.row" :index="scope.$index" v-if="item?.render"></Extend>
          <div v-else :class="item.fitColumn ? 'fitColumn' : ''">{{ scope.row[item.prop] }}</div>
        </template>
        <template v-if="item?.children?.length > 0">
          <el-table-column  v-for="(items, index1) in item?.children" :sortable='items?.sortable || false'  :key="index1" :label="items?.label" :prop="items?.prop" :fixed="items?.fixed" :min-width="items?.width" :resizable="false" align="center" :type="item?.type">
            <template #header v-if="items?.headerRender">
              <Extend :render="items.headerRender"></Extend>
            </template>
            <template #default="scope" v-if="items?.children?.length <= 0 && items.render">
              <Extend :render="items.render" :params="scope.row" :index="scope.$index"></Extend>
            </template>
            <template v-if="items?.children?.length > 0">
              <el-table-column  v-for="(item1, index1) in items?.children" :sortable='item1.sortable || false'  :key="index1" :label="item1.label" :prop="item1.prop" :fixed="item1.fixed" :min-width="item1.width" :resizable="false" align="center" :type="item?.type">
                <template #header v-if="item1?.headerRender">
                  <Extend :render="item1.headerRender"></Extend>
                </template>
                <template #default="scope" v-if="item1?.children?.length <= 0 && item1.render">
                  <Extend :render="item1?.render" :params="scope.row" :index="scope.$index"></Extend>
                </template>
                <template #default="scope" v-else>
                  <span>{{ scope.row[item1.prop] }}</span>
                </template>
              </el-table-column>
            </template>
          </el-table-column>
        </template>
      </el-table-column>
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
  </el-table>
</template>
<script>
import Extend from 'src/components/Extend.vue'
import { defineComponent, nextTick, ref, watch } from 'vue'

export default defineComponent({
  name: 'NTable',
  components: { Extend },
  props: {
    tableName: { // 列名称数组
      type: Array,
      default: () => []
    },
    tableData: { // 表格数据
      type: Array,
      default: () => []
    },
    multipleSelect: { // 是否需要分页多选
      type: Boolean,
      default: true
    },
    defaultSort: { // 默认排序图标高亮 { prop: '', order: 'descending' || 'ascending'}
      type: Object,
      default: () => {}
    }
  },
  setup(prop, context) {
    const TableRef = ref(null)
    // 保存选择的数据
    const codeList = ref([])
    // 排序
    function changeSort(row) {
      const param = {
        prop: row.prop,
        order: row.order
      }
      context.emit('changeSort', param)
    }
    // 单选
    function selectHandle(val, row) {
      if (val.indexOf(row) > -1) { // 选中
        if (!codeList.value.includes(row)) {
          codeList.value.push(row)
        }
      } else { // 取消勾选
        if (codeList.value.includes(row)) {
          codeList.value.splice(codeList.value.indexOf(row), 1)
        }
      }
      context.emit('checkSelect', codeList.value)
    }
    // 全选
    function selectAllHandle(val) {
      if (val.length > 0) { // 勾选上全选按钮
        prop.tableData.forEach(item => { // 遍历表格数据
          if (!codeList.value.includes(item)) {
            codeList.value.push(item)
          }
        })
      } else { // 取消全选勾选
        prop.tableData.forEach(item => { // 遍历表格数据
          if (codeList.value.includes(item)) {
            codeList.value.splice(codeList.value.indexOf(item), 1)
          }
        })
      }
      context.emit('checkSelect', codeList.value)
    }
    watch(
      () => prop.tableData,
      (newVal, oldVal) => {
        if (!prop.multipleSelect) {
          codeList.value = []
        }
        newVal.forEach(item => {
          if (item.checked) {
            if (!codeList.value.includes(item)) {
              codeList.value.push(item)
            }
          }
        })
        codeList.value.forEach(item => {
          if (newVal.includes(item)) {
            nextTick(() => {
              TableRef.value.toggleRowSelection(item, true)
            })
          }
        })
      },
      {
        deep: true
        // immediate: true
      }
    )
    return {
      TableRef,
      selectHandle,
      selectAllHandle,
      changeSort
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table__header .el-table-column--selection .cell .el-checkbox:after) {
  color: #333;
  content: "選択";
  font-size: 14px;
  margin-left: 5px;
  font-weight: bold;
  }
  .fitColumn{
    white-space: nowrap
  }
  :deep(.displayNone){
    display: none;
  }
</style>
