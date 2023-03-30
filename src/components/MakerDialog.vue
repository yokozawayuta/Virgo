<template>
  <div id="dialog">
    <el-dialog v-model="showDialog" :title="markerObj.title" width="800px" :show-close="false">
      <a class="input-title">{{ $t('$stat_right_maker') }}</a>
      <el-select placeholder="请选择" v-model='marketName'></el-select>
      <div v-if="showSearch">
        <el-input placeholder="请选择" v-model='name' @input="getMakerList"></el-input>
        <el-radio-group>
          <el-radio v-for="item in makerList" :key="item.code" :label="item.market_title"></el-radio>
        </el-radio-group>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { $t } from 'src/boot/i18n'
import { defineComponent, reactive, toRefs } from 'vue'

export default defineComponent({
  name: 'MakerDialog',
  props: ['markerObj'],
  setup(prop, { emit }) {
    const state = reactive({
      showDialog: false,
      makerList: [],
      showSearch: false,
      name: '',
      title: $t('stat_item_title') + ':' + prop.markerObj.title
    })
    function openDialog() {
      state.showDialog = true
    }
    function getData() {
      state.makerList = []
      // getMakerList({ name: state.name }).then(res => {
      //   if (res.data.code === 20000) {
      //     state.makerList = res.data.data.list
      //   }
      // })
    }
    return {
      ...toRefs(state),
      openDialog,
      getData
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
    min-height: 47px;
    padding: 20px 15px;
    background: #ffffff;
    text-align: left;
  }
  :deep(.el-dialog__footer) {
    padding-top:0px;
  }
  :deep(.el-dialog__title) {
    font-size: 18px;
    color: black;
    font-weight: 500;
  }
  :deep(.el-dialog__headerbtn .el-dialog__close) {
    top: -13px;
    color: white;
  }
}
.input-title {
  color: #000000;
  font-size: 24px;
  cursor: pointer;
}
.input-title:hover{
  text-decoration: underline;
}
</style>
