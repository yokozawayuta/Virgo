<template>
  <div>
    test（ ※このページ使われてないのでパンくず置き場にする。
    昔の書き方に直したものです。 え、コレ使い方むずいな。
    誰か使い方わかった人に教えてもらおう。）
    <Suspense>
      <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
      <template #fallback>
        <p style="padding: 0 26px">Loading...</p>
      </template>
    </Suspense>
    <ItemListTab :selected-tab="selectedTab">
      <ItemTrackSearch @change-bread-crumb="changeBreadCrumb"></ItemTrackSearch>
    </ItemListTab>
  </div>
</template>

<script>
import { defineComponent, ref } from 'vue'

import { $t } from 'src/boot/i18n'

import ItemBreadCrumb from 'src/components/pages/item/ItemBreadCrumb.vue'
import ItemListTab from 'src/components/pages/item/ItemListTab.vue'

export default defineComponent({
  components: {
    ItemBreadCrumb,
    ItemListTab
  },
  setup() {
    const selectedTab = 'track'
    const currentBreadCrumb = ref([]) // currentBreadCrumb is not iteratable.
    const changeBreadCrumb = (value) => {
      currentBreadCrumb.value = value
    }
    return {
      selectedTab,
      currentBreadCrumb,
      changeBreadCrumb
    }
  }
})

/**
 *
 * 子コンポーネントに書いて、最低限動く？やつ。
 *
 * */
import { useRoute } from 'vue-router'

import { arrayToString } from 'src/util'
const route = useRoute()
const emit = defineEmits(['change-bread-crumb']) // emits[]でいい。
const catalogId = Number(arrayToString(route.query.catalogId) || '0')
function breadCrumb() {
  const ret = []
  ret.push({
    linkName: $t('$trackItem'), // 名前を変える
    routerParam: { query: { catalogId } } // リンク先を変える
  })
  return ret
}

// initでも良いし、何かの処理に混ぜても良い。
breadCrumb().then((data) => {
  emit('change-bread-crumb', data)
})
</script>
