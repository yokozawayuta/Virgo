<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="showDialog"
      :title="markerObj.maker_title"
      width="800px"
      :show-close="true"
    >
      <div class="select-content">
        <a class="input-title">{{ $t('$stat_right_maker') }}</a>
        <el-select
          v-model="selectData"
          placeholder="请选择"
          :popper-append-to-body="false"
          popper-class="option"
        >
          <template v-slot:empty>
            <div class="searchDiv">
              <el-input
                placeholder="请输入"
                v-model="name"
                @input="getData"
              ></el-input>
            </div>
            <el-option
              v-for="item in makerList"
              :key="item.code"
              :label="item.maker_nm"
              :value="item.maker_cd"
            >
              <el-radio
                :label="item.maker_cd"
                :value="item"
                v-model="selectData"
              >
                {{ item.maker_nm }}
              </el-radio>
            </el-option>
          </template>
        </el-select>
      </div>
    </el-dialog-v2>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'

import { searchMaker } from 'src/api/stat'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  name: 'MakerDialog',
  props: ['markerObj'],
  setup(prop, { emit }) {
    const state = reactive({
      showDialog: false,
      selectData: '',
      makerList: [],
      name: '',
      title: $t('$stat_item_title') + ':' + prop.markerObj.title
    })
    function openDialog() {
      state.showDialog = true
    }
    function getData() {
      state.makerList = []
      searchMaker({ keyword: state.name }).then((res) => {
        if (res.data.code === 20000) {
          state.makerList = res.data.data.list
        }
      })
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
  :deep(.el-dialog) {
    min-height: 600px;
  }

  :deep(.el-dialog__body) {
    margin: 10px;
    padding: 0;
    z-index: 999;
  }

  :deep(.el-dialog__header) {
    background: #fff;
    min-height: 100px;
    padding: 20px 15px;
    text-align: left;
  }

  :deep(.el-dialog__footer) {
    padding-top: 0;
  }

  :deep(.el-dialog__title) {
    color: black;
    font-size: 18px;
    font-weight: 500;
  }

  :deep(.el-dialog__headerbtn .el-dialog__close) {
    color: white;
    top: -13px;
  }
}

.input-title {
  color: #000;
  cursor: pointer;
  font-size: 24px;
  margin: 20px 0 10px;
  width: 100%;
}

.input-title:hover {
  text-decoration: underline;
}

.select-content {
  align-items: flex-start;
  display: flex;
  flex-flow: column;
  justify-content: flex-start;
}

:deep(.el-select) {
  width: 100%;
}

li {
  list-style: none;
}
</style>
