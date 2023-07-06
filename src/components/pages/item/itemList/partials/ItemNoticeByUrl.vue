<template>
  <div class="grid-content">
    <span class="label">{{ $t('$trackItem') }}</span>
    <div class="n-input-wrapper calc-width">
      <el-input
        v-model="inputUrl"
        v-bind="$attrs"
        @keyup="onKeyup"
        :placeholder="placeholder"
        class="input"
        clearable
        id="inputUrl"
      ></el-input>
      <el-button class="btn" @click="addItemByURL()">
        {{ $t('$add') }}
      </el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent, reactive, toRefs, inject } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { noticeItemByUrl } from 'src/api/item.js'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  name: 'FilterForm',
  components: {},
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

    const onKeyup = (e) => {
      if (e.key === 'Enter') {
        addItemByURL()
      }
    }

    const addItemByURL = () => {
      noticeItemByUrl({
        market: state.market,
        item_url: trimmed(state.inputUrl),
        catalog_id: state.catalogId
      }).then((res) => {
        console.log(res.data.data)
        if (res.data.data.success) {
          state.refresh = true
          ElMessage.success('1' + $t('$itemTrackSuccess'))
        } else {
          ElMessage.error($t('$alreadyTracked'))
        }
        state.inputUrl = ''
        document.getElementById('inputUrl').value = ''
      })
    }
    return {
      onKeyup,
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
