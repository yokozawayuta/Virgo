<template>
  <div>
    <div class="b-flex" v-if="props.selectedTab">
      <a
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'itemList'
        }"
        @click.prevent="linkToItemList($event)"
        :href="url1"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'rectangle-list']" />
          {{ $t('$itemAll') }}
        </span>
      </a>
      <a
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'trend'
        }"
        @click.prevent="linkToTrend($event)"
        :href="url2"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'chart-bar']" />
          {{ $t('$trendItem') }}
        </span>
      </a>
      <a
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'track'
        }"
        @click.prevent="linkToTrack($event)"
        :href="url3"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
      </a>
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
const props = defineProps(['selectedTab'])
const selectedTab = props.selectedTab || 'itemList'
const { query } = route
const url1 = `${process.env.BASEURL}/v/item/itemList?Cpage=${
  route.query.Cpage || 'rakuten'
}&catalogId=${route.query.catalogId}`
const url2 = `${process.env.BASEURL}/v/item/trend?Cpage=${
  route.query.Cpage || 'rakuten'
}&catalogId=${route.query.catalogId}`
const url3 = `${process.env.BASEURL}/v/item/track?Cpage=${
  route.query.Cpage || 'rakuten'
}&catalogId=${route.query.catalogId}`
const linkToItemList = ($event) => {
  if ($event.ctrlKey || $event.metaKey) {
    window.open(url1)
  } else {
    router.push({ path: '/item/itemList', query })
  }
}
const linkToTrend = ($event) => {
  if ($event.ctrlKey || $event.metaKey) {
    window.open(url2)
  } else {
    router.push({ path: '/item/trend', query })
  }
}
const linkToTrack = ($event) => {
  if ($event.ctrlKey || $event.metaKey) {
    window.open(url3)
  } else {
    router.push({ path: '/item/track', query })
  }
}
</script>
