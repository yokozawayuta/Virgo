<template>
  <p>market</p>
  <el-select v-model="market">
    <el-option label="rakuten" value="rakuten" />
    <el-option label="yahoo" value="yahoo" />
    <el-option label="amazon" value="amazon" />
  </el-select>
  <p>type</p>
  <el-select v-model="type">
    <el-option label="stat" value="stat" />
    <el-option label="ent" value="ent" />
    <el-option label="statSimple" value="statSimple" />
  </el-select>
  <LeftCondition v-model="condition" :type="type" :market="market"></LeftCondition>
  {{ condition }}
</template>
<script>
import LeftCondition from './LeftCondition'
import { reactive, toRefs } from 'vue'
export default {
  name: 'index',
  components: {
    LeftCondition
  },
  setup() {
    const state = reactive({
      condition: {},
      market: '',
      type: ''
    })
    return {
      ...toRefs(state)
    }
  }
}
</script>
