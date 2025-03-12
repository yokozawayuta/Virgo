<template>
  <CommonFrame>
    <template #title>
      <div class="b-flex">
        <div>
          <font-awesome-icon :icon="['fas', 'fa-sliders-h']" class="b-mr-10" />
          {{ $t('$stat_show_category') }}
        </div>

        <div class="save-search-conditon-buttons" v-if="showSaveLoadButtons">
          <SaveLoadResetCondition
            :condition="condition"
            :saveDatas="saveDatas"
            :breadCrumb="breadCrumb"
            @saveCondition="saveCondition"
            @updateCondition="updateCondition"
            @updateSaveData="updateSaveData"
            @deleteSaveData="deleteSaveData"
            @loadSaveData="loadSaveData"
          />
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
    },
    condition: {
      type: Object,
      default: () => ({})
    },
    saveDatas: {
      type: Object
    },
    breadCrumb: {
      type: Object,
      default: () => ({})
    }
  },
  emits: [
    'onSearch',
    'onReset',
    'saveCondition',
    'updateCondition',
    'updateSaveData',
    'deleteSaveData',
    'loadSaveData'
  ],

  setup(props, { emit }) {
    const emitSearch = () => {
      emit('onSearch')
    }

    const emitReset = () => {
      emit('onReset')
    }

    const saveCondition = (name, description, categoryName) => {
      emit('saveCondition', name, description, categoryName)
    }

    const updateCondition = (saveData) => {
      emit('updateCondition', saveData)
    }

    const updateSaveData = (newData) => {
      emit('updateSaveData', newData)
    }

    const deleteSaveData = (index) => {
      emit('deleteSaveData', index)
    }

    const loadSaveData = (index) => {
      emit('loadSaveData', index)
    }

    return {
      emitSearch,
      emitReset,
      saveCondition,
      updateCondition,
      updateSaveData,
      deleteSaveData,
      loadSaveData
    }
  }
})
</script>
<style scoped>
.execute-search-buttons {
  gap: 10px;
  padding-bottom: 20px;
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
