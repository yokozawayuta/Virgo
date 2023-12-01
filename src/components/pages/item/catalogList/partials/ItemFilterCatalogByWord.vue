<template>
  <div class="grid-content">
    <span class="label">{{ $t('$searchFolder') }}</span>
    <div class="n-input-wrapper calc-width">
      <el-input
        v-model="filterWordRef"
        @keyup="onKeyup"
        @change="onChange"
        class="input"
        clearable
        placeholder=""
      ></el-input>
      <el-button class="btn" @click="handleFilterFolder('catalogList')">
        {{ $t('$search') }}
      </el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { filterParams } from 'src/util'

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
      beforeKey: null
    })

    if (state.queryParam) {
      state.filterWordRef = state.queryParam
    }

    const urlParams = computed(() => {
      return state.market === 'rakuten'
        ? { catalogName: state.filterWordRef }
        : { Cpage: state.market, catalogName: state.filterWordRef }
    })

    const onChange = () => {
      if (state.filterWordRef === '') {
        handleFilterFolder('catalogList')
      }
    }

    const onKeyup = (e) => {
      if (state.beforeKey === 'Enter' && e.key === 'Enter') {
        handleFilterFolder('catalogList')
      }
      state.beforeKey = e.key
    }

    const handleFilterFolder = (name) => {
      const filterKeyWord = state.filterWordRef ? state.filterWordRef : ''
      router.push({
        name,
        state: { catalogName: filterKeyWord },
        query: filterParams(urlParams.value)
      })
    }

    return {
      onChange,
      onKeyup,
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
  height: 32px !important;
  margin-left: 0;
  padding: 7px 12px !important;
}

:deep(.input .el-input__wrapper) {
  border-radius: 5px 0 0 5px;
  border-right: 0;
}
</style>
