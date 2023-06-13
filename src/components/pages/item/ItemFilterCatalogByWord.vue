<template>
  <div class="grid-content">
    <span class="label">{{ $t('$searchFolder') }}</span>
    <NInputWithBtn
      v-model="filterWordRef"
      :buttonLabel="$t('$search')"
      @click="handleFilterFolder('catalogList')"
      placeholder=""
      :initValue="queryParam"
      class="calc-width"
      clearable
    ></NInputWithBtn>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter } from 'vue-router'

import NInputWithBtn from 'src/components/NInputWithBtn'

export default defineComponent({
  name: 'FilterForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const router = useRouter()
    const state = reactive({
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
      queryParam: router.currentRoute.value.query.catalogName,
      filterWordRef: ''
    })
    if (state.queryParam) {
      state.filterWordRef = state.queryParam
    }
    const urlParams = computed(() => {
      return state.market === 'rakuten'
        ? { catalogName: state.filterWordRef }
        : { Cpage: state.market, catalogName: state.filterWordRef }
    })
    const handleFilterFolder = (name) => {
      const filterKeyWord = state.filterWordRef ? state.filterWordRef : ''
      router.push({
        name,
        state: { catalogName: filterKeyWord },
        query: urlParams.value
      })
    }
    return {
      handleFilterFolder,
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
</style>
