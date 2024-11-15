<template>
  <div>
    <el-row class="index-search">
      <div class="index-search-item" style="height: 36px; padding: 0 11px">
        <font-awesome-icon :icon="['fas', 'fa-trophy']" class="q-mr-md" />
        <span>{{ $t('$daily') }}</span>
      </div>

      <div :span="8" style="margin-left: 40px">
        <el-date-picker
          :disabled-date="disabledDate"
          v-model="condition.date"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          type="date"
          :clearable="false"
          style="width: 100%"
        ></el-date-picker>
      </div>
      <div class="b-flex b-align-center" style="margin-left: 40px">
        <el-button @click="search">
          <font-awesome-icon :icon="['fas', 'fa-search']" />
        </el-button>
      </div>
    </el-row>

    <List :condition="condition" :api="getIndexData" ref="listRef"></List>
  </div>
</template>
<script>
import { reactive, toRefs, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import dayjs from 'dayjs'

import List from '../components/List'

import { getIndexData } from '@/api/rank.js'

export default {
  name: 'Index',
  components: { List },
  emits: ['update:modelValue'],
  props: { modelValue: {} },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      listRef: null,
      market: route.query?.Cpage || 'rakuten'
    })

    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })
    condition.value.date = dayjs(
      new Date().getTime() - 3600 * 48 * 1000
    ).format('YYYY-MM-DD')

    function search() {
      delete condition.value.key_word
      delete condition.value.key_word_type
      state.listRef.queryData(1, true)
    }

    const disabledDate = (time) => {
      const last2day = new Date().getTime() - 3600 * 48 * 1000
      const last1year = new Date()
      last1year.setFullYear(last1year.getFullYear() - 1)
      if (time.getTime() < last1year.getTime() || time.getTime() > last2day) {
        return true
      }
      return false
    }

    onMounted(() => {
      search()
    })
    return {
      ...toRefs(state),
      condition,
      search,
      disabledDate,
      getIndexData
    }
  }
}
</script>
<style lang="scss" scoped>
.index-search {
  background: #fafafa;
  border: 1px solid #eee;
  border-radius: 4px;
  box-shadow: inset 0 0 4px #00000014;
  font-size: 16px;
  margin-bottom: 10px;
  padding: 20px;

  .index-search-item {
    align-items: center;
    background: white;
    border-radius: 16px;
    display: flex;
    font-size: 16px;
    height: 100%;

    svg {
      color: rgb(119 119 119);
      font-size: 14px !important;
    }
  }

  :deep(.el-input) {
    height: 100%;
  }

  :deep(.el-input__wrapper) {
    border: unset;
    border-radius: 16px;

    .el-icon {
      color: rgb(119 119 119);
      font-size: 14px !important;
    }
  }
}

.el-button {
  background-color: #08a0e3bd;
  border: 1px solid #ccc;
  padding: 6px 12px;

  /* stylelint-disable-next-line no-descending-specificity */
  svg {
    color: white;
  }

  &:hover {
    background-color: #0993d0;
    cursor: pointer;
  }
}
</style>
