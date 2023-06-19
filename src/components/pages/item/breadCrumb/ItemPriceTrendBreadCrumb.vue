<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in state.breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <router-link v-if="item.routerParam" :to="generateURL(item.routerParam)">
        {{ item.linkName }}
      </router-link>
      <span v-else>{{ item.linkName }}</span>
    </template>
  </div>
</template>

<script setup>
import { reactive, watchEffect } from 'vue'

import { $t } from 'src/boot/i18n'
import { toCamelize, generateURL } from 'src/util'

const props = defineProps(['currentBreadCrumb'])

const market = 'amazon'

const state = reactive({
  defaultBreadCrumb: [
    { linkName: toCamelize(market) },
    { linkName: $t('$asinAnalysis') }
  ],
  breadCrumb: [],
  childBreadCrumb: [],
  isLoading: false
})

watchEffect(() => {
  state.breadCrumb = [
    ...state.defaultBreadCrumb,
    {
      linkName: $t('$allFolders'),
      routerParam: { path: '', name: 'catalogList', query: { Cpage: market } }
    },
    { linkName: $t('$all') }, // TODO: ALL == catalogListで冗長では？
    {
      linkName: $t('$asinList'),
      routerParam: { path: '', name: 'itemListItem', query: { Cpage: market } }
    },
    ...props.currentBreadCrumb
  ]
})
</script>

<style lang="scss" scoped>
a[href]:hover {
  text-decoration: underline;
}
</style>
