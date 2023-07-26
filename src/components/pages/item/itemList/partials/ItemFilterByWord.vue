<template>
  <div class="grid-content">
    <span class="label">{{ $t('$searchInTrack') }}</span>
    <!-- <NInputWithBtn
      v-model="filterWordRef"
      :buttonLabel="$t('$search')"
      @click="handleFilterItem('itemListItem')"
      :placeholder="$t('$itemNameOrUrl')"
      :initValue="queryParam"
      class="calc-width"
      clearable
    ></NInputWithBtn> -->
    <div class="n-input-wrapper calc-width">
      <el-input
        v-model="filterWordRef"
        v-bind="$attrs"
        @keyup="onKeyup"
        :placeholder="$t('$itemNameOrUrl')"
        :initValue="queryParam"
        class="input"
        clearable
        id="inputWord"
      ></el-input>
      <el-button class="btn" @click="handleFilterItem('itemListItem')">
        {{ $t('$search') }}
      </el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

export default defineComponent({
  name: 'FilterForm',
  components: {},
  setup() {
    const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      queryParam: route.query.catalogName,
      filterWordRef: '',
      catalogId: route.query?.catalogId
    })
    if (state.queryParam) {
      state.filterWordRef = state.queryParam
    }
    const urlParams = computed(() => {
      return state.market === 'rakuten'
        ? {
            catalogName: state.filterWordRef,
            catalogId: state.catalogId
          }
        : {
            Cpage: state.market,
            catalogName: state.filterWordRef,
            catalogId: state.catalogId
          }
    })

    const onKeyup = (e) => {
      if (e.key === 'Enter') {
        handleFilterItem()
      }
    }

    const handleFilterItem = (name) => {
      const catalogName = state.filterWordRef ? state.filterWordRef : ''
      router.push({
        name,
        state: { catalogName },
        query: urlParams.value
      })
    }
    return {
      onKeyup,
      handleFilterItem,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.label {
  font-weight: bold;
  margin-right: 5px;
}

.calc-width {
  width: calc(100% - 110px);
}

.n-input-wrapper {
  align-items: center;
  display: inline-flex;
  text-align: left;
}

.btn {
  background-color: #337ab7;
  border-color: #2e6da4;
  border-left: 0;
  border-radius: 0 5px 5px 0 !important;
  color: #fff;
  height: 34px !important;
  margin-left: 0;
  padding: 7px 12px !important;
}

:deep(.input .el-input__wrapper) {
  border-radius: 5px 0 0 5px;
  border-right: 0;
}
</style>
