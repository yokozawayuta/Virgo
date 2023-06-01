<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in state.breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span :class="{'link': !!item.routePram}" @click="linkTo(item)">{{ item.linkName }}</span>
    </template>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import store from 'src/store'
import { $t } from 'src/boot/i18n'
import { getItemFolderListFolder } from 'src/api/item'
import { arrayToString, toCamelize } from 'src/util'

// FIXME: 全体で定義するべきじゃないの？
/** success code */
const RESPONSE_CODE_SUCCESS = 20000

/**
 * エラーメッセージを表示する
 * @param {{data}}} res
 */
const showErrorMessage = ({ data }) => {
  if (!data?.message) return
  ElMessage.error(data.message)
}

const router = useRouter()
const route = useRoute()
const props = defineProps(['currentBreadCrumb'])

const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = arrayToString(route.query.catalogId) || '0'

const linkTo = (item) => {
  if (!item.routePram) return
  router.push(item.routePram)
}

const state = reactive({
  breadCrumb: [
    { linkName: toCamelize(market) },
    {
      linkName: $t('$itemAnalysis'),
      routePram: { path: '/item' }
    }
  ]
})

// FIXME: メソッド名が意味不明。
// ItemFolderListFolderってなんだ。ItemなのかListなのかFolderなのか
getItemFolderListFolder({ market, catalog_id: catalogId })
  .then((res) => {
    const { data, code } = res.data

    if (code !== RESPONSE_CODE_SUCCESS) {
      showErrorMessage(res)
      return
    }
    const catalogInfo = data.list[0]

    state.catalogInfo = catalogInfo
    store.commit('item/setCatalogInfo', catalogInfo)

    state.breadCrumb.push(
      {
        linkName: catalogInfo.catalog_title,
        routePram: {
          path: '/item/catalogList',
          query: { catalogId }
        }
      }
    )
    state.breadCrumb.push(...props.currentBreadCrumb)
  })
  .catch((res) => {
    state.catalogInfo = null
    store.commit('item/setCatalogInfo', {})
    showErrorMessage(res)
  })
</script>

<style lang="scss">
</style>
