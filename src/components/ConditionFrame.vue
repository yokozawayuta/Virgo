<template>
  <div class="title">
    <q-icon :name="icon"></q-icon>
    <span>{{ $t('$condition') }}</span>
  </div>
  <div class="main">
    <slot></slot>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'ConditionFrame',
  props: {
    icon: {
      default: 'fas fa-search'
    }
  },
  setup() {}
})
</script>
<style lang="scss" scoped>
.title {
  color: #777777;
  font-size: 18px;
  margin: 10px 0 10px 0;
  display: flex;
  flex-flow: row nowrap;
  align-items:center ;
  i{
    font-size: 16px;
  }
  span {
    margin-left: 8px;
  }
}
.main {
  // width: 100%;
  padding: 15px;
  background-color: #fafafa;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  border: solid 1px #eee;
  border-radius: 4px;
  margin: 0 10px;
}
</style>
