<template>
  <div id="dialog">
    <el-dialog v-model="showDialog" :title="markerObj.maker_title" width="800px" :show-close="false">
      <div class="select-content">
        <a class="input-title">{{ $t('$stat_right_maker') }}</a>
        <el-select v-model="selectData" placeholder="请选择" :popper-append-to-body="false" popper-class="option">
          <div class="searchDiv">
            <el-input
              placeholder="请输入"
              v-model="searchTxt">
            </el-input>
          </div>
          <el-option
            v-for="item in makerList"
            :key="item.code"
            :label="item.market_title"
            :value="item.code">
            <el-radio :label="item.market_title" :value="item.code"></el-radio>
          </el-option>
        </el-select>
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
  :deep(.el-dialog){
    min-height: 600px;
  }
  :deep(.el-dialog__body) {
    z-index: 999;
    margin:10px;
    padding: 0;
  }
  :deep(.el-dialog__header) {
    min-height: 100px;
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
  width: 100%;
  font-size: 24px;
  cursor: pointer;
  margin: 20px 0 10px 0;
}
.input-title:hover{
  text-decoration: underline;
}
.select-content{
  display: flex;
  flex-flow: column;
  align-items: flex-start;
  justify-content: flex-start;
}
:deep(.el-select) {
  width: 100%;
}
</style>
