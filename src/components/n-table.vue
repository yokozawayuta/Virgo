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
    <el-table-column type="selection" width="75" v-if="checkAll" label="xuanzhe"></el-table-column>
      <el-table-column v-for="(item,index) in tableName" :sortable='item.sortable || false'  :label="item.label" :prop="item.prop" :fixed="item.fixed" :min-width="item.width" align="center" :key="index">
        <template #header v-if="item?.needTitle">
          <span>{{ item.label }}
          <tooltip :msg="item.tooltip"></tooltip>
        </span>
        </template>
        <template #default="scope" v-if="item?.children.length <= 0 && item.render">
          <extend :render="item.render" :params="scope.row" :index="scope.$index"></extend>
        </template>
        <template v-if="item?.children?.length > 0" >
          <el-table-column  v-for="(items, index1) in item?.children" :sortable='items.sortable || false'  :key="index1" :label="items.label" :prop="items.prop" :fixed="items.fixed" :min-width="items.width" align="center">
            <template #header v-if="items?.needTitle">
              <tooltip :msg="items.tooltip"></tooltip>
            </template>
            <template #default="scope" v-if="items.render">
              <extend :render="items.render" :params="scope.row" :index="scope.$index"></extend>
            </template>
            <template #default="scope" v-else>
              <span>{{ scope.row[items.prop] }}</span>
            </template>
          </el-table-column>
        </template>
      </el-table-column>
  </el-table>
</template>
<script>
import extend from 'src/pages/noticeSetting/extend.vue'
import { cloneDeep } from 'lodash'
import { defineComponent, ref, watch } from 'vue'
import Tooltip from './Tooltip.vue'

export default defineComponent({
  components: { extend, Tooltip },
  props: {
    tableName: { // 列名称数组
      type: Array,
      default: () => []
    },
    tableData: { // 表格数据
      type: Array,
      default: () => []
    },
    selectData: { // 已经勾选的数据只要Id的数组 Id 根据你勾选需要返回的值作为Id
      type: Array,
      default: () => []
    },
    checkAll: { // 是否多选
      type: Boolean,
      default: true
    },
    defaultSort: { // 排序图标高亮 { prop: '', order: 'descending' || 'ascending'}
      type: Object,
      default: () => {}
    }
  },
  setup(prop, context) {
    const codeList = ref([])
    const TableRef = ref(null)
    codeList.value = cloneDeep(prop.selectData)
    // 排序
    function changeSort(row) {
      const param = {
        prop: row.prop,
        order: row.order
      }
      context.emit('changeSort', param)
    }
    if (prop.selectData.length > 0) {
      prop.selectData.forEach(item => {
        prop.tableData.forEach(items => {
          if (items.Id === item) {
            TableRef.value.toggleRowSelection(items, true)
          }
        })
      })
    }
    // 单选
    function selectHandle(val, row) {
      if (codeList.value.length > 0) {
        if (val.indexOf(row) > -1) { // 勾选
          codeList.value.push(row.Id)
        } else { // 取消勾选
          for (let i = 0; i < codeList.value.length; i++) {
            if (codeList.value[i] === row.Id) {
              codeList.value.splice(i, 1)
              i--
            }
          }
        }
      } else {
        if (row.Id) {
          codeList.value.push(row.Id)
        }
      }
      context.emit('checkSelect', codeList.value)
    }
    // 全选
    function selectAllHandle(val) {
      if (val.length > 0) { // 勾选
        prop.tableData.forEach(item => {
          let flag = false
          if (codeList.value.length > 0) {
            codeList.value.forEach(items => {
              if (items === item.Id) {
                flag = true
              }
            })
            if (!flag) {
              if (item.Id) {
                codeList.value.push(item.Id)
              }
            }
          } else {
            if (item.Id) {
              codeList.value.push(item.Id)
            }
          }
        })
      } else { // 取消勾选
        codeList.value = []
      }
      context.emit('checkSelect', codeList.value)
    }
    watch(
      () => prop.tableData,
      (newVal, oldVal) => {
        codeList.value = []
        prop.tableData.forEach(item => {
          if (item?.ischecked) {
            TableRef.value.toggleRowSelection(item, true)
            codeList.value.push(item.Id)
          }
        })
      },
      {
        deep: true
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
  font-size: 16px;
  margin-left: 5px;
  font-weight: bold;
  }
</style>
