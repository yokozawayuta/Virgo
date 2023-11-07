<template>
  <div>
    <div class="b-flex stat-tab-content">
      <a
        v-for="(list, index) in listOfAsin"
        v-bind:key="list.asin"
        :class="{
          'stat-tab': true,
          'is-blue': index === 1,
          'stat-tab-active': selectedTab === list.asin
        }"
        @click.prevent="linkToAsin(list.unique_item_code, list.asin, $event)"
        :href="getUrl(list.unique_item_code, list.asin)"
      >
        {{ list.asin ? list.asin : 'ASIN全体' }}
      </a>
    </div>
    <div class="tab-contents">
      <slot name="content"></slot>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()
defineProps(['listOfAsin'])
const selectedTab = ref('')
const linkToAsin = (itemCode, asin, $event) => {
  console.log($event)
  if ($event.ctrlKey || $event.mataKey) {
    window.open(getUrl(itemCode, asin))
  } else {
    selectedTab.value = asin
    router.push({
      name: 'itemPriceTrend',
      query: {
        Cpage: route.query.Cpage,
        catalogId: route.query.catalogId,
        unique_item_code: encodeURIComponent(
          decodeURIComponent(route.query.unique_item_code)
        ),
        asin
      }
    })
  }
}
function getUrl(itemCode, asin) {
  return `${process.env.BASEURL}/v/item/asinTrend?Cpage=${
    route.query.Cpage
  }&catalogId=${
    route.query.catalogId || 0
  }&unique_item_code=${encodeURIComponent(
    route.query.unique_item_code
  )}&asin=${asin}`
}
watch(
  () => route.query.asin,
  () => {
    selectedTab.value = route.query.asin
  },
  {
    immediate: true,
    deep: true
  }
)
</script>
<style scoped lang="scss">
.is-blue {
  background-color: #2653a6;
  color: #ffffff;
}
</style>
