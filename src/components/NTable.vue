<template>
  <el-table
    v-bind="$attrs"
    class="r-table"
    ref = 'TableRef'
    :data="tableData"
    :cell-style="top"
    v-stickyHeader
    @sort-change='changeSort'
    @select="selectHandle"
    :default-sort="defaultSort"
    @select-all="selectAllHandle">
      <TableColumn  v-for="(item, index) in nameList" :key="index" :Col="item"></TableColumn>
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
  </el-table>
</template>
<script>
import { cloneDeep } from 'lodash'
import TableColumn from './TableColumn.vue'
import { defineComponent, nextTick, onUpdated, ref, watch } from 'vue'
export default defineComponent({
  name: 'NTable',
  components: { TableColumn },
  props: {
    tableName: { // 列名称数组,每一项的width必传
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
    const nameList = ref([])
    nameList.value = cloneDeep(prop.tableName)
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
    onUpdated(() => {
      adjustColumnWidth()
    })
    // 递归扁平化
    function flatArr(data) {
      let arr = []
      data.forEach(item => {
        if (item?.children?.length > 0) {
          arr = arr.concat(flatArr(item.children))
        } else {
          arr.push(item)
        }
      })
      return arr
    }
    // 递归遍历
    function digui(arr1, arr) {
      arr1.forEach(item => {
        if (item?.children?.length > 0) {
          digui(item?.children, arr)
        } else {
          item.width = arr.shift().width
        }
      })
    }
    function adjustColumnWidth() {
      const colgroup = TableRef.value.$el.querySelector('colgroup')
      const colDefs = [...colgroup.querySelectorAll('col')]
      const arr1 = flatArr(cloneDeep(prop.tableName))
      const arr = flatArr(cloneDeep(nameList.value))
      colDefs.forEach((col, index) => {
        const clsName = col.getAttribute('name')
        const cells = [
          ...TableRef.value.$el.querySelectorAll(`td.${clsName}`)
        ]
        if (cells[0]?.classList?.contains?.('leave-alone')) {
          return
        }
        const widthList = cells.map((el) => {
          return el.querySelector('.cell')?.getBoundingClientRect().width || 0
        })
        const max = Math.max(...widthList, arr1[index]?.width ? arr1[index]?.width : 0)
        arr[index].width = max
      })
      digui(nameList.value, arr)
      TableRef.value.doLayout()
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
    watch(
      () => prop.tableName,
      (newVal, oldVal) => {
        nameList.value = cloneDeep(prop.tableName)
      },
      {
        deep: true
      }
    )
    return {
      TableRef,
      nameList,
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
:deep(.displayNone){
  display: none;
}
:deep(.el-table.r-table td:not(.leave-alone) .cell) {
  display: inline-block;
  white-space: nowrap;
  width: auto;
  overflow: auto;
}

:deep(.el-table.r-table .el-table__body-wrapper) {
  overflow-x: auto;
}
</style>
