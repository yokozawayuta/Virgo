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
        @click="
          selectedTab !== list.asin &&
            linkToAsin(list.unique_item_code, list.asin)
        "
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
import { reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { $t } from 'src/boot/i18n'
const router = useRouter()
const route = useRoute()
defineProps(['selectedTab', 'listOfAsin'])

const state = reactive({
  catalogId: history.state?.catalogId ? history.state.catalogId : 0,
  catalogName: history.state?.catalogName ? history.state.catalogName : 'ALL',
  item_title: history.state?.item_title ? history.state.item_title : null,
  unique_item_code: history.state?.unique_item_code
    ? history.state.unique_item_code
    : null
})

const linkToItemPriceTrend = () => {
  const query = {
    Cpage: route.query.Cpage,
    catalogId: route.query.catalogId,
    unique_item_code: route.query.unique_item_code
  }
  router.push({
    name: 'itemPriceTrend',
    state: {
      catalogId: state.catalogId,
      catalogTitle: state.catalogTitle,
      item_title: state.item_title,
      unique_item_code: state.unique_item_code
    },
    query
  })
}
const linkToAsin = (itemCode, asin) => {
  router.push({
    name: 'itemPriceTrendSingle',
    state: {
      catalogId: state.catalogId,
      catalogTitle: state.catalogTitle,
      item_title: state.item_title,
      unique_item_code: state.unique_item_code
    },
    query: {
      ...route.query,
      unique_item_code: itemCode,
      asin
    }
  })
}
</script>
