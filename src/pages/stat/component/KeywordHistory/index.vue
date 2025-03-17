<template>
  <div v-if="keywordList.length > 0">
    <div class="label-bottom-margin">
      <label class="bold">
        {{ $t('$stat_key_search_history') }}
      </label>
    </div>
    <div class="key-content">
      <KeywordList
        :keywordList="limitedKeywordList"
        @onClickKeywordHistory="handleClickKeywordHistory"
        @onDeleteKeywordHistory="handleDeleteKeywordHistory"
      />
    </div>
    <div class="text-align-right">
      <button
        class="blue-text-button"
        v-if="keywordList.length > maxKeywordHistoryToShow"
        @click="showMoreDialog = true"
      >
        ...さらに表示する
      </button>
    </div>
    <el-dialog-v2
      v-model="showMoreDialog"
      :title="$t('$stat_key_search_history')"
    >
      <div class="key-content">
        <KeywordList
          :keywordList="keywordList"
          @onClickKeywordHistory="handleClickKeywordHistory"
          @onDeleteKeywordHistory="handleDeleteKeywordHistory"
        />
      </div>
    </el-dialog-v2>
  </div>
</template>
<script>
import { ref, computed } from 'vue'

import KeywordList from './KeywordList.vue'
export default {
  name: 'KeywordHistory',
  components: {
    KeywordList
  },
  props: {
    keywordList: {
      type: Array,
      default: () => []
    }
  },
  emit: ['onClickKeywordHistory', 'onDeleteKeywordHistory'],
  setup(props, { emit }) {
    const MAX_KEYWORD_HISTORY_TO_SHOW = 10

    const showMoreDialog = ref(false)
    const limitedKeywordList = computed(() =>
      props.keywordList.slice(0, MAX_KEYWORD_HISTORY_TO_SHOW)
    )

    const handleClickKeywordHistory = (item) => {
      emit('onClickKeywordHistory', item)
    }
    const handleDeleteKeywordHistory = (index) => {
      emit('onDeleteKeywordHistory', index)
    }

    return {
      handleClickKeywordHistory,
      handleDeleteKeywordHistory,
      maxKeywordHistoryToShow: MAX_KEYWORD_HISTORY_TO_SHOW,
      showMoreDialog,
      limitedKeywordList
    }
  }
}
</script>
<style lang="scss" scoped>
.key-content {
  align-items: center;
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  width: 100%;
}

.label-bottom-margin {
  margin-bottom: 5px;
}

.bold {
  font-weight: bold;
}

.blue-text-button {
  background: none;
  border: none;
  color: #3478f6;
  cursor: pointer;
  padding: 0;
}

.text-align-right {
  text-align: right;
}
</style>
