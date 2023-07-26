<template>
  <div>
    <el-card class="box-card">
      <div>
        <p>
          {{ state.companyName }}様の運営する{{ state.myShopTitle }}は、{{
            state.thisMonth
          }}において以下の結果となりました。
        </p>
        <p>各モールともに推定売上トップ3の第3階層を表示します。</p>
        <br />
        <p>
          なお、ショップ名、商品名、金額をクリックいただけると、ショップ分析、商品分析、成長機会分析へ遷移します。
        </p>
        <br />
        <p>{{ state.mall }}</p>
        <p>
          {{ state.cidLv1Name }} > {{ state.cidLv2Name }} >
          {{ state.cidLv3Name }}
        </p>
        <p>{{ changeRankingText() }}</p>
        <p>
          ・最も近い上位ショップは{{ state.topShop.ranking }}位の
          <el-link
            type="primary"
            @click="pushShopPage(state.topShop.shopTitle)"
          >
            {{ state.topShop.shopTitle }}
          </el-link>
          、 {{ state.middleShop.ranking }}位の
          <el-link
            type="primary"
            @click="pushShopPage(state.middleShop.shopTitle)"
          >
            {{ state.middleShop.shopTitle }}
          </el-link>
          、 {{ state.bottomShop.ranking }}位の
          <el-link
            type="primary"
            @click="pushShopPage(state.bottomShop.shopTitle)"
          >
            {{ state.bottomShop.shopTitle }}
          </el-link>
          となりました。
        </p>
        <p>
          ・当該ジャンルで{{ state.myShopTitle }}を除く上位売上商品は
          <el-link type="primary" @click="pushItemPage">
            {{ state.itemTitle }}
          </el-link>
          となりました
        </p>
      </div>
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
        <p v-if="(dialogType = item)">
          {{ state.myShopTitle }}様は商品分析を契約していません
        </p>
        <p v-else-if="(dialogType = shop)">
          {{ state.myShopTitle }}様はショップ分析を契約していません
        </p>
        <br />
        <p v-if="(dialogType = item)">
          {{
            state.itemTitle
          }}の詳細を確認するには、商品分析のご契約が必要です。
        </p>
        <p v-else-if="(dialogType = shop)">
          {{
            dialogShopName
          }}の詳細を確認するにはショップ分析のご契約が必要です。
        </p>
        <br />
        <p>
          契約内容のご確認・ご相談は
          <el-link
            type="primary"
            href="https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/"
          >
            こちら
          </el-link>
          までお気軽にお問い合わせください。
        </p>
      </div>
    </NDialog>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'

import { NDialog } from 'src/components'
import shop from 'src/i18n/ja/shop'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

const route = useRoute()
const market = ref(route.query.Cpage || 'rakuten')
if (!['rakuten', 'yahoo', 'amazon'].includes(market.value)) {
  router.push({ name: '404' })
}

const getAllAuthPro = (auth) => {
  return store.getters['example/getAllAuthPro'](auth)
}
const isStatTrendValid =
  getAllAuthPro('StatSimpleController') && !getAllAuthPro('StatSimpleInvisible')
console.log('業種分析: ', isStatTrendValid)
const isRakutenShopValid =
  getAllAuthPro('ShopController') && !getAllAuthPro('ShopInvisible')

const isRakutenItemValid =
  getAllAuthPro('ItemController') && !getAllAuthPro('ItemInvisible')

const isYahooShopValid =
  getAllAuthPro('YahooShopController') && !getAllAuthPro('YahooShopInvisible')

console.log('Yahooショップ分析: ', isYahooShopValid)
const isYahooItemValid =
  getAllAuthPro('YahooItemController') && !getAllAuthPro('YahooItemInvisible')

console.log('Yahoo商品分析: ', isYahooItemValid)

const pushItemPage = () => {
  if (market.value === 'rakuten') {
    if (!isRakutenItemValid) {
      console.log('商品ページに移動')
    } else {
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  } else if (market.value === 'yahoo') {
    if (isYahooItemValid) {
      console.log('商品ページに移動')
    } else {
      dialogType.value = 'item'
      isShowDialog.value = true
    }
  }
}

const pushShopPage = (shopName) => {
  if (market.value === 'rakuten') {
    if (!isRakutenShopValid) {
      console.log('ショップページに移動')
    } else {
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  } else if (market.value === 'yahoo') {
    if (isYahooShopValid) {
      console.log('ショップページに移動')
    } else {
      dialogType.value = 'shop'
      dialogShopName.value = shopName
      isShowDialog.value = true
    }
  }
}

// ダイアログを表示するためのもの
const isShowDialog = ref(false)
// shop or item
const dialogType = ref('shop')
// dialogShopName
const dialogShopName = ref('')

const state = reactive({
  companyName: '会社名',
  myShopTitle: 'ショップ名',
  thisMonth: '当月',
  mall: 'モール',
  cidLv1Name: 'ジャンルLv1',
  cidLv1Id: 12344,
  cidLv2Name: 'ジャンルLv2',
  cidLv2Id: 12344,
  cidLv3Name: 'ジャンルLv3',
  cidLv3Id: 12344,
  beforeMonthRanking: 4,
  thisMonthRanking: 1,
  topShop: {
    ranking: 1,
    shopTitle: '競合ショップ1',
    shopID: '12q'
  },
  middleShop: {
    ranking: 2,
    shopTitle: '競合ショップ2',
    shopID: '12q'
  },
  bottomShop: {
    ranking: 3,
    shopTitle: '競合ショップ3',
    shopID: '12q'
  },
  itemTitle: '商品名',
  itemId: 'dsre2'
})

const changeRankingText = () => {
  let rankText = ''
  if (
    (state.beforeMonthRanking === 0 ||
      state.beforeMonthRanking === undefined) &&
    (state.thisMonthRanking === 0 || state.thisMonthRanking === undefined)
  ) {
    rankText = 'ショップランキングが圏外から圏外と0ランクSTAYしました。'
  } else if (
    state.beforeMonthRanking === 0 ||
    state.beforeMonthRanking === undefined
  ) {
    rankText = `ショップランキングが圏外から${state.thisMonthRanking}位になりました。おめでとうございます。`
  } else if (
    state.thisMonthRanking === 0 ||
    state.thisMonthRanking === undefined
  ) {
    rankText = `ショップランキングが${state.beforeMonthRanking}位から圏外になりました。`
  } else {
    let different = 0
    let changeRank = 'STAY'
    if (state.beforeMonthRanking > state.thisMonthRanking) {
      different = state.beforeMonthRanking - state.thisMonthRanking
      changeRank = 'UP'
    } else if (state.beforeMonthRanking < state.thisMonthRanking) {
      different = state.thisMonthRanking - state.beforeMonthRanking
      changeRank = 'DOWN'
    }
    rankText = `ショップランキングが${state.beforeMonthRanking}位から${state.thisMonthRanking}位と${different}ランク${changeRank}しました。`
  }
  return rankText
}
</script>

<style scoped>
.el-card {
  background-color: #f2f3f5;
  margin: 10px;
}
</style>
