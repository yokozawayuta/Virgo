<template>
  <div class="chart-table">
    <el-card v-if="result.list.length == 0" class="box-card">
      <p>{{ $t('$noResult') }}</p>
      <p>{{ $t('$changeShop') }}</p>
    </el-card>
    <el-card v-else class="box-card">
      <el-scrollbar height="450px">
        <div>
          <p>
            <span v-if="result.info.company_title">
              {{ result.info.company_title }}{{ $t('$companyOperates') }}
            </span>
            {{ result.info.shop_title }}{{ $t('$shopResult') }}、{{
              result.info.target_month
            }}{{ $t('$resultSummary') }}
          </p>
          <p>{{ result.info.market }}{{ $t('$top3SalesDisplay') }}</p>
          <br />
          <p>
            {{ $t('$clickForAnalysis') }}
          </p>
          <br />
          <div
            class="analytics-content"
            v-for="item in result.list"
            :key="item.competition_item.unique_item_code"
          >
            <p>{{ result.info.market }}</p>
            <p>
              <span
                v-for="(value, key, index) in item.category_path_title"
                :key="key"
              >
                <span v-if="index !== 0">></span>
                {{ value }}
                
              </span>
            </p>
            <p>
              {{
                changeRankingText(item.cur_rank, item.pre_rank, item.rank_diff)
              }}
            </p>
            <p v-if="item.competition_shop.length > 0">
              {{ $t('$nearestTopShop') }}
              <span
                v-for="shop in item.competition_shop"
                :key="shop.platform_shop_code"
              >
                {{ $t('$rankedAt') }}
                {{ shop.cur_rank }}{{ $t('$rankedAt') }}
                <el-link type="primary" @click="pushShopPage(shop.shop_title)">
                  {{ shop.shop_title }}
                </el-link>
              </span>
              {{ $t('$resultBecame') }}
            </p>
            <p>
              {{ $t('$excludingTopSales') }}
              {{ result.info.shop_title }}{{ $t('$excludingItem') }}
              <el-link
                type="primary"
                @click="
                  pushItemPage(
                    item.competition_item.item_title,
                    item.category_path_title
                  )
                "
              >
                <span v-html="item.competition_item.item_title"></span>
              </el-link>
              {{ $t('$salesRank') }}
            </p>
          </div>
        </div>
      </el-scrollbar>
    </el-card>

    <NDialog
      v-model="isShowDialog"
      style="width: 360px"
      :show-close="true"
      top="30vh"
      :append-to-body="true"
      class="report-ndialog"
      :close-on-click-modal="true"
      :close-on-press-escape="true"
    >
      <div>
        <p v-if="dialogType === 'item'">
          <span v-if="result.info.company_title">
            {{ result.info.company_title }}{{ $t('$companyOperates') }}
          </span>
          {{ $t('$itemAnalysis') }}
        </p>
        <p v-else-if="dialogType === 'shop'">
          <span v-if="result.info.company_title">
            {{ result.info.company_title }}{{ $t('$companyOperates') }}
          </span>
          {{ $t('$shopAnalysis') }}
        </p>
        <br />
        <p v-if="dialogType === 'item'">
          {{ $t('$itemAnalysis') }}
        </p>
        <p v-else-if="dialogType === 'shop'">
          {{ $t('$shopAnalysis') }}
        </p>
        <br />
        <p>
          {{ $t('$checkContract') }}
          <el-button type="text" @click="openGoogleForm">
            {{ $t('$clickHere') }}
          </el-button>
          {{ $t('$contactUs') }}
        </p>
      </div>
    </NDialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'

import { collect } from '@/api/collect'
import { NDialog } from '@/components'
import router from '@/router/index.js'
import store from '@/store/index.js'

const props = defineProps(['isMain', 'data'])

const state = reactive({
  ...props
})

const getAllAuth = (auth) => {
  return store.getters['example/getAllAuth'](auth)
}
const isStatTrendValid = getAllAuth('StatSimple')

const isRakutenShopValid = getAllAuth('RakutenShopController')

const isRakutenItemValid = getAllAuth('RakutenItemController')

const isYahooShopValid = getAllAuth('YahooShopController')

const isYahooItemValid = getAllAuth('YahooItemController')

const pushItemPage = (itemTitle, categoryPathTitle) => {
  const encodeItemTitle = encodeURIComponent(itemTitle)
  const categoryLength = Object.keys(categoryPathTitle).length
  const encodeCategory = encodeURIComponent(
    Object.keys(categoryPathTitle)[categoryLength - 1]
  )
  if (result.info.market === 'rakuten') {
    if (isRakutenItemValid && isStatTrendValid) {
      const params = {
        Cpage: 'rakuten',
        item_keyword_like: encodeItemTitle,
        cid_path: encodeCategory
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'searchItem'
      })
      window.open(routeData.href, '_blank')
    } else {
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  } else if (result.info.market === 'yahoo') {
    if (isYahooItemValid && isStatTrendValid) {
      const params = {
        Cpage: 'yahoo',
        item_keyword_like: encodeItemTitle,
        cid_path: encodeCategory
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'searchItem'
      })
      window.open(routeData.href, '_blank')
    } else {
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  }
}

const pushShopPage = (shopName) => {
  const encodeShopTitle = encodeURIComponent(shopName)
  if (result.info.market === 'rakuten') {
    if (isRakutenShopValid && isStatTrendValid) {
      const params = {
        Cpage: 'rakuten',
        shop_keyword_like: encodeShopTitle
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'shopSearch'
      })
      window.open(routeData.href, '_blank')
    } else {
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  } else if (result.info.market === 'yahoo') {
    if (isYahooShopValid && isStatTrendValid) {
      const params = {
        Cpage: 'yahoo',
        shop_keyword_like: encodeShopTitle
      }
      const routeData = router.resolve({
        query: { ...params },
        name: 'shopSearch'
      })
      window.open(routeData.href, '_blank')
    } else {
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  }
}

const openGoogleForm = () => {
  const params = {
    source: 'dashboard',
    destination: 'google',
    report_id: result.report_id,
    opt: 'shop'
  }

  if (dialogType.value === 'item') {
    params.opt = 'item'
  }
  collect(params)
  const url =
    'https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/viewform'
  window.open(url, '_blank')
}

// ダイアログを表示するためのもの
const isShowDialog = ref(false)
// shop or item
const dialogType = ref('shop')
// dialogShopName
const dialogShopName = ref('')

const result = reactive({
  info: {
    market: '',
    platform_shop_code: '',
    shop_title: 'ショップ',
    company_title: '会社',
    target_month: '2023-07'
  },
  list: [
    {
      category_path_title: {
        '1#0@1#100227@': 'lv1name',
        '1#0@1#100227@1#100228@': 'lv2name',
        '1#0@1#100227@1#100228@1#100229@': 'lv3name'
      },
      cur_rank: 101,
      pre_rank: 121,
      rank_diff: 20,
      competition_shop: [
        {
          platform_shop_code: '1#:@rakuten25',
          shop_title: '競合ショップA',
          cur_rank: 98
        },
        {
          platform_shop_code: '1#:@rakuten26',
          shop_title: '競合ショップB',
          cur_rank: 99
        },
        {
          platform_shop_code: '1#:@rakuten27',
          shop_title: '競合ショップC',
          cur_rank: 100
        }
      ],
      competition_item: {
        unique_item_code: '1#:@rakuten25#:@aaaaaaa',
        item_title: '競合アイテム',
        item_url: 'https://item.rakuten.co.jp/rakuten25/aaaaaaa'
      }
    }
  ],
  report_id: 0
})

const changeRankingText = (curRank, preRank, diff) => {
  let rankText = ''
  if (
    (preRank === 0 || preRank === undefined) &&
    (curRank === 0 || curRank === undefined)
  ) {
    rankText = 'ショップランキングが圏外から圏外と0ランクSTAYしました。'
  } else if (preRank === 0 || preRank === undefined) {
    rankText = `ショップランキングが圏外から${curRank}位になりました。おめでとうございます。`
  } else if (curRank === 0 || curRank === undefined) {
    rankText = `ショップランキングが${preRank}位から圏外になりました。`
  } else {
    let changeRank = 'STAY'
    if (preRank > curRank) {
      changeRank = 'UP'
    } else if (preRank < curRank) {
      changeRank = 'DOWN'
    }
    rankText = `ショップランキングが${preRank}位から${curRank}位と${diff}ランク${changeRank}しました。`
  }
  return rankText
}

onMounted(() => {
  if (state.isMain) {
    if (state.data?.info) {
      result.info = state.data.info
      result.list = state.data.list
      result.report_id = state.data.report_id
    }
  }
})
</script>

<style scoped>
.el-card {
  background-color: #f2f3f5;
  margin: 10px;
  width: 98%;
}

.box-card {
  height: 100%;
  width: 98%;
}
</style>
