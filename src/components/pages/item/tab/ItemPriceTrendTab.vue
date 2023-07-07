<template>
  <div>
    <div class="b-flex stat-tab-content" v-if="selectedTab">
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'itemPriceTrend'
        }"
        @click="linkToItemPriceTrend"
      >
        {{ $t('$asinAll') }}
      </div>
      <div
        v-for="list in listOfAsin"
        v-bind:key="list.asin"
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === list.asin
        }"
        @click="selectedTab !== list.asin && linkToAsin(list.unique_item_code)"
      >
        {{ list.asin }}
      </div>
    </div>
    <div class="tab-contents">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
const router = useRouter()
const route = useRoute()
defineProps(['selectedTab', 'listOfAsin'])

const linkToItemPriceTrend = () => {
  const query = {
    Cpage: route.query.Cpage,
    catalogId: route.query.catalogId,
    unique_item_code: route.query.unique_item_code
  }
  router.push({ path: '/item/itemPriceTrend', query })
}
const linkToAsin = (itemCode) => {
  router.push({
    path: '/item/itemPriceTrendSingle',
    query: {
      ...route.query,
      unique_item_code: itemCode
    }
  })
}
</script>
