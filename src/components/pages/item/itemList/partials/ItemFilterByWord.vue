<template>
  <div class="grid-content">
    <span class="label">{{ $t('$searchInTrack') }}</span>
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
      catalogId: route.query?.catalogId,
      beforeKey: null
    })
    if (state.queryParam) {
      state.filterWordRef = state.queryParam
    }
    const urlParams = computed(() => {
      return state.market === 'rakuten'
        ? {
            catalogName: removeProtcol(state.filterWordRef),
            catalogId: state.catalogId
          }
        : {
            Cpage: state.market,
            catalogName: removeProtcol(state.filterWordRef),
            catalogId: state.catalogId
          }
    })

    const onKeyup = (e) => {
      if (state.beforeKey === 'Enter' && e.key === 'Enter') {
        handleFilterItem()
      }
      state.beforeKey = e.key
    }

    const handleFilterItem = (name) => {
      const catalogName = state.filterWordRef
        ? removeProtcol(state.filterWordRef)
        : ''
      console.log(catalogName)
      router.push({
        name,
        state: { catalogName },
        query: urlParams.value
      })
    }

    const removeProtcol = (word) => {
      let str = word.replace(/https?/g, '')
      if (str.endsWith('/')) {
        str = str.slice(0, -1)
      }
      if (str.endsWith('.html')) {
        str = str.slice(0, -5)
      }
      return str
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
