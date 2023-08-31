<template>
  <div class="grid-content">
    <span class="label">{{ $t('$searchInTrack') }}</span>
    <div class="n-input-wrapper calc-width">
      <el-input
        v-model="filterWordRef"
        v-bind="$attrs"
        @keyup="onKeyup"
        :placeholder="placeholder"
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
import { defineComponent, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { $t } from 'src/boot/i18n'
export default defineComponent({
  name: 'FilterForm',
  components: {},
  setup(_, { emit }) {
    // const router = useRouter()
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      queryParam: route.query.catalogName,
      filterWordRef: '',
      catalogId: route.query?.catalogId,
      beforeKey: null,
      placeholder:
        route.query?.Cpage === 'amazon'
          ? $t('$itemNameOrAsin')
          : $t('$itemNameOrUrl')
    })
    if (state.queryParam) {
      state.filterWordRef = state.queryParam
    }
    // const urlParams = computed(() => {
    //   return state.market === 'rakuten'
    //     ? {
    //         catalogName: removeProtocol(state.filterWordRef),
    //         catalogId: state.catalogId
    //       }
    //     : {
    //         Cpage: state.market,
    //         catalogName: removeProtocol(state.filterWordRef),
    //         catalogId: state.catalogId
    //       }
    // })

    const onKeyup = (e) => {
      if (state.beforeKey === 'Enter' && e.key === 'Enter') {
        handleFilterItem()
      }
      state.beforeKey = e.key
    }

    const handleFilterItem = debounce((name) => {
      const asinPattern = /^[A-Z0-9]{10}$/
      const isAsin = asinPattern.test(state.filterWordRef)
      if (isAsin) {
        emit('asin', state.filterWordRef)
      } else {
        emit('search', removeProtocol(state.filterWordRef))
        // const catalogName = state.filterWordRef
        //   ? removeProtocol(state.filterWordRef)
        //   : ''
        // router.push({
        //   name,
        //   state: { catalogName },
        //   query: urlParams.value
        // })
      }
    }, 500)

    const removeProtocol = (word) => {
      let str
      if (state.market === 'rakuten' || state.market === 'amazon') {
        str = word.replace(/https?/g, 'http')
      } else {
        str = word
      }
      if (str.endsWith('/')) {
        str = str.slice(0, -1)
      }
      if (str.endsWith('.html')) {
        str = str.slice(0, -5)
      }
      return str
    }

    const search = () => {
      emit('search')
    }

    return {
      search,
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
