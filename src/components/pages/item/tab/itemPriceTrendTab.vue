<template>
  <div>
    <div class="b-flex stat-tab-content" v-if="props.selectedTab">
      <div
        :class="{
          'stat-tab': true,
          'stat-tab-active': selectedTab === 'itemPriceTrend'
        }"
        @click="linkToItemPriceTrend"
      >
        <i class="fa fa-fw fa-cubes" />
        {{ $t('$itemAll') }}
      </div>
      <div
        v-for="asin in listOfAsin"
        v-bind:key="asin"
        :class="{ 'stat-tab': true, 'stat-tab-active': selectedTab === asin }"
        @click="linkToAsin(asin)"
      >
        <i class="fa fa-w fa-chart-line" />
        {{ asin }}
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
const props = defineProps(['selectedTab', 'listOfAsin'])
const selectedTab = props.selectedTab || ''
const listOfAsin = props.listOfAsin || []
const { query } = route

const linkToItemPriceTrend = () => {
  router.push({ path: '/amazon/item/itemPriceTrend', query })
}
const linkToAsin = (asin) => {
  // FIXME: 実際にはasinをuniq_item_codeに変える必要がある
  router.push({ path: '/amazon/item/itemPriceTrendSingle', query })
}
</script>
