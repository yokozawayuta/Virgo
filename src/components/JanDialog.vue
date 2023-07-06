<template>
  <div id="dialog">
    <el-dialog
      v-model="showDialog"
      :title="$t('$stat_item_history')"
      width="700px"
      :show-close="false"
    >
      <NTable
        :tableName="tableName"
        :tableData="tableData"
        border
        stripe
      ></NTable>
    </el-dialog>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'

import { $t } from 'src/boot/i18n'

import NTable from './NTable.vue'

export default defineComponent({
  name: 'JanDialog',
  components: { NTable },
  setup() {
    const state = reactive({
      showDialog: false,
      tableName: [
        {
          label: $t('$stat_day'),
          width: 80,
          prop: 'date'
        },
        {
          label: $t('$stat_JAN'),
          width: 160,
          prop: 'jan',
          fitColumn: true
        },
        {
          label: $t('$stat_item_name'),
          width: 'auto',
          minWidth: 250,
          prop: 'title'
        }
      ],
      tableData: [
        {
          date: '202103',
          jan: 654132364,
          title: '时间很多地方看看'
        },
        {
          date: '202103',
          jan: 654132364,
          title: '时间很多地方看看'
        },
        {
          date: '202103',
          jan: 654132364,
          title: '时间很多地方看看'
        }
      ]
    })
    function openDialog() {
      state.showDialog = true
    }
    return {
      ...toRefs(state),
      openDialog
    }
  }
})
</script>
<style lang="scss" scoped>
#dialog {
  :deep(.el-dialog__body) {
    z-index: 999;
    padding: 5px;
  }
  :deep(.el-dialog__header) {
    height: 47px;
    padding: 8px 8px 8px 16px;
    background: #3346ba;
    margin-right: 0;
    color: white;
    text-align: center;
  }
  :deep(.el-dialog__footer) {
    padding-top: 0px;
  }
  :deep(.el-dialog__title) {
    font-size: 18px;
    color: white;
    font-weight: 500;
  }
  :deep(.el-dialog__headerbtn .el-dialog__close) {
    top: -13px;
    color: white;
  }
}
</style>
