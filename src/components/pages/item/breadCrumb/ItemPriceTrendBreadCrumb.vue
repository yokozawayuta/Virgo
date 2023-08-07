<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in state.breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <router-link v-if="item.routerParam" :to="generateURL(item.routerParam)">
        {{ item.linkName }}
      </router-link>
      <span v-else>{{ item.linkName }}</span>
    </template>
  </div>
</template>

<script setup>
import { onMounted, reactive, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getCatalogList, RESPONSE_CODE_SUCCESS } from 'src/api/item'
import { $t } from 'src/boot/i18n'
import { toCamelize, generateURL } from 'src/util'

const props = defineProps(['currentBreadCrumb'])

const route = useRoute()

const market = 'amazon'

const state = reactive({
  defaultBreadCrumb: [
    { linkName: toCamelize(market) },
    { linkName: $t('$asinAnalysis') }
  ],
  breadCrumb: [],
  childBreadCrumb: [],
  isLoading: false,
  catalogInfo: {}
})

const setCatalogId = () => {
  if (history.state?.catalogId) {
    return history.state.catalogId
  } else if (route.query?.catalogId) {
    return route.query?.catalogId
  } else {
    return 0
  }
}
const catalogId = setCatalogId()

onMounted(async () => {
  try {
    if (history.state?.catalogId) {
      state.catalogInfo.catalog_id = history.state?.catalogId
      state.catalogInfo.catalog_title = history.state?.catalogTitle
    } else if (catalogId !== 0) {
      const res = await getCatalogList({ market, catalog_id: catalogId })
      const { data, code } = res.data

      if (code !== RESPONSE_CODE_SUCCESS) {
        throw res
      }
      const catalogInfo = data.list[0]

      state.catalogInfo = catalogInfo
    }
  } catch (data) {
    state.catalogInfo = null
    if (data?.message) ElMessage.error(data?.message || $t('$paramsInValid'))
  }
})

watchEffect(() => {
  if (catalogId !== 0) {
    state.breadCrumb = [
      ...state.defaultBreadCrumb,
      {
        linkName: $t('$allFolders'),
        routerParam: { path: '', name: 'catalogList', query: { Cpage: market } }
      },
      {
        linkName: state.catalogInfo.catalog_title,
        routerParam: {
          // path: '',
          // name: 'itemListItem',
          // query: { Cpage: market, catalogId: state.catalogInfo.catalog_id }
          name: 'catalogList',
          query: {
            catalogName: state.catalogInfo.catalog_title,
            Cpage: market
          }
        }
      },
      ...props.currentBreadCrumb
    ]
  } else {
    state.breadCrumb = [
      ...state.defaultBreadCrumb,
      {
        linkName: $t('$allFolders'),
        routerParam: { path: '', name: 'catalogList', query: { Cpage: market } }
      },
      { linkName: $t('$all') },
      {
        linkName: $t('$asinList'),
        routerParam: {
          path: '',
          name: 'itemListItem',
          query: { Cpage: market }
        }
      },
      ...props.currentBreadCrumb
    ]
  }
})
</script>

<style lang="scss" scoped>
a[href]:hover {
  text-decoration: underline;
}
</style>
