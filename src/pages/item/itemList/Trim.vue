<template>
  <div class="grid-content">
    <span class="label">{{ $t('$searchInTrack') }}</span>
    <NInputWithBtn
      v-model="filterWordRef"
      :buttonLabel="$t('$search')"
      @click="handleFilterItem('itemListItem')"
      :placeholder="$t('$itemNameOrUrl')"
      :initValue="queryParam"
      class="calc-width"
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
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      queryParam: route.currentRoute.value.query.catalogName,
      filterWordRef: ''
    })
    if (state.queryParam) {
      state.filterWordRef = state.queryParam
    }
    const urlParams = computed(() => {
      return state.market === 'rakuten'
        ? {
            catalogName: state.filterWordRef
          }
        : {
            Cpage: state.market,
            catalogName: state.filterWordRef
          }
    })
    const handleFilterItem = (name) => {
      const catalogName = state.filterWordRef ? state.filterWordRef : ''
      console.log(catalogName)
      route.push({
        name,
        state: { catalogName },
        query: urlParams.value
      })
    }
    return {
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
</style>
