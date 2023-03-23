<template>
  <div class="title">
    <i class="fas fa-sliders-h"></i>
    <span>{{ $t('$condition') }}</span>
  </div>
  <div class="search">
    <Nform ref="NformRef" :rowList="rowList" :data="data" v-bind="$attrs" @search="search"></Nform>
  </div>
</template>
<script>
import { defineComponent, ref } from 'vue'
import Nform from 'src/components/form/Nform.vue'
export default defineComponent({
  name: 'ShopCondition',
  components: { Nform },
  props: {
    rowList: {
      type: Array,
      default: () => []
    },
    data: {
      type: Object,
      default: () => {}
    }
  },
  setup(prop, { emit }) {
    const NformRef = ref(null)
    function search(param) {
      emit('callback', param)
    }
    function showError1(type, index, message) {
      NformRef.value.showError1(type, index, message)
    }
    return {
      NformRef,
      search,
      showError1
    }
  }
})
</script>
<style scoped lang="scss">
.title {
  color: #777777;
  font-size: 18px;
  margin: 20px 0;
  span {
    margin-left: 8px;
    width: 100%;
    height: 500px;
  }
}
.search{
  margin: 0 15px;
  padding: 15px;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.08) inset;
  border: solid 1px #eee;
  height: 400px;
}
</style>
