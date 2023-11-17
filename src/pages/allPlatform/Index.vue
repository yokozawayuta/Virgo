<template>
  <div class="main-content">
    <div class="left-content">
      <p class="category-search">
        <i class="fa fa-fw fa-search"></i>
        {{ $t('$stat_show_category') }}
      </p>
      <LeftCondition v-model="condition"></LeftCondition>
    </div>
    <div class="right-content">
      <div class="b-flex stat-tab-content">
        <div
          v-for="item in tabList"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab1(item.type, $event)"
        >
          <i :class="item.icon" class="b-mr-5"></i>
          {{ item.name }}
        </div>
      </div>
      <div class="tab-content" v-if="tabList.length > 0">
        <div class="mainBox">
          <div class="frame-title">
            <ConditionFrame icon="fas fa-sliders-h">
              详细表示条件
            </ConditionFrame>
          </div>
          <div>主要内容</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { reactive, toRefs } from 'vue'

import { $t } from 'src/boot/i18n'

import ConditionFrame from 'src/components/ConditionFrame'

import LeftCondition from './LeftCondition'
export default {
  name: 'Index',
  components: {
    LeftCondition,
    ConditionFrame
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
      tab: '1'
    })
    return {
      ...toRefs(state)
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
