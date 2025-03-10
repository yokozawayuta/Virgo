<template>
  <div v-if="!hideTitle" class="title">
    <q-icon :name="icon"></q-icon>
    <span>{{ $t('$condition') }}</span>
    <div class="btn">
      <slot name="extra-button"></slot>
    </div>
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
    },
    hideTitle: {
      type: Boolean,
      default: false
    }
  },
  setup() {}
})
</script>
<style lang="scss" scoped>
.title {
  align-items:center ;
  color: #777;
  display: flex;
  flex-flow: row nowrap;
  font-size: 18px;
  margin: 10px 0;

  i{
    font-size: 16px;
  }

  span {
    margin-left: 8px;
  }

  .btn {
    margin-left: 10px;
  }
}

.main {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  margin: 0 10px;
  // width: 100%;
  padding: 15px;
}
</style>
