<template>
  <CommonFrame>
    <template #title>
      <div class="b-flex">
        <div>
          <font-awesome-icon :icon="['fas', 'fa-sliders-h']" class="b-mr-10" />
          {{ $t('$stat_show_category') }}
        </div>
        <div class="save-search-conditon-buttons" v-if="showSaveLoadButtons">
          <SaveLoadResetCondition></SaveLoadResetCondition>
        </div>
      </div>
    </template>
    <template #content>
      <div class="main-wrapper"><slot /></div>
      <div class="b-flex-center execute-search-buttons">
        <NButton @click="emitReset" colorType="white">
          {{ $t('$stat_reset') }}
        </NButton>
        <NButton @click="emitSearch">{{ $t('$stat_search') }}</NButton>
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
  },
  props: {
    showSaveLoadButtons: {
      type: Boolean,
      default: false
    }
  },
  emits: ['onSearch', 'onReset'],

  setup(props, { emit }) {
    const emitSearch = () => {
      emit('onSearch')
    }

    const emitReset = () => {
      emit('onReset')
    }

    return {
      emitSearch,
      emitReset
    }
  }
})
</script>
<style scoped>
.execute-search-buttons {
  gap: 10px;
  padding: 10px 0 20px;
}

.save-search-conditon-buttons {
  align-items: center;
  display: flex;
  margin-left: 20px;
}

.main-wrapper {
  padding: 20px 20px 0;
}
</style>
