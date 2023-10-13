<template>
  <div>
    <div class="b-flex stat-tab-content" v-if="selectedTab">
      <a
        v-for="list in listOfAsin"
        v-bind:key="list.asin"
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === list.asin
        }"
        @click.prevent="linkToAsin(list.unique_item_code, list.asin, $event)"
        :href="getUrl(list.asin)"
      >
        {{ list.asin }}
      </a>
    </div>
    <div class="tab-contents">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
defineProps(['listOfAsin'])
const emit = defineEmits(['changeAsin'])
const selectedTab = ref('ASIN全体')
selectedTab.value = route.query.asin ? route.query.asin : 'ASIN全体'
const linkToAsin = (itemCode, asin, $event) => {
  if ($event.ctrlKey || $event.mataKey) {
    window.open(getUrl(asin))
  } else {
    selectedTab.value = asin
    router.push({
      name: 'itemPriceTrend',
      query: {
        catalogId: route.query.catalogId,
        Cpage: route.query.Cpage,
        unique_item_code: encodeURIComponent(itemCode),
        asin
      }
    })
    emit('changeAsin', itemCode, asin)
  }
}
function getUrl(itemCode, asin) {
  return `${process.env.BASEURL}/v/item/asinTrend?Cpage=${
    route.query.Cpage
  }&catalogId=${route.query.catalogId}&unique_item_code=${encodeURIComponent(
    itemCode
  )}&asin=${asin}`
}
</script>
