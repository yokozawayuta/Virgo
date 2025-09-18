<template>
  <div class="shop-content">
    <div>
      <div class="shop-breadCrumb">
        <template v-for="(item, index) in breadCrumb" :key="index">
          <span class="split" v-if="index !== 0">></span>
          <span
            :class="
              ['path', 'category'].includes(item.type)
                ? 'shop-hover-underline'
                : ''
            "
            @click="() => clickBreadcrumb(item)"
          >
            {{ item.title }}
          </span>
        </template>
      </div>
      <Calculation
        :market="market"
        :syncLocal="true"
        classType="save-to-local-type"
        @change="shopTrendRefSearch"
      ></Calculation>
      <div class="b-flex stat-tab-content">
        <a
          v-for="item in tabList"
          :key="item.type"
          @click.prevent="switchTab(item, $event)"
          :class="[tab === item.type ? 'stat-tab-active' : '', 'stat-tab']"
          :href="item.href"
        >
          <font-awesome-icon :icon="item.icon" class="b-mr-5" />
          <a>{{ item.name }}</a>

          <Tooltip v-if="item.tooltip" :msg="item.msg"></Tooltip>
        </a>
      </div>
      <div class="tab-contents">
        <ShopItems
          v-if="tab === '4'"
          ref="shopItemsRef"
          @changeBreadcrumb="changeBreadcrumb"
        ></ShopItems>
        <ShopTrend v-if="tab === '1'" ref="shopTrendRef"></ShopTrend>
        <StrategyCompare
          v-if="tab === '3'"
          @changeBreadcrumb="changeBreadcrumb"
          ref="strategyCompareRef"
        ></StrategyCompare>
        <CategoryCompare
          v-if="tab === '2'"
          @changeBreadcrumb="changeBreadcrumb"
          ref="categoryCompareRef"
        ></CategoryCompare>
      </div>
    </div>
    
    <!-- PDFエクスポートボタン -->
    <div class="pdf-export-container">
      <PdfExportButton 
        target-selector=".shop-content"
        :filename="`${market.charAt(0).toUpperCase() + market.slice(1)}_ショップ分析_ショップ比較_${new Date().toISOString().split('T')[0].replace(/-/g, '')}`"
        :include-csv="true"
      />
    </div>
  </div>
</template>
<script>
import { reactive, toRefs, watch, ref } from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import CategoryCompare from './categoryCompare/Index'
import ShopItems from './shopItems.vue'
import ShopTrend from './shopTrend/Index'
import StrategyCompare from './strategyCompare/Index'

import { $t } from '@/boot/i18n.js'
import Calculation from '@/components/Calculation'
import PdfExportButton from '@/components/PdfExportButton.vue'
import router from '@/router/index.js'
import { filterParams } from '@/util/diff'

export default {
  components: {
    ShopItems,
    ShopTrend,
    StrategyCompare,
    CategoryCompare,
    Calculation,
    PdfExportButton
  },
  name: 'shopCompare',
  setup() {
    const route = useRoute()
    const state = reactive({
      market: route.query?.Cpage || 'rakuten',
      cid_path: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      shopName: '',
      tab: route.path || 'shopItems',
      date_start: route.query?.date_start || '',
      date_end: route.query?.date_end || '',
      shopId: '',
      breadCrumb: [],
      type: '1',
      tabList: []
    })
    state.tabList = [
      {
        type: '1',
        name: $t('$shop_shop_compare'),
        icon: ['fas', 'chart-line'],
        path: 'shopTrend',
        href: `${process.env.BASEURL}/v/shop/compare/shopTrend?Cpage=${state.market}`
      },
      {
        type: '2',
        name: $t('$shop_category_compare'),
        icon: ['fas', 'bars-progress'],
        path: 'categoryCompare',
        href: `${process.env.BASEURL}/v/shop/compare/categoryCompare?Cpage=${state.market}`
      },
      {
        type: '3',
        name: $t('$shop_strategy_compare'),
        icon: ['fas', 'cubes'],
        path: 'strategyCompare',
        href: `${process.env.BASEURL}/v/shop/compare/strategyCompare?Cpage=${state.market}`
      },
      {
        type: '4',
        name: $t('$itemAll'),
        icon: ['fas', 'rectangle-list'],
        path: 'shopItems',
        href: `${process.env.BASEURL}/v/shop/compare/shopItems?Cpage=${state.market}`
      }
    ]
    if (state.market === 'amazon') {
      state.tabList.splice(1, 3)
    }

    watch(
      () => route.path,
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
          { title: $t('$shop_all'), path: 'shopList', type: 'path' }
        )

        if (route.path.indexOf('/shopItems') > -1) {
          state.tab = '4'

          state.breadCrumb.push({ title: $t('$itemAll') })
        } else if (route.path.indexOf('/shopTrend') > -1) {
          state.tab = '1'

          state.breadCrumb.push({ title: $t('$shop_shop_compare') })
        } else if (route.path.indexOf('/categoryCompare') > -1) {
          state.tab = '2'

          state.breadCrumb.push({ title: $t('$shop_category_compare') })
        } else if (route.path.indexOf('/strategyCompare') > -1) {
          state.tab = '3'

          state.breadCrumb.push({ title: $t('$shop_strategy_compare') })
        } else {
          state.tab = '1'

          state.breadCrumb.push({ title: $t('$ShopSituation') })
        }
      },
      {
        deep: true,
        immediate: true
      }
    )

    const categoryCompareRef = ref(null)
    const strategyCompareRef = ref(null)
    const shopItemsRef = ref(null)
    const map = {
      2: categoryCompareRef,
      3: strategyCompareRef,
      4: shopItemsRef
    }
    function switchTab(breadCrumb, $event) {
      if ($event.ctrlKey || $event.metaKey) {
        window.open(breadCrumb.href)
      } else {
        if (breadCrumb.path === 'shopTrend') {
          router.push({ name: breadCrumb.path, query: { Cpage: state.market } })
        } else if (breadCrumb.path === 'categoryCompare') {
          router.push({
            name: breadCrumb.path,
            query: filterParams({
              Cpage: state.market,
              date_start: state.date_start,
              date_end: state.date_end,
              cid_path: encodeURIComponent(
                map[state.tab]?.value?.getCid() || ''
              )
            })
          })
        } else if (breadCrumb.path === 'strategyCompare') {
          router.push({
            name: breadCrumb.path,
            query: filterParams({
              Cpage: state.market,
              date_start: state.date_start,
              date_end: state.date_end,
              cid_path: encodeURIComponent(
                map[state.tab]?.value?.getCid() || ''
              )
            })
          })
        } else {
          router.push({
            name: breadCrumb.path,
            query: filterParams({
              Cpage: state.market,
              cid_path: encodeURIComponent(
                map[state.tab]?.value?.getCid() || ''
              )
            })
          })
        }
      }
    }

    function changeBreadcrumb(categoryArr) {
      state.breadCrumb = state.breadCrumb.slice(0, 4)
      categoryArr.forEach((item, index) => {
        const obj = {
          type: 'category',
          title: item.cid_path_title.replace(/[(].*[)]/g, ''),
          cid: item.cid_path,
          level: index + 1
        }
        state.breadCrumb.push(obj)
      })
    }

    function goToPath(type, code) {
      router.push({
        name: type,
        query: filterParams({
          Cpage: state.market
        })
      })
    }

    const clickBreadcrumb = debounce(function clickBreadcrumb(item) {
      if (item.type === 'path') {
        goToPath(item.path)
      } else if (item.type === 'category') {
        map[state.tab].value.resetBreadcrumb(item)
      }
    }, 500)

    const shopTrendRef = ref(null)
    function shopTrendRefSearch() {
      if (state.tab === '1') {
        shopTrendRef.value.pageSearch()
      } else if (state.tab === '2') {
        categoryCompareRef.value.submitForm()
      } else if (state.tab === '3') {
        strategyCompareRef.value.submitForm()
      } else if (state.tab === '4') {
        shopItemsRef.value.submitForm()
      }
    }
    return {
      ...toRefs(state),
      switchTab,
      goToPath,
      changeBreadcrumb,
      clickBreadcrumb,
      categoryCompareRef,
      strategyCompareRef,
      shopItemsRef,
      shopTrendRef,
      shopTrendRefSearch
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

.pdf-export-container {
  position: fixed;
  bottom: 560px;
  right: 20px;
  z-index: 1000;
}
</style>
