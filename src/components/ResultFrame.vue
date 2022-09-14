<template>
  <div class="title">
    <q-icon name="fas fa-tachometer-alt"></q-icon>
    <span>{{$t('$condition')}}</span>
  </div>
  <div>
  <slot></slot>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'ConditionFrame',
  setup() {}
})
</script>
<style lang="scss" scoped>
 .title{
    color: #777777;
    font-size:18px;
    margin:20px 0;
    span{
        margin-left:8px;
    }
 }
</style>
