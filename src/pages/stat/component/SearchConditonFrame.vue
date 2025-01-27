<template>
  <CommonFrame>
    <template #title>
      <div class="b-flex">
        <div>
          <font-awesome-icon :icon="['fas', 'fa-sliders-h']" class="b-mr-10" />
          {{ $t('$stat_show_category') }}
        </div>
        <div class="save-search-conditon-buttons">
          <SaveLoadResetCondition></SaveLoadResetCondition>
        </div>
      </div>
    </template>
    <template #content>
      <slot />
      <div class="b-flex-center execute-search-buttons">
        <NButton colorType="white">{{ $t('$stat_reset') }}</NButton>
        <NButton>{{ $t('$stat_search') }}</NButton>
      </div>
    </template>
  </CommonFrame>
</template>

<script>
import { defineComponent } from 'vue'

import CommonFrame from 'src/components/CommonFrame.vue'
import NButton from 'src/components/NButton.vue'

import SaveLoadResetCondition from '@/components/pages/stat/ent/SaveLoadResetCondition.vue'
export default defineComponent({
  inheritAttrs: false,
  name: 'SearchConditonFrame',
  components: {
    CommonFrame,
    NButton,
    SaveLoadResetCondition
  }
})
</script>
<style scoped>
.execute-search-buttons {
  gap: 10px;
  padding: 10px 0 20px 0;
}
.save-search-conditon-buttons {
  margin-left: 20px;
  display: flex;
  align-items: center;
}
</style>
