<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="item.path ? 'shop-hover-underline' : ''"
            @click="item.path ? goToPath(item) : ''"
          >
            {{ item.title }}
          </span>
        </template>
      </div>
      <div class="b-flex stat-tab-content">
        <div
          v-for="item in tabList"
          :key="item.type"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          @click="switchTab(item.path)"
        >
          <font-awesome-icon :icon="item.icon" class="b-mr-5" />
          {{ item.name }}
          <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
        </div>
      </div>
      <div class="tab-contents">
        <ItemAds v-if="tab === '1'"></ItemAds>
        <AdsAnalysis v-if="tab === '2'"></AdsAnalysis>
        <ItemAdd v-if="tab === '3'"></ItemAdd>
      </div>
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'boot/i18n.js'

import { getItemInfo } from 'src/api/item'
import { getShopTitle } from 'src/api/shop'
import router from 'src/router/index.js'
import { filterParams, getShopSession } from 'src/util/diff'

import ItemAds from './ItemAds.vue'
import AdsAnalysis from './adsAnalysis.vue'
import ItemAdd from './itemAdd.vue'
export default {
  components: { ItemAds, AdsAnalysis, ItemAdd },
  setup() {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      shopName: '',
      tab: route.currentRoute.value.name || 'itemList',
      unique_item_code: route.currentRoute.value.query.unique_item_code
        ? decodeURIComponent(route.currentRoute.value.query.unique_item_code)
        : '',
      platform_shop_code: route.currentRoute.value.query.platform_shop_code
        ? decodeURIComponent(route.currentRoute.value.query.platform_shop_code)
        : '',
      from: route.currentRoute.value.query.from || '',
      date: route.currentRoute.value.query.date || '',
      dateStart: route.currentRoute.value.query.date_start || '',
      dateEnd: route.currentRoute.value.query.date_end || '',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: [
        {
          type: '1',
          name: $t('$shop_item_ads'),
          icon: ['fas', 'cubes'],
          path: 'itemAds'
        },
        {
          type: '2',
          name: $t('$advertisementAnalysis'),
          icon: ['fas', 'calendar-days'],
          path: 'adsAnalysis'
        },
        {
          type: '3',
          name: $t('$trackItem'),
          icon: ['fas', 'eye'],
          path: 'itemAdd'
        }
      ]
    })
    watch(
      () => route.currentRoute.value.path,
      (newVal, oldval) => {
        state.breadCrumb = []
        state.breadCrumb.push(
          {
            title: state.market.replace(
              state.market[0],
              state.market[0].toUpperCase()
            )
          },
          { title: $t('$shopAnalysis') },
          { title: $t('$shop_all'), path: 'marketingList' }
        )
        if (state.from !== '') {
          state.breadCrumb.push(
            { title: $t('$advertisementAnalysis'), path: 'analysis' },
            {
              title: state.date + $t('$itemAdvertisement'),
              path: 'analysisItemList'
            }
          )
        } else {
          state.breadCrumb.push({
            title: $t('$itemAdvertisement'),
            path: 'topItemList'
          })
        }

        if (route.currentRoute.value.path.indexOf('/item/adList') > -1) {
          state.tab = '1'
          state.breadCrumb.push({ title: $t('$shop_item_ads') })
        } else if (
          route.currentRoute.value.path.indexOf('/item/adAnalysis') > -1
        ) {
          state.tab = '2'
          state.breadCrumb.push({ title: $t('$advertisementAnalysis') })
        } else if (route.currentRoute.value.path.indexOf('/item/track') > -1) {
          state.tab = '3'
          state.breadCrumb.push({ title: $t('$trackItem') })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )
    function getShopInfo() {
      const params = {
        market: state.market,
        platform_shop_code: state.platform_shop_code
      }
      if (getShopSession(state.platform_shop_code)) {
        state.breadCrumb.splice(3, 0, {
          title: getShopSession(state.platform_shop_code),
          path: 'list'
        })
        if (state.unique_item_code) {
          getItemDetail()
        }
      } else {
        getShopTitle(params).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb.splice(3, 0, {
              title: res.data.data.shop_title,
              path: 'list'
            })
            if (state.unique_item_code) {
              getItemDetail()
            }
          }
        })
      }
    }
    function getItemDetail() {
      const params = {
        market: state.market,
        unique_item_codes: [state.unique_item_code]
      }
      if (getShopSession(state.unique_item_code)) {
        if (state.from !== '') {
          state.breadCrumb.splice(6, 0, {
            title: getShopSession(state.unique_item_code),
            path: 'analysisItemList',
            unique_item_code: state.unique_item_code
          })
        } else {
          state.breadCrumb.splice(5, 0, {
            title: getShopSession(state.unique_item_code)
          })
        }
      } else {
        getItemInfo(params).then((res) => {
          if (res.data.code === 20000) {
            if (state.from !== '') {
              state.breadCrumb.splice(6, 0, {
                title: res.data.data.list[0].item_title,
                path: 'analysisItemList',
                unique_item_code: state.unique_item_code
              })
            } else {
              state.breadCrumb.splice(5, 0, {
                title: res.data.data.list[0].item_title
              })
            }
          }
        })
      }
    }
    getShopInfo()
    function goToPath(param) {
      if (param.path === 'topItemList') {
        router.push({
          name: 'topItemList',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          })
        })
      } else if (param.path === 'marketingList') {
        router.push({
          name: 'marketingList',
          query: filterParams({ Cpage: state.market })
        })
      } else if (param.path === 'analysisItemList') {
        router.push({
          name: 'analysisItemList',
          query: filterParams({
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code),
            date: state.date,
            unique_item_code: param.unique_item_code
              ? encodeURIComponent(param.unique_item_code)
              : '',
            from: state.from
          })
        })
      } else if (param.path === 'analysis') {
        router.push({
          name: 'analysis',
          query: {
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          }
        })
      } else {
        router.push({
          name: 'marketingList',
          query: {
            Cpage: state.market,
            platform_shop_code: encodeURIComponent(state.platform_shop_code)
          }
        })
      }
    }
    function switchTab(path) {
      router.push({
        name: path,
        query: filterParams({
          Cpage: state.market,
          unique_item_code: encodeURIComponent(state.unique_item_code),
          platform_shop_code: encodeURIComponent(state.platform_shop_code),
          date: state.date,
          from: state.from,
          date_start: state.dateStart,
          date_end: state.dateEnd
        })
      })
    }
    return {
      ...toRefs(state),
      goToPath,
      switchTab
    }
  }
}
</script>
<style lang="scss" scoped>
.content {
  background: #fff;
  border: 1px solid #ccc;
  min-height: 500px;
  padding: 20px;
}

.mainBox {
  background: white;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  padding: 20px 10px 60px;
}
</style>
