<template>
  <h4>■ Sample Links（ Render Syntax sample ）</h4>
  <Render
    v-for="(item, index) in data"
    :key="index"
    :render="
      (h, scope, $index) => {
        return h('span', {}, [
          h(
            'a',
            {
              id: 'Link' + $index,
              style: 'font-size:18px; cursor:pointer',
              onClick: () => {
                linkTo(scope.name, scope.query)
              }
            },
            scope.title
          ),
          h('br', {}, '')
        ])
      }
    "
    :params="{
      name: item.name,
      query: item.query,
      title: item.text
    }"
    :index="index"
  />
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import Render from './Render'

export default defineComponent({
  name: 'SampleLink',
  components: { Render },
  setup() {
    const router = useRouter()
    const CATALOG_ID = 34635 // change your own
    // prettier-ignore
    const state = reactive({
      data: [
        // Rakuten
        { name: 'searchItem', query: { catalogId: 0 }, text: 'search（商品検索）R' },
        { name: 'catalogList', query: {}, text: 'catalogList（フォルダ一覧）R' },
        { name: 'itemListItem', query: { catalogId: 0 }, text: 'itemList（商品全閲覧）R' },
        { name: 'itemListItem', query: { catalogId: CATALOG_ID }, text: 'itemList（フォルダ内 - 商品一覧）R' },
        { name: 'itemTrend', query: { catalogId: CATALOG_ID }, text: 'trend（商品情勢）R' },
        { name: 'itemTrack', query: { catalogId: CATALOG_ID }, text: 'track（商品追跡）R' },
        { name: 'itemListTracks', query: { catalogId: 0, type: 'price' }, text: 'Price（価格追跡中リスト）R' },
        { name: 'itemListTracks', query: { catalogId: 0, type: 'title' }, text: 'Title（改名追跡中リスト）R' },
        { name: 'itemRankTrend', query: { catalogId: CATALOG_ID }, text: 'itemRanlTrend（商品詳細）R' },
        { name: 'itemCompareItem', query: {}, text: 'compare（商品比較）R' },
        { name: 'itemTrackFromItemList', query: {}, text: 'trackFromItemList（価格調整追跡）R' },
        // Yahoo
        { name: 'searchItem', query: { catalogId: 0, Cpage: 'yahoo' }, text: 'search（商品検索）Y' },
        { name: 'catalogList', query: { Cpage: 'yahoo' }, text: 'catalogList（フォルダ一覧）Y' },
        { name: 'itemListItem', query: { catalogId: 0, Cpage: 'yahoo' }, text: 'itemList（商品全閲覧）Y' },
        { name: 'itemListItem', query: { catalogId: CATALOG_ID, Cpage: 'yahoo' }, text: 'itemList（フォルダ内 - 商品一覧）Y' },
        { name: 'itemTrend', query: { catalogId: CATALOG_ID, Cpage: 'yahoo' }, text: 'trend（商品情勢）Y' },
        { name: 'itemTrack', query: { catalogId: CATALOG_ID, Cpage: 'yahoo' }, text: 'track（商品追跡）Y' },
        { name: 'itemListTracks', query: { catalogId: 0, type: 'price', Cpage: 'yahoo' }, text: 'Price（価格追跡中リスト）Y' },
        { name: 'itemListTracks', query: { catalogId: 0, type: 'title', Cpage: 'yahoo' }, text: 'Title（改名追跡中リスト）Y' },
        { name: 'itemRankTrend', query: { catalogId: CATALOG_ID, Cpage: 'yahoo' }, text: 'itemRanlTrend（商品詳細）Y' },
        { name: 'itemCompareItem', query: { Cpage: 'yahoo' }, text: 'compare（商品比較）Y' },
        { name: 'itemTrackFromItemList', query: { Cpage: 'yahoo' }, text: 'trackFromItemList（価格調整追跡）Y' },
        // Amazon
        { name: 'searchItem', query: { catalogId: 0, Cpage: 'amazon' }, text: 'search（商品検索）A' },
        { name: 'catalogList', query: { Cpage: 'amazon' }, text: 'catalogList（フォルダ一覧）A' },
        { name: 'itemListItem', query: { catalogId: 0, Cpage: 'amazon' }, text: 'itemList（商品全閲覧）A' },
        { name: 'itemListItem', query: { catalogId: CATALOG_ID, Cpage: 'amazon' }, text: 'itemList（フォルダ内 - 商品一覧）A' },
        { name: 'itemTrend', query: { catalogId: CATALOG_ID, Cpage: 'amazon' }, text: 'trend（商品情勢）A' },
        { name: 'itemTrack', query: { catalogId: CATALOG_ID, Cpage: 'amazon' }, text: 'track（商品追跡）A' },
        { name: 'itemRankTrend', query: { catalogId: CATALOG_ID, Cpage: 'amazon' }, text: 'itemRanlTrend（商品詳細）A' },
        { name: 'itemCompareItem', query: { Cpage: 'amazon' }, text: 'compare（商品比較）A' },
        { name: 'itemPriceTrend', query: { catalogId: CATALOG_ID }, text: 'AmazonPriceTrend（ASIN全体）A' },
        { name: 'itemPriceTrendSingle', query: { catalogId: 0 }, text: 'AmazonPriceTrendSingle（ASIN単体）A' }
        // No function in Amazon
        // { name: 'itemListTracks', query: { catalogId: 0, type: 'price', Cpage: 'yahoo' }, text: 'Price（価格追跡中リスト）Y' },
        // { name: 'itemListTracks', query: { catalogId: 0, type: 'title', Cpage: 'yahoo' }, text: 'Title（改名追跡中リスト）Y' },
        // { name: 'itemTrackFromItemList', query: { Cpage: 'amazon' }, text: 'trackFromItemList（価格調整追跡）Y' },
      ]
    })
    const linkTo = (name, state) => {
      if (router.currentRoute.value.name !== name) {
        router.push({ name, state, query: { ...state } })
      } else {
        router.push({ name, state, query: { ...state, type: 0 } })
      }
    }
    return {
      linkTo,
      ...toRefs(state)
    }
  }
})
</script>
