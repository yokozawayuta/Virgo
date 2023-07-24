<template>
  <el-form ref="form" :model="state" v-bind="$attrs" class="formContent">
    <el-row v-for="(Row, index) in rowList" :key="index">
      <el-col
        v-for="Col in Row.colList"
        :key="Col.prop"
        :span="Col.col ? Col.col : 24"
      >
        <el-form-item prop="Col.prop" :label="Col.label">
          <NInput
            ref="inpurtRef"
            v-if="Col.type === 'Input'"
            v-model="state[Col.prop]"
            :disabled="Col.disabled"
            placeholder="清输入名字"
            @focus="handleValidate(state[Col.prop])"
          ></NInput>
          <NSelect
            ref="selectRef"
            v-if="Col.type === 'Select'"
            v-model="state[Col.prop]"
            :dataList="Col.dataList"
            :disabled="Col.disabled"
          ></NSelect>
          <NRadio
            ref="radioRef "
            v-if="Col.type === 'Radio'"
            v-model="state[Col.prop]"
            :dataList="Col.dataList"
          ></NRadio>
          <NDatePicker
            v-if="Col.type === 'DatePickRange'"
            v-model="state[Col.prop][0]"
            :clearable="false"
          ></NDatePicker>
          <span v-if="Col.type === 'DatePickRange'" class="b-margin10">〜</span>
          <NDatePicker
            v-if="Col.type === 'DatePickRange'"
            v-model="state[Col.prop][1]"
            :clearable="false"
          ></NDatePicker>
        </el-form-item>
      </el-col>
    </el-row>
    <el-button @click="search">{{ searchName }}</el-button>
  </el-form>
</template>
<script>
import { ref } from 'vue'

import { cloneDeep } from 'lodash'

import { $t } from 'src/boot/i18n'

import NDatePicker from 'src/components/form/NDatePicker.vue'
import NInput from 'src/components/form/NInput.vue'
import NRadio from 'src/components/form/NRadio.vue'

import NSelect from './NSelect.vue'

export default {
  name: 'Nform',
  components: { NRadio, NInput, NDatePicker, NSelect },
  props: {
    rowList: {
      // rowList :[{ colList: [{ label: '商品番号 ', prop: 'itemCode', type: 'Input', col: 12 }, { label: '商品名', prop: 'itemName', type: 'Input', col: 12 }] }],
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
    const selectRef = ref(null)
    const inpurtRef = ref(null)
    const radioRef = ref(null)
    state.value = cloneDeep(prop.data)
    function search() {
      emit('search', state.value)
    }
    function showError1(type, index, message) {
      if (type === 'Select') {
        selectRef.value[index].showError(message)
      } else if (type === 'Input') {
        inpurtRef.value[index].showError(message)
      } else if (type === 'Radio') {
        radioRef.value[index].showError(message)
      }
    }
    function handleValidate($event) {
      console.log($event)
    }
    return {
      showError1,
      state,
      selectRef,
      inpurtRef,
      radioRef,
      search,
      handleValidate
    }
  }
}
</script>

<style scoped lang="scss">
.el-form .el-select {
  width: 130px;
}

.el-form .el-input {
  width: 200px;
}

.formContent {
  :deep(.el-form-item__label) {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    padding: 0 2px 0 0;
  }

  .el-radio {
    margin-right: 10px;
  }
}

.b-margin10 {
  margin: 0 10px;
}
</style>
