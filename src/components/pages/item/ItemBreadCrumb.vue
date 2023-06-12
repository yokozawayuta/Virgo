<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in state.breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <router-link v-if="item.routerParam" :to="generateURL(item.routerParam)">{{ item.linkName }}</router-link>
      <span v-else>{{ item.linkName }}</span>
    </template>
  </div>
</template>
<script setup>
import { reactive, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import store from 'src/store'
import { $t } from 'src/boot/i18n'
import { getCatalogList, RESPONSE_CODE_SUCCESS } from 'src/api/item'
import { arrayToString, toCamelize, generateURL } from 'src/util'

const route = useRoute()
const props = defineProps(['currentBreadCrumb'])

const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = Number(arrayToString(route.query?.catalogId) || '0')

const state = reactive({
  defaultBreadCrumb: [
    { linkName: toCamelize(market) },
    {
      linkName: $t('$itemAnalysis'),
      routerParam: { path: '/item', query: {} }
    }
  ],
  breadCrumb: [],
  childBreadCrumb: [],
  isLoading: false
})

watchEffect(() => {
  state.breadCrumb = [
    ...state.defaultBreadCrumb,
    state.catalogInfo ? {
      linkName: state.catalogInfo.catalog_title,
      routerParam: {
        path: '/item/catalogList',
        query: { catalogId }
      }
    } : {
      linkName: 'None',
      routerParam: {
        path: '/item/catalogList',
        query: {}
      }
    },
    ...props.currentBreadCrumb
  ]
})

try {
  if (!catalogId) throw new Error($t('$paramsInValid'))
  const res = await getCatalogList({ market, catalog_id: catalogId })
  const { data, code } = res.data

  if (code !== RESPONSE_CODE_SUCCESS) {
    throw res
  }
  const catalogInfo = data.list[0]

  state.catalogInfo = catalogInfo
  store.commit('item/setCatalogInfo', catalogInfo)
} catch (data) {
  state.catalogInfo = null
  store.commit('item/setCatalogInfo', {})
  if (data?.message) ElMessage.error(data?.message || $t('$paramsInValid'))
}
</script>

<style lang="scss"></style>
