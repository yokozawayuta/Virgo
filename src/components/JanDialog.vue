<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="showDialog"
      :title="$t('$stat_item_history')"
      width="700px"
      :show-close="false"
    >
      <NTable :tableName="tableName" :tableData="tableData" border stripe>
        <template #empty>
          <span>{{ $t('$stat_add_item_title19') }}</span>
        </template>
      </NTable>
    </el-dialog-v2>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'

import { getJanInfo } from 'src/api/stat'
import { $t } from 'src/boot/i18n'

import NTable from './NTable.vue'

export default defineComponent({
  name: 'JanDialog',
  components: { NTable },
  setup(prop, { emit }) {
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
          prop: 'name'
        }
      ],
      tableData: []
    })
    function openDialog(jan) {
      state.showDialog = true
      state.tableData = []
      getData(jan)
    }
    function getData(JAN) {
      getJanInfo({ jan: JAN }).then((res) => {
        if (res.data.code === 20000) {
          state.tableData = res.data.data.list
        }
      })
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
    padding: 5px;
    z-index: 999;
  }

  :deep(.el-dialog__header) {
    background: #3346ba;
    color: white;
    height: 47px;
    margin-right: 0;
    padding: 8px 8px 8px 16px;
    text-align: center;
  }

  :deep(.el-dialog__footer) {
    padding-top: 0;
  }

  :deep(.el-dialog__title) {
    color: white;
    font-size: 18px;
    font-weight: 500;
  }

  :deep(.el-dialog__headerbtn .el-dialog__close) {
    color: white;
    top: -13px;
  }
}
</style>
