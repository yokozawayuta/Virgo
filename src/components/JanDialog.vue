<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="showDialog"
      :title="$t('$stat_item_history')"
      width="700px"
      modal-class="nint-dialog"
    >
      <NTable
        :tableName="tableName"
        :tableData="tableData"
        border
        stripe
        v-loading2="loading"
      >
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
      loading: true,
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
      state.loading = true
      getJanInfo({ jan: JAN })
        .then((res) => {
          if (res.data.code === 20000) {
            state.tableData = res.data.data.list
          }
        })
        .finally(() => {
          state.loading = false
        })
    }
    return {
      ...toRefs(state),
      openDialog
    }
  }
})
</script>
<style lang="scss" scoped></style>
