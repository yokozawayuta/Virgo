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
import { reactive, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getCatalogList, RESPONSE_CODE_SUCCESS } from 'src/api/item'
import { $t } from 'src/boot/i18n'
import { arrayToString, toCamelize, generateURL, filterParams } from 'src/util'

const route = useRoute()
const props = defineProps(['currentBreadCrumb'])

const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = Number(arrayToString(route.query?.catalogId) || '0')

const state = reactive({
  defaultBreadCrumb: [
    { linkName: toCamelize(market) },
    {
      linkName: $t('$itemAnalysis'),
      routerParam: {
        path: '',
        name: 'catalogList',
        query: filterParams({ Cpage: market })
      }
    }
  ],
  breadCrumb: [],
  childBreadCrumb: [],
  isLoading: false
})

watchEffect(() => {
  const catalogLink = state.catalogInfo
    ? [
        {
          linkName: state.catalogInfo.catalog_title,
          routerParam: {
            name: 'catalogList',
            query: {
              catalogName: state.catalogInfo.catalog_title,
              Cpage: market
            }
            // path: '/item/catalogList',
            // query: filterParams({ catalogId, Cpage: market })
          }
        }
      ]
    : [
        { linkName: $t('$all') },
        {
          linkName: $t('$gotoItemInCatalog'),
          routerParam: {
            path: '',
            name: 'itemListItem',
            query: filterParams({
              Cpage: market
            })
          }
        }
      ]

  state.breadCrumb = [
    ...state.defaultBreadCrumb,
    {
      linkName: $t('$allFolders'),
      routerParam: {
        path: '',
        name: 'catalogList',
        query: filterParams({
          Cpage: market
        })
      }
    },
    ...catalogLink,
    ...props.currentBreadCrumb
  ]
})

try {
  if (catalogId !== 0) {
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
</script>

<style lang="scss" scoped>
a[href]:hover {
  text-decoration: underline;
}
</style>
