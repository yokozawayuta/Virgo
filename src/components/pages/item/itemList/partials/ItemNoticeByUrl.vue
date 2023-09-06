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
import { useRoute, useRouter } from 'vue-router'

import { ElMessage } from 'element-plus'
import { debounce } from 'lodash'

import {
  noticeItemByUrl,
  searchItem,
  noticeItems,
  RESPONSE_CODE_SUCCESS
} from 'src/api/item.js'
import { $t } from 'src/boot/i18n'
export default defineComponent({
  name: 'FilterForm',
  components: {},
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      refresh: inject('refresh'),
      market: route.query?.Cpage || 'rakuten',
      inputUrl: '',
      catalogId: route.query?.catalogId ? String(route.query?.catalogId) : '0',
      placeholder:
        route.query?.Cpage === 'amazon'
          ? $t('$inputUrlOrAsin')
          : $t('$inputUrl'),
      ngList: inject('ngList')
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
        (isAsin && route.query?.Cpage === 'amazon') ||
        (isLowerCaseAsin && route.query?.Cpage === 'amazon')
      ) {
        const asin = state.inputUrl
        const params = {
          market: 'amazon',
          asin
        }
        ElMessage.success($t('$nowSearchingByAsin'))
        searchItem(params).then((res) => {
          if (
            res.data.code === RESPONSE_CODE_SUCCESS &&
            res.data.data.list.length === 1
          ) {
            ElMessage.success($t('$nowNoticingByAsin'))
            const params = {
              market: state.market,
              unique_item_codes: [res.data.data.list[0].unique_item_code],
              catalog_id: state.catalogId
            }
            noticeItems(params).then((res) => {
              if (res.data.data.success > 0) {
                state.refresh = true
                ElMessage.success(
                  res.data.data.success + $t('$itemTrackSuccess')
                )
                state.inputUrl = ''
                state.refresh = false
              } else {
                ElMessage.warning($t('$itemTrackAlreadyInFolder'))
              }
            })
          } else {
            ElMessage.error($t('$noSalesInLastThirtyDays'))
          }
        })
      } else {
        ElMessage.error($t('$textIsInvalid'))
      }
    }, 500)

    const doNoticeItemByUrl = () => {
      noticeItemByUrl({
        market: state.market,
        item_url: trimmed(state.inputUrl),
        catalog_id: state.catalogId
      }).then((res) => {
        const formattedUrl = removeProtocol(state.inputUrl)
        if (state.ngList.includes(formattedUrl)) {
          ElMessage.error($t('$alreadyTracked'))
        } else if (res.data.data.failure) {
          ElMessage.error($t('$noSalesInLastThirtyDays'))
        } else if (res.data.data.success) {
          state.refresh = true
          ElMessage.success('1' + $t('$itemTrackSuccess'))
          state.inputUrl = ''
          document.getElementById('inputUrl').value = ''
          state.refresh = false
        }
      })
    }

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

    const linkTo = (name) => {
      router.push({
        name,
        state: { catalogTitle: state.catalogTitle, catalogId: state.catalogId },
        query: { Cpage: state.market, catalogId: state.catalogId }
      })
    }

    return {
      removeProtocol,
      linkTo,
      onKeyup,
      trimmed,
      addItemByURL,
      doNoticeItemByUrl,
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
