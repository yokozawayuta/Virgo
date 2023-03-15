<template>
  <el-form ref="form" :model="state" v-bind="$attrs" class="formContent">
    <el-form-item
    v-for="item in formList"
    :key = item.prop
    :prop="item.prop"
    :label="item.label"
    >
    <el-input v-if="item.type === 'Input'"  v-model="state[item.prop]" :placeholder="item.placeholder" :disabled="item.disabled" ></el-input>
    <el-select v-if="item.type === 'Select'" v-model="state[item.prop]" :disabled="item.disabled" >
      <el-option v-for="items in item.dataList" :key="items.value" :label="items.label" :value="items.value" ></el-option>
    </el-select>
    </el-form-item>
    <el-button @click="search">chaxun</el-button>
  </el-form>
</template>
<script>
import { ref } from 'vue'
import { cloneDeep } from 'lodash'

export default {
  name: 'Nform',
  props: {
    formList: {
      type: Array,
      default: () => []
    },
    data: {
      type: Object,
      default: () => {}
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
}
</style>
