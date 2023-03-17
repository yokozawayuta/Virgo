<template>
  <el-form ref="form" :model="state" v-bind="$attrs" class="formContent">
    <el-row  v-for="(Row, index) in rowList" :key="index">
      <el-col  v-for="Col in Row.colList" :key="Col.prop" :span="Col.col">
        <el-form-item prop="Col.prop" :label="Col.label">
          <el-input v-if="Col.type === 'Input'"  v-model="state[Col.prop]" :placeholder="Col.placeholder" :disabled="Col.disabled" ></el-input>
          <el-select v-if="Col.type === 'Select'" v-model="state[Col.prop]" :disabled="Col.disabled" >
            <el-option v-for="item in Col.dataList" :key="item.value" :label="item.label" :value="item.value" ></el-option>
          </el-select>
          <el-radio-group v-if="Col.type === 'Radio'" v-model="state[Col.prop]" :disabled="Col.disabled">
            <el-radio v-for="items in Col.dataList" :key="items.value" :label="items.value">{{items.label}}</el-radio>
          </el-radio-group>
          <el-radio-group v-if="Col.type === 'DatePick'" v-model="state[Col.prop]" :disabled="Col.disabled">
            <el-radio v-for="items in Col.dataList" :key="items.value" :label="items.value">{{items.label}}</el-radio>
          </el-radio-group>
          <el-date-picker
            v-if="Col.type === 'DatePickRange'"
            v-model="state[Col.prop][0]"
            type="date"
            :clearable="false"
            :placeholder="Col.placeholder"
            :disabled-date="disabledDate"
            :shortcuts="shortcuts"
          >
          </el-date-picker>
          <span  v-if="Col.type === 'DatePickRange'">〜</span>
          <el-date-picker
            v-if="Col.type === 'DatePickRange'"
            v-model="state[Col.prop][1]"
            :clearable="false"
            type="date"
            :placeholder="Col.placeholder"
            :disabled-date="disabledDate"
            :shortcuts="shortcuts"
          >
          </el-date-picker>
        </el-form-item>
      </el-col>
    </el-row>
    <el-button @click="search">{{searchName}}</el-button>
  </el-form>
</template>
<script>
import { ref } from 'vue'
import { cloneDeep } from 'lodash'
import { $t } from 'src/boot/i18n'

export default {
  name: 'Nform',
  props: {
    rowList: {
      type: Array,
      default: () => []
    },
    data: {
      type: Object,
      default: () => {}
    },
    searchName: {
      type: String,
      default: $t('$search')
    }
  },
  setup(prop, { emit }) {
    const state = ref({})
    state.value = cloneDeep(prop.data)
    function search() {
      emit('search', state.value)
    }
    return {
      state,
      search
    }
  }
}
</script>

<style scoped lang="scss">
.formContent {
  .el-input {
    width: 200px;
  }
  :deep(.el-select .el-input__inner) {
    max-width: 70px;
  }
  :deep(.el-form-item__label){
    padding: 0 2px 0 0 ;
    font-size: 14px;
    color: #333;
    font-weight: bold;
  }
  .el-radio{
    margin-right: 10px;
  }
  :deep(.el-date-editor) {
    position: relative;
    width: 148px;
    padding: 0px ;
    .el-input__prefix {
      display: none;
    }
    .el-input__wrapper{
      padding: 0 0px 0 12px
    }
    .el-input__inner{

    }
    .el-input__suffix::before{
      content: '';
      background: url('src/assets/img/datepicker-icon.png') no-repeat;
      background-size: 32px 31px;
      padding-right: 33px;
    }
  }
}
</style>
