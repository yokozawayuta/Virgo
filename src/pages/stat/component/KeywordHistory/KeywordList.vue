<template>
  <div class="key-content">
    <span v-for="(item, index) in keywordList" :key="index" class="keyList">
      <span @click="$emit('onClickKeywordHistory', item)">{{ item.key }}</span>
      <i
        class="fas fa-times"
        @click="$emit('onDeleteKeywordHistory', index)"
      ></i>
    </span>
  </div>
</template>
<script>
export default {
  name: 'KeywordList',
  props: {
    keywordList: {
      type: Array,
      default: () => []
    }
  }
}
</script>
<style lang="scss" scoped>
.keyList {
  background: #e6e6e6;
  border-radius: 6px;
  cursor: pointer;
  display: block;
  line-height: 26px;
  margin-bottom: 6px;
  margin-right: 6px;
  min-height: 26px;
  padding: 0 10px 0 15px;

  i {
    font-size: 12px;
    margin-left: 15px;
  }
}
</style>
