<template>
  <Suspense>
    <item-bread-crumb :current-bread-crumb="currentBreadCrumb" />
    <template #fallback>
      <p style="margin: 0; padding: 26px 0">Loading...</p>
    </template>
  </Suspense>
  <Calculation
    :market="market"
    :syncLocal="true"
    classType="save-to-local-type"
  ></Calculation>
  <item-list-tab :selected-tab="selectedTab">
    <item-track-search @change-bread-crumb="changeBreadCrumb" />
  </item-list-tab>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import Calculation from 'src/components/Calculation'
import ItemBreadCrumb from 'src/components/pages/item/breadCrumb/ItemBreadCrumb.vue'
import ItemListTab from 'src/components/pages/item/tab/ItemListTab.vue'
import ItemTrackSearch from 'src/components/pages/item/track/Search.vue'
const route = useRoute()

const selectedTab = route.query.unique_item_code ? '' : 'track'

const currentBreadCrumb = ref([])
const market = ref(route.query?.Cpage || 'rakuten')
/**
 * パンくずを変更する
 * @param {object[]} value
 */
const changeBreadCrumb = (value) => {
  currentBreadCrumb.value = value
}

defineExpose(['selectedTab', 'currentBreadCrumb'])
</script>
<style scoped lang="scss">
:deep(.tab-contents) {
  .main {
    margin-left: 0;
    margin-right: 0;
  }
}
</style>
