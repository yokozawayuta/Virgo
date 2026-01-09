<template>
  <div class="title">
    <q-icon name="fas fa-tachometer-alt"></q-icon>
    <span>{{ $t('$result') }}</span>
    <span>
      <slot name="comparison"></slot>
    </span>
  </div>
  <div v-loading2="loading" class="main">
    <slot></slot>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
export default defineComponent({
  name: 'ResultFrame',
  props: {
    loading: {
      default: false
    }
  }
})
</script>
<style lang="scss" scoped>
.title {
  color: #777;
  font-size: 18px;
  margin: 10px 0 10px 1px;

  span {
    margin-left: 8px;
  }
}
</style>
