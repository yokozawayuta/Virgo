<template>
  <item-bread-crumb :current-bread-crumb="currentBreadCrumb" />
  <item-list-tab :selected-tab="selectedTab">
    <Condition />
    <ItemList />
    <div v-if="Object.keys(catalogInfo).length">{{ catalogInfo }}</div>
    <div v-else class="showNoData">{{ $t('$noData') }}</div>
    <WordList />
  </item-list-tab>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import WordList from 'src/pages/item/component/WordList.vue'
import Condition from 'src/pages/item/track/Condition.vue'
import ItemList from 'src/pages/item/track/ItemList.vue'
import { $t } from 'src/boot/i18n'
import store from 'src/store'
import { arrayToString } from 'src/util'
import ItemListTab from 'src/components/pages/item/ItemListTab.vue'
import ItemBreadCrumb from 'src/components/pages/item/ItemBreadCrumb.vue'

const selectedTab = 'track'

const router = useRouter()
const route = useRoute()
const market = arrayToString(route.query.Cpage) || 'rakuten'
const catalogId = arrayToString(route.query.catalogId) || '0'
const currentBreadCrumb = [
  { linkName: $t('$trackItem') }
]
const catalogInfo = store.getters['item/getCatalogInfo']

// TODO:
console.log(store)
console.log(router, market, catalogId)

defineExpose(['selectedTab', 'currentBreadCrumb'])
</script>

<style scoped lang="scss"></style>
