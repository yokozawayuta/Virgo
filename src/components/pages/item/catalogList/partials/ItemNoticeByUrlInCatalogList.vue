<template>
  <div class="grid-content">
    <span class="label">{{ title || $t('$trackItem') }}</span>
    <div class="n-input-wrapper calc-width">
      <el-input
        v-model="state.inputUrl"
        v-bind="$attrs"
        @keyup="onKeyup"
        :placeholder="placeholder"
        class="input"
        clearable
        id="inputUrl"
      />
      <el-button class="btn" @click="addItemByURL">
        {{ $t('$add') }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, inject } from 'vue'

import { ElMessage } from 'element-plus'
import { debounce } from 'lodash'

import { noticeItemByUrl, noticeItems } from '@/api/item.js'
import { $t } from '@/boot/i18n'

// Props
const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  catalogId: {
    type: String,
    default: '0'
  },
  catalogTitle: {
    type: String,
    default: ''
  },
  market: {
    type: String,
    default: 'rakuten'
  }
})

// Reactive States
const refresh = inject('refresh')
const ngList = inject('ngList')
const state = reactive({
  inputUrl: '',
  // catalogId: props.catalogId || '0',
  market: props.market || 'rakuten'
})

const placeholder = computed(() =>
  state.market === 'amazon' ? $t('$inputUrlOrAsin') : $t('$inputUrl')
)

// Methods
const trimmed = (input) => {
  const url = input.split('?')[0].replace(/\/+$/, '')
  return url
}

const doNoticeItemByUrl = () => {
  const url = trimmed(state.inputUrl)
  noticeItemByUrl({
    market: state.market,
    item_url: url,
    catalog_id: props.catalogId
  }).then((res) => {
    const isAlreadyTracked = ngList.value.some(([catalogId, itemUrl]) => {
      console.log(catalogId)
      console.log(props.catalogId)
      console.log(itemUrl)
      console.log(url)
      return catalogId === props.catalogId && itemUrl === url
    })
    if (isAlreadyTracked) {
      ElMessage.error($t('$alreadyTracked'))
    } else if (res.data.data.failure) {
      ElMessage.error($t('$text_url_invalid'))
    } else if (res.data.data.success) {
      refresh.value = true
      ElMessage({
        message: `<a href="/v/item/itemList?Cpage=${state.market}&catalogId=${
          props.catalogId
        }" style="color: #409EFF">${
          props.catalogTitle || $t('$notSpecified')
        }</a>${$t('$toFolder')}1${$t('$itemTrackSuccess')}`,
        type: 'success',
        dangerouslyUseHTMLString: true
      })
      generateNgList(props.catalogId, [{ item_url: state.inputUrl }])
      state.inputUrl = ''
      document.getElementById('inputUrl').value = ''
      refresh.value = false
    }
  })
}

const addItemByURL = debounce(() => {
  const asinPattern = /^[A-Z0-9]{10}$/
  const lowerCaseAsinPattern = /^[a-z0-9]{10}$/
  const pattern = /^https?:\/\/.*$/
  const isUrl = pattern.test(state.inputUrl)
  const isAsin = asinPattern.test(state.inputUrl)
  const isLowerCaseAsin = lowerCaseAsinPattern.test(state.inputUrl)

  if (isLowerCaseAsin) {
    state.inputUrl = state.inputUrl.toUpperCase()
  }

  if (isUrl) {
    doNoticeItemByUrl()
  } else if (
    (isAsin && state.market === 'amazon') ||
    (isLowerCaseAsin && state.market === 'amazon')
  ) {
    const params = {
      market: state.market,
      unique_item_codes: ['3#:@#:@' + state.inputUrl],
      catalog_id: props.catalogId
    }
    noticeItems(params).then((res) => {
      if (res.data.data.success > 0) {
        refresh.value = true
        ElMessage.success(res.data.data.success + $t('$itemTrackSuccess'))
        generateNgList(props.catalogId, [{ item_url: state.inputUrl }])
        state.inputUrl = ''
        refresh.value = false
      } else {
        ElMessage.warning($t('$itemTrackAlreadyInFolder'))
      }
    })
  } else {
    ElMessage.error($t('$textIsInvalid'))
  }
}, 500)

const onKeyup = (e) => {
  if (e.key === 'Enter') {
    addItemByURL()
  }
}

const generateNgList = (id, data) => {
  data.forEach((item) => {
    ngList.value.push([id, item.item_url])
  })
}
</script>

<style scoped lang="scss">
.label {
  display: inline-block;
  font-weight: bold;
  justify-content: flex-start;
  margin-right: 5px;
  width: 100px;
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
