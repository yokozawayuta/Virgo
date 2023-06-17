<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :itemTitle="itemTitle"
      v-if="isOld"
    />
    <Suspense v-else>
      <ItemBreadCrumb :current-bread-crumb="currentBreadCrumb" />
      <template #fallback>
        <p style="padding: 0 26px">Loading...</p>
      </template>
    </Suspense>
    <div class="b-flex">
      <div class="tab2 active2">
        <span>
          <q-icon name="fas fa-cubes"></q-icon>
          {{ $t('$gotoItemDetail') }}
        </span>
      </div>
      <div class="tab2 link" @click="linkTo('itemTrackFromItemList')">
        <span>
          <q-icon name="fas fa-chart-line"></q-icon>
          {{ $t('$trackFromItemList') }}
        </span>
      </div>
    </div>
    <div class="main-box item">
      <Monthly :parentState="stateRef" />
      <Daily :parentState="stateRef" />
    </div>
  </div>
</template>

<script>
import { defineComponent, toRefs, reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { getItemInfo } from 'src/api/item'

import { ItemBreadcrumbOld, ItemBreadCrumb } from 'src/components/pages/item/'

import Daily from 'src/pages/item/itemRankTrend/Daily'
import Monthly from 'src/pages/item/itemRankTrend/Monthly'

export default defineComponent({
  name: 'itemRankTrendindex',
  components: {
    ItemBreadcrumbOld,
    ItemBreadCrumb,
    Monthly,
    Daily
  },
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      catalogTitle: '',
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: [],
      platform_shop_code: '',
      access_type: '',
      catalogId: '',
      itemTitle: 'Loading...'
    })

    const checkParams = async () => {
      const query = route.query
      if (query?.unique_item_code !== '') {
        state.unique_item_codes = [query.unique_item_code]
      }
      if (query?.platform_shop_code !== '') {
        state.platform_shop_code = decodeURIComponent(query.platform_shop_code)
        state.access_type = 'shop'
      } else {
        state.access_type = 'item'
      }
      if (query?.catalogId !== '' && query?.catalogId !== undefined) {
        state.catalogTitle = query?.catalogTitle
      }
      if (history.state?.catalogTitle !== '') {
        state.catalogTitle = history.state?.catalogTitle
      }
      if (query?.unique_item_code !== '') {
        const res = await getItemInfo({
          market: route.query?.Cpage || 'rakuten',
          unique_item_codes: [query.unique_item_code]
        })
        state.itemTitle = res.data.data.list[0].item_title
      }
    }
    checkParams()
    const stateRef = toRefs(state)
    const linkTo = (name) => {
      router.push({
        name,
        state: {},
        query: {
          Cpage: state.market,
          catalogId: state.catalogId,
          unique_item_codes: route.query?.unique_item_code,
          type: 'price',
          cid_path: ''
        }
      })
    }
    // FIXME:
    // 古いパンくずリストを使うかどうか
    const isOld = true
    const currentBreadCrumb = ref([])
    return {
      isOld,
      currentBreadCrumb,
      stateRef,
      linkTo,
      checkParams,
      ...toRefs(state)
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  background: #fff;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  margin-bottom: 40px;
  padding: 0 20px 20px;
}

.tab2 {
  &.active2 {
    background: #fff;
  }

  &.link {
    background: transparent;

    &:hover {
      background: #fff;
    }
  }
}
</style>
