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

      <div class="b-flex">
        <div
          v-for="item in tabList"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab(item.type, $event)"
        >
          <i :class="item.icon" class="b-mr-5"></i>
          {{ item.name }}
        </div>
      </div>
      <div class="tab-contents" v-if="tabList.length > 0">
        <div class="mainBox">
          <ScaleIndex
            v-model="condition"
            v-if="tab === '1'"
            ref="rightRef"
          ></ScaleIndex>
          <HotProductIndex
            v-model="condition"
            v-else-if="tab === '2'"
            ref="rightRef"
          ></HotProductIndex>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive, toRefs, nextTick } from 'vue'

import LeftCondition from './LeftCondition'
import HotProductIndex from './hotProduct/Index'
import ScaleIndex from './scale/Index'

import { $t } from '@/boot/i18n'
import BannerLayout from '@/layouts/BannerLayout.vue'

export default {
  name: 'Index',
  components: {
    LeftCondition,
    BannerLayout,
    ScaleIndex,
    HotProductIndex
  },
  setup() {
    const state = reactive({
      condition: {},
      tabList: [
        {
          type: '1',
          name: $t('$stat_shopScale'),
          icon: 'far fa-dot-circle'
        },
        {
          type: '2',
          name: $t('$stat_hot_item'),
          icon: 'far fa-hdd'
        }
      ],
      tab: '1',
      rightRef: null
    })

    function switchTab(value) {
      state.tab = value
      handleInit()
    }

    function handleInit() {
      nextTick(() => {
        state.rightRef.search()
      })
    }
    return {
      ...toRefs(state),
      switchTab,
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
