<template>
  <div class="grid-content">
    <span class="label">{{ $t('$trackItem') }}</span>
    <NInputWithBtn
      v-model="inputUrl"
      :buttonLabel="$t('$add')"
      @click="addItemByURL()"
      :placeholder="placeholder"
      class="calc-width"
      clearable
    ></NInputWithBtn>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, inject } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { noticeItemByUrl } from 'src/api/item.js'
import { $t } from 'src/boot/i18n'

import NInputWithBtn from 'src/components/NInputWithBtn'

export default defineComponent({
  name: 'FilterForm',
  components: {
    NInputWithBtn
  },
  setup() {
    const route = useRoute()
    const state = reactive({
      refresh: inject('refresh'),
      market: route.query?.Cpage || 'rakuten',
      inputUrl: '',
      catalogId: route.query?.catalogId ? String(route.query?.catalogId) : '0',
      placeholder:
        route.query?.Cpage === 'amazon'
          ? $t('$inputUrlOrAsin')
          : $t('$inputUrl')
    })
    const trimmed = (input) => {
      let url = input.split('?')[0]
      url = url.replace(/\/+$/, '')
      return url
    }
    const addItemByURL = () => {
      noticeItemByUrl({
        market: state.market,
        item_url: trimmed(state.inputUrl),
        catalog_id: state.catalogId
      })
        .then((res) => {
          state.refresh = true
          ElMessage.success('1' + $t('$itemTrackSuccess'))
          state.inputUrl = ''
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    return {
      trimmed,
      addItemByURL,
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
  width: calc(100% - 70px);
}
</style>
