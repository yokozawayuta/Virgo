<template>
  <p>market</p>
  <el-select v-model="market">
    <el-option label="rakuten" value="rakuten" />
    <el-option label="yahoo" value="yahoo" />
    <el-option label="amazon" value="amazon" />
  </el-select>
  <p>type</p>
  <el-select v-model="type">
    <el-option label="pro" value="pro" />
    <el-option label="ent" value="ent" />
  </el-select>
  <div style="width: 285px">
  <LeftCondition v-model="condition" :type="type" :market="market"></LeftCondition>
  </div>

  <Tag></Tag>
  {{ condition }}
</template>
<script>
import LeftCondition from './LeftCondition'
import Tag from './Tag'
import { reactive, toRefs } from 'vue'
export default {
  name: 'index',
  components: {
    LeftCondition,
    Tag
  },
  setup() {
    const state = reactive({
      condition: {},
      market: 'rakuten',
      type: 'ent'
    })
    return {
      ...toRefs(state)
    }
  }
}
</script>
