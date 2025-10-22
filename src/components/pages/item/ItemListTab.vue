<template>
  <div>
    <div class="b-flex stat-tab-content" v-if="props.selectedTab">
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'itemList'
        }"
        @click="linkToItemList"
      >
        <i class="fa fa-fw fa-cubes" />
        {{ $t('$itemAll') }}
      </div>
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'trend'
        }"
        @click="linkToTrend"
      >
        <i class="fa fa-w fa-chart-line" />
        {{ $t('$trendItem') }}
      </div>
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'track'
        }"
        @click="linkToTrack"
      >
        <i class="fa fa-fw fa-eye" />
        {{ $t('$trackItem') }}
      </div>
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'track'
        }"
        @click="linkToTrack"
      >
        <i class="fa fa-fw fa-eye" />
        {{ $t('$trackItem') }}
      </div>
    </div>
    <div class="tab-contents">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'

import { $t } from '@/boot/i18n'
const router = useRouter()
const route = useRoute()
const props = defineProps(['selectedTab'])
const selectedTab = props.selectedTab || 'itemList'
const { query } = route

const linkToItemList = () => router.push({ path: '/item/itemList', query })
const linkToTrend = () => router.push({ path: '/item/trend', query })
const linkToTrack = () => router.push({ path: '/item/track', query })
</script>
<style scoped lang="scss">
.tab-contents {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 0 20px 20px;
}
</style>
