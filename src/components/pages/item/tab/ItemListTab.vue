<template>
  <div>
    <div class="b-flex" v-if="props.selectedTab">
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'itemList'
        }"
        @click="linkToItemList"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'rectangle-list']" />
          {{ $t('$itemAll') }}
        </span>
      </div>
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'trend'
        }"
        @click="linkToTrend"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'chart-bar']" />
          {{ $t('$trendItem') }}
        </span>
      </div>
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'track'
        }"
        @click="linkToTrack"
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
        </span>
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
const props = defineProps(['selectedTab'])
const selectedTab = props.selectedTab || 'itemList'
const { query } = route

const linkToItemList = () => router.push({ path: '/item/itemList', query })
const linkToTrend = () => router.push({ path: '/item/trend', query })
const linkToTrack = () => router.push({ path: '/item/track', query })
</script>
