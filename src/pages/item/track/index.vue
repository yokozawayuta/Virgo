<template>
  test
  <Suspense>
    <item-bread-crumb :current-bread-crumb="currentBreadCrumb" />

    <template #fallback>
      <p>Loading...</p>
    </template>
  </Suspense>

  <item-list-tab :selected-tab="selectedTab">
    <item-track-search
      @change-bread-crumb="changeBreadCrumb"
    ></item-track-search>
  </item-list-tab>
</template>

<script setup>
import { ref } from 'vue'
import { $t } from 'src/boot/i18n'
import ItemBreadCrumb from 'src/components/pages/item/ItemBreadCrumb.vue'
import ItemListTab from 'src/components/pages/item/ItemListTab.vue'
// import ItemTrackSearch from 'src/components/pages/item/track/Search.vue'

const selectedTab = 'track'
const breadCrumb = [{ linkName: $t('$trackItem') }]

const currentBreadCrumb = ref([])

/**
 * パンくずを変更する
 * @param {object[]} value
 */
const changeBreadCrumb = (value) => {
  currentBreadCrumb.value = [...breadCrumb, ...value]
}

defineExpose(['selectedTab', 'currentBreadCrumb'])
</script>

<style scoped lang="scss"></style>
