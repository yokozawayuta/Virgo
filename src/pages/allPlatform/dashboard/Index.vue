<template>
  <div class="main-content">
    <div class="left-content">
      <p class="category-search">
        <i class="fa fa-fw fa-search"></i>
        {{ $t('$stat_show_category') }}
      </p>
      <LeftCondition
        v-model="condition"
        @initFinish="handleInit"
        @search="handleInit"
      ></LeftCondition>
    </div>
    <div class="right-content">
      <BannerLayout />

      <div class="tab-contents">
        <div class="mainBox">
          <TopIndex v-model="condition" ref="rightRef"></TopIndex>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive, toRefs, nextTick } from 'vue'

import LeftCondition from './LeftCondition'
import TopIndex from './TopIndex'

import BannerLayout from '@/layouts/BannerLayout.vue'

export default {
  name: 'Index',
  components: {
    LeftCondition,
    BannerLayout,
    TopIndex
  },
  setup() {
    const state = reactive({
      condition: {},

      rightRef: null
    })

    function handleInit() {
      nextTick(() => {
        state.rightRef.search()
      })
    }
    return {
      ...toRefs(state),

      handleInit
    }
  }
}
</script>
<style scoped lang="scss">
.tab-content {
  background: #fff;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  min-height: 666px;
  padding: 20px 10px 60px;
}
</style>
