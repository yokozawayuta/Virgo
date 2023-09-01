<template>
  <div class="item">
    <ItemBreadcrumbOld
      :catalogTitle="catalogTitle"
      :itemTitle="itemTitle"
      v-if="!form"
    />
    <div class="b-flex">
      <div class="stat-tab stat-tab-active">
        <span>
          <font-awesome-icon :icon="['fas', 'info-circle']" />
          {{ $t('$gotoItemDetail') }}
        </span>
      </div>
      <div
        class="stat-tab link"
        @click="
          form ? linkTo('shopItemDetailTrack') : linkTo('itemTrackFromItemList')
        "
      >
        <span>
          <font-awesome-icon :icon="['fas', 'eye']" />
          {{ $t('$trackItem') }}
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
import { defineComponent, toRefs, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'

import { getItemInfo, getCatalogs } from 'src/api/item'
import { filterParams } from 'src/util'

import { ItemBreadcrumbOld } from 'src/components/pages/item/'
import Daily from 'src/components/pages/item/itemRankTrend/Daily.vue'
import Monthly from 'src/components/pages/item/itemRankTrend/Monthly.vue'

export default defineComponent({
  name: 'itemRankTrendIndex',
  components: {
    ItemBreadcrumbOld,
    Monthly,
    Daily
  },
  props: ['isShop'],
  setup() {
    const route = useRoute()
    const router = useRouter()
    const state = reactive({
      catalogTitle: '',
      form: route.path.indexOf('/shop') > -1,
      market: route.query?.Cpage || 'rakuten',
      unique_item_codes: [],
      platform_shop_code: '',
      access_type: '',
      catalogId: '',
      itemTitle: 'Loading...'
    })

    const checkEncoded = (code) => {
      const regex = /[@:]/
      if (regex.test(code)) {
        return code
      } else {
        return decodeURIComponent(code)
      }
    }

    const checkParams = async () => {
      const query = route.query
      if (query?.unique_item_code !== '') {
        state.unique_item_codes = [query.unique_item_code]
      }
      if (query?.platform_shop_code !== '') {
        state.platform_shop_code = query.platform_shop_code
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
      if (
        query?.catalogId * 1 !== '' &&
        query?.catalogId !== undefined &&
        query?.catalogId * 1 !== 0 &&
        !state.catalogTitle
      ) {
        await getCatalogs({
          market: state.market || 'rakuten',
          catalog_id: query?.catalogId,
          need_count: 0
        }).then((res) => {
          state.catalogTitle = res.data?.data?.list?.[0]?.catalog_title
        })
      }

      if (query?.unique_item_code !== '' && query?.platform_shop_code === '') {
        const uic =
          state.platform_shop_code !== ''
            ? [query?.unique_item_code]
            : query?.unique_item_code

        const res = await getItemInfo({
          market: route.query?.Cpage || 'rakuten',
          unique_item_codes: [uic]
        })
        setItemTitle(res)
      } else if (query?.unique_item_code !== '') {
        const uic = checkEncoded(query.unique_item_code)
        const res = await getItemInfo({
          market: route.query?.Cpage || 'rakuten',
          unique_item_codes: [uic]
        })
        setItemTitle(res)
      }
    }
    const setItemTitle = (res) => {
      if (res.data.data.list[0]?.item_title) {
        state.itemTitle = res.data.data.list[0].item_title
      } else if (history.state?.itemTitle) {
        state.itemTitle = history.state.itemTitle
      } else {
        state.itemTitle = '(not set)'
      }
    }
    checkParams()
    const stateRef = toRefs(state)

    const linkTo = (name) => {
      const uic = checkEncoded(route.query?.unique_item_code)
      router.push({
        name,
        state: {},
        query: filterParams({
          Cpage: state.market,
          catalogId: route.query.catalogId,
          unique_item_codes: uic,
          type: 'price',
          cid_path: '',
          from: state.form,
          platform_shop_code: state.platform_shop_code,
          item_code: route.query?.item_code,
          type_local: route.query?.type_local
        })
      })
    }
    return {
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
  padding: 20px;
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
