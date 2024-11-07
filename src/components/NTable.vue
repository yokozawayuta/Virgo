<template>
  <div>
    <el-table
      :key="Math.random()"
      v-bind="$attrs"
      class="r-table"
      ref="TableRef"
      :empty-text="$t('$stat_no_data')"
      :data="tableData"
      v-stickyHeader="{ cancel: cancelSticky }"
      v-stickyScroller="{ cancel: cancelStickyScroller }"
      @sort-change="changeSort"
      :span-method="arraySpanMethod"
      :header-cell-style="headerMethod"
      @select="selectHandle"
      :default-sort="defaultSort"
      @select-all="selectAllHandle"
      :scrollbar-always-on="true"
    >
      <TableColumn
        v-for="item in columnList"
        :key="item"
        :Col="item"
      ></TableColumn>
      <template v-for="(index, name) in $slots" v-slot:[name]>
        <slot :name="name"></slot>
      </template>
    </el-table>
  </div>
</template>
<script>
import {
  defineComponent,
  nextTick,
  onUpdated,
  ref,
  watch,
  onMounted
} from 'vue'

import { cloneDeep } from 'lodash'

import TableColumn from './TableColumn.vue'
export default defineComponent({
  name: 'NTable',
  components: { TableColumn },
  props: {
    tableName: {
      // 列名称数组,每一项的width必传 可传项 label: 列的名称 prop, 显示的值 fixed,是否固定 render, 内容自定义 headerRender, 表头自定义 fitColumn 是否固定宽度, children: 子列数组 sortable 可排序列
      type: Array,
      default: () => []
    },
    tableData: {
      // 表格数据
      type: Array,
      default: () => []
    },
    multipleSelect: {
      // 是否需要分页多选
      type: Boolean,
      default: false
    },
    defaultSort: {
      // 默认排序图标高亮 { prop: '', order: 'descending' || 'ascending'}
      type: Object,
      default: () => {}
    },
    selectFunc: {
      type: Function
    },
    toggleRow: {
      default: false
    },
    arraySpanMethod: {
      type: Function
    },
    headerMethod: {
      type: Function
    },
    cancelSticky: {
      default: false
    },
    cancelStickyScroller: {
      default: false
    }
  },
  setup(prop, context) {
    const columnList = ref([])
    columnList.value = cloneDeep(prop.tableName)
    const TableRef = ref(null)
    // 保存选择的数据
    const codeList = ref([])
    // 排序
    function changeSort(row) {
      if (
        row.prop === prop.defaultSort.prop &&
        row.order === prop.defaultSort.order
      ) {
        return
      }
      const param = {
        prop: row.prop,
        order: row.order
      }
      context.emit('changeSort', cloneDeep(param))
    }
    // 单选
    function selectHandle(val, row) {
      if (val.indexOf(row) > -1) {
        // 选中
        if (!codeList.value.includes(row)) {
          codeList.value.push(row)
        }
      } else {
        // 取消勾选
        if (codeList.value.includes(row)) {
          codeList.value.splice(codeList.value.indexOf(row), 1)
        }
      }
      context.emit('checkSelect', codeList.value)
      console.log('selectHandle')
    }
    // 全选
    function selectAllHandle(val) {
      if (val.length > 0) {
        // 勾选上全选按钮
        prop.tableData.forEach((item) => {
          // 遍历表格数据
          if (!codeList.value.includes(item)) {
            codeList.value.push(item)
          }
        })
      } else {
        // 取消全选勾选
        prop.tableData.forEach((item) => {
          // 遍历表格数据
          if (codeList.value.includes(item)) {
            codeList.value.splice(codeList.value.indexOf(item), 1)
          }
        })
      }
      context.emit('checkSelect', codeList.value)
    }

    function getSelectionRows() {
      return TableRef.value.getSelectionRows()
    }
    function clearSelection() {
      TableRef.value.clearSelection()
    }
    function toggleAllSelection() {
      TableRef.value.toggleAllSelection()
    }
    // 页面渲染完在调用

    onUpdated(() => {
      nextTick(() => {
        console.log(clearSelection())
        if (prop.tableData.length > 0) {
          adjustColumnWidth()
          if (!prop.cancelStickyScroller) {
            TableRef.value.setScrollLeft(10000)
          }
        }
      })
    })
    // 深度有先扁平化数组
    function flatArr(data) {
      let arr = []
      data.forEach((item) => {
        if (item?.children?.length > 0) {
          arr = arr.concat(flatArr(item.children))
        } else {
          arr.push(item)
        }
      })
      return arr
    }
    // 递归遍历
    function recursion(Arr1, Arr) {
      Arr1.forEach((item) => {
        if (item?.children?.length > 0) {
          recursion(item?.children, Arr)
        } else {
          item.width = Arr.shift().width
        }
      })
    }
    // 表格列宽度自适应
    function adjustColumnWidth() {
      nextTick(() => {
        const colgroup = TableRef.value.$el.querySelector('colgroup')
        const colDefs = [...colgroup.querySelectorAll('col')]
        const nameList = flatArr(cloneDeep(prop.tableName))
        const columnFlatArr = flatArr(cloneDeep(columnList.value))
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
          const max = Math.max(
            ...widthList,
            nameList[index]?.minWidth
              ? nameList[index]?.minWidth
              : nameList[index]?.width
              ? nameList[index]?.width
              : 0
          )
          columnFlatArr[index].width = max
        })
        recursion(columnList.value, columnFlatArr)
        TableRef.value.doLayout()
        if (prop.defaultSort) {
          TableRef.value.sort(prop.defaultSort.prop, prop.defaultSort.order)
        }
      })
      // toggleRow()
    }
    // 默认勾选
    // function toggleRow() {
    //   if (!prop.multipleSelect) {
    //     codeList.value = []
    //   } else {
    //     prop.tableData.forEach((item) => {
    //       if (item.checked) {
    //         let flag = true
    //         codeList.value.forEach((items) => {
    //           if (prop.selectFunc(item, items)) {
    //             flag = false
    //           }
    //         })
    //         if (flag) {
    //           codeList.value.push(item)
    //         }
    //       }
    //     })
    //     codeList.value.forEach((item) => {
    //       prop.tableData.forEach((items) => {
    //         if (prop.selectFunc(item, items)) {
    //           nextTick(() => {
    //             TableRef.value.toggleRowSelection(items, true)
    //           })
    //         }
    //       })
    //     })
    //   }
    // }
    watch(
      () => prop.tableName,
      (newVal, oldVal) => {
        columnList.value = cloneDeep(prop.tableName)
      },
      {
        deep: true
      }
    )

    function scrollToTop() {
      TableRef.value.setScrollTop(0)
    }

    onMounted(() => {
      nextTick(() => {
        if (TableRef.value) {
          context.emit('tableRefReady', TableRef) // 親に孫のrefを渡す
          console.log(TableRef.value.selectHandle, 'Ntable')
          console.log(TableRef.value, 'table $el')
        }
        // context.emit('tableRefReady', TableRef)
        // // 親に孫の ref を渡す
        // console.log(TableRef.value.selectHandle, 'Ntable')
      })
    })

    return {
      TableRef,
      columnList,
      selectHandle,
      selectAllHandle,
      changeSort,
      clearSelection,
      toggleAllSelection,
      getSelectionRows,
      scrollToTop
    }
  }
})
</script>
<style lang="scss" scoped>
:deep(.el-table__header .el-table-column--selection .cell .el-checkbox::after) {
  color: #333;
  content: '選択';
  font-size: 14px;
  font-weight: bold;
  margin-left: 5px;
}

:deep(.displayNone) {
  display: none;
}

:deep(.el-table.r-table td:not(.leave-alone) .cell) {
  display: inline-block;
  overflow: auto;
  vertical-align: top;
  white-space: nowrap;
  width: auto;
}

:deep(.el-table.r-table .el-table__body-wrapper) {
  overflow-x: auto;
}

:deep(.el-table .el-scrollbar .is-horizontal .el-scrollbar__thumb) {
  height: 80%;
  // background: #116bdb;
  opacity: 0.3;
}

:deep(.el-table .el-scrollbar .is-horizontal) {
  height: 10px;
}
</style>
