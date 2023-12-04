<template>
  <q-layout view="hhh lpr fff" v-if="load" style="min-width: 1200px">
    <!-- header -->
    <q-header class="header">
      <q-toolbar
        class="row items-center"
        style="padding-left: 15px; padding-right: 0"
      >
        <!-- Logo -->
        <div class="vertical-center imgPadding">
          <img
            class="logo b-pointer"
            src="~assets/img/Nint_EC_color_upper_logo.png"
            alt="Logo"
            @click="
              () => {
                getDefaultPage(market)
              }
            "
          />
        </div>

        <!-- 市场 -->
        <a
          style="color: red"
          class="b-pointer q-mr-md b-hover-underline"
          :href="noticeMessageUrl(noticeMessage?.[market]?.notice_id)"
          v-if="noticeMessage?.[market]?.notice_id"
          target="_blank"
        >
          {{ noticeMessage[market].title }}
        </a>
        <q-space />
        <div>
          <q-btn-dropdown
            class="market noMinWidth"
            no-caps
            :menu-offset="[0, 3]"
            content-style=" opacity:0.9;width:170px;z-index: 999999999999;"
          >
            <template #label>
              <span style="text-transform: capitalize">{{ market }}</span>
            </template>
            <q-list class="mlist">
              <q-item
                clickable
                v-close-popup
                :class="['mqitem', market === 'rakuten' ? 'marketActive' : '']"
              >
                <span @click="onItemClick('rakuten')" class="noDecoration">
                  Rakuten
                </span>
              </q-item>
              <q-item
                clickable
                v-close-popup
                :class="['mqitem', market === 'yahoo' ? 'marketActive' : '']"
              >
                <span @click="onItemClick('yahoo')" class="noDecoration">
                  Yahoo
                </span>
              </q-item>

              <q-item
                clickable
                v-close-popup
                :class="['mqitem', market === 'amazon' ? 'marketActive' : '']"
              >
                <span @click="onItemClick('amazon')" class="noDecoration">
                  Amazon
                </span>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  getAllAuthEnt('AllPlatform') &&
                  $route.fullPath.indexOf('/statEnt') > -1
                "
              >
                <a :href="url.url24" target="_blank" class="noDecoration">
                  すべて
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  getAllAuthEnt('ReportVisible') &&
                  $route.fullPath.indexOf('/statEnt') > -1
                "
              >
                <a :href="url.url25" target="_blank" class="noDecoration">
                  アドバンスレポート
                </a>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
        <div class="splitLine"></div>
        <template
          v-if="
            calculationMap?.get(market)?.list?.length > 1 &&
            ($route.fullPath.indexOf('/statPro') > -1 ||
              $route.fullPath.indexOf('/statEnt') > -1)
          "
        >
          <div>
            <div>
              <div class="b-flex">
                <span
                  style="
                    color: black;
                    margin-right: 10px;
                    font-size: 14px;
                    font-weight: 700;
                  "
                >
                  {{ $t('$condition25') }}
                </span>
                <span style="color: #f47459; font-size: 12px">
                  {{ calculationMap.get(market).tooltip }}
                </span>
              </div>
              <el-radio-group v-model="calculation" style="height: 20px">
                <el-radio
                  :label="item.value"
                  v-for="item in calculationMap.get(market).list"
                  :key="item.value"
                >
                  {{ item.label }}
                </el-radio>
              </el-radio-group>
            </div>
          </div>
          <div class="splitLine"></div>
        </template>

        <!-- 使用期限 -->
        <div class="serviceTime">
          <span>利用期限 {{ serviceTime }}</span>
        </div>
        <!-- 下拉框 -->
        <div>
          <q-btn-dropdown
            class="user"
            no-caps
            content-class="layoutMinWidth"
            :menu-offset="[-4, 7]"
            content-style="border-top-left-radius:unset;border-top-right-radius:unset; opacity:0.9; z-index: 999999999999;"
          >
            <template #label>
              {{ username }}
              <span class="menu">&nbsp;メニュー</span>
            </template>
            <q-list class="mlist">
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('recommandVisiable')"
              >
                <a :href="url.url26" target="_blank" class="noDecoration">
                  お薦め購入内容
                </a>
              </q-item>

              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('priceSimulationVisiable')"
              >
                <a :href="url.url27" target="_blank" class="noDecoration">
                  価格シミュレーション
                </a>
              </q-item>

              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('addPriceSimulationVisiable')"
              >
                <a :href="url.url28" target="_blank" class="noDecoration">
                  追加購入
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  getAllAuthOther('casestudyVisiable') &&
                  ($route.fullPath.indexOf('/growth') > -1 ||
                    $route.fullPath.indexOf('/statEnt') > -1)
                "
              >
                <a :href="url.url29" target="_blank" class="noDecoration">
                  導入企業例
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('noticeVisiable')"
              >
                <a :href="url.url30" target="_blank" class="noDecoration">
                  お知らせ
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  (getAllAuthPro('StatSimpleController') &&
                    !getAllAuthPro('StatSimpleInvisible')) ||
                  (getAllAuthPro('StatSimpleController') &&
                    !getAllAuthPro('YahooStatSimpleInvisible'))
                "
              >
                <a :href="url.url38" target="_blank" class="noDecoration">
                  自社ショップ確認／変更
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                @click="alert = true"
                class="mqitem logout"
              >
                <q-item-section>
                  <q-item-label>ログアウト</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </q-toolbar>
      <div class="nav" v-if="market === 'rakuten'">
        <a
          :class="['navItem']"
          :href="url.url2"
          target="_blank"
          v-if="authVisibleMap.rakuten.share"
        >
          ランク分析
        </a>

        <a
          :class="['navItem', tab === 'dashboard' ? 'navItemActive' : '']"
          :href="url.url130"
          v-if="authVisibleMap.rakuten.dashboard"
        >
          ダッシュボードβ版
        </a>

        <a
          :class="['navItem', tab === 'stat' ? 'navItemActive' : '']"
          :href="url.url100"
          v-if="authVisibleMap.rakuten.stat"
        >
          業種分析
        </a>

        <a
          :class="['navItem', tab === 'ent' ? 'navItemActive' : '']"
          :href="url.url101"
          v-if="!authVisibleMap.rakuten.stat && authVisibleMap.rakuten.ent"
        >
          業種分析
        </a>

        <a
          :class="['navItem', tab === 'analysis' ? 'navItemActive' : '']"
          :href="url.url32"
          v-if="authVisibleMap.rakuten.analysis"
        >
          成長機会分析
        </a>

        <a
          :class="['navItem', tab === 'shop' ? 'navItemActive' : '']"
          :href="url.url35"
          v-if="authVisibleMap.rakuten.shop"
        >
          ショップ分析
        </a>
        <a
          :class="['navItem', tab === 'item' ? 'navItemActive' : '']"
          :href="url.url37"
          v-if="authVisibleMap.rakuten.item"
        >
          商品分析
        </a>
        <a
          :class="['navItem', tab === 'notification' ? 'navItemActive' : '']"
          :href="url.url33"
          v-if="authVisibleMap.rakuten.notification"
        >
          通知設定
        </a>
        <a
          :class="['navItem', tab === 'F' ? 'navItemActive' : '']"
          :href="url.url7"
          v-if="!getAllAuthPro('HistoryInvisible')"
        >
          過去広告
        </a>
        <a
          :class="['navItem', tab === 'G' ? 'navItemActive' : '']"
          :href="url.url8"
          v-if="
            !getAllAuthPro('BrandInvisible') && getAllAuthPro('BrandController')
          "
        >
          ブランド分析
        </a>
        <a
          :class="['navItem', tab === 'H' ? 'navItemActive' : '']"
          :href="url.url9"
          v-if="!getAllAuthPro('EdcInvisible')"
        >
          EC Dr.
        </a>
        <a
          :class="['navItem', tab === 'I' ? 'navItemActive' : '']"
          :href="url.url10"
          v-if="
            !getAllAuthPro('SeoInvisible') && getAllAuthPro('SeoController')
          "
        >
          SEO分析
        </a>
        <a
          :class="['navItem', tab === 'person' ? 'navItemActive' : '']"
          :href="url.url13"
          v-if="authVisibleMap.rakuten.person"
        >
          アカウント
        </a>
        <a
          :class="['navItem']"
          href="https://www.nint.jp/cs-support/"
          target="_blank"
        >
          ヘルプセンター
        </a>
      </div>

      <div class="nav" v-else-if="market === 'yahoo'">
        <a
          :class="['navItem']"
          :href="url.url12"
          target="_blank"
          v-if="authVisibleMap.yahoo.share"
        >
          ランク分析
        </a>

        <a
          :class="['navItem', tab === 'dashboard' ? 'navItemActive' : '']"
          :href="url.url130"
          v-if="authVisibleMap.yahoo.dashboard"
        >
          ダッシュボードβ版
        </a>
        <a
          :class="['navItem', tab === 'stat' ? 'navItemActive' : '']"
          :href="url.url100"
          v-if="authVisibleMap.yahoo.stat"
        >
          業種分析
        </a>
        <a
          :class="['navItem', tab === 'ent' ? 'navItemActive' : '']"
          :href="url.url101"
          v-if="!authVisibleMap.yahoo.stat && authVisibleMap.yahoo.ent"
        >
          業種分析
        </a>
        <a
          :class="['navItem', tab === 'analysis' ? 'navItemActive' : '']"
          :href="url.url32"
          v-if="authVisibleMap.yahoo.analysis"
        >
          成長機会分析
        </a>

        <a
          :class="['navItem', tab === 'shop' ? 'navItemActive' : '']"
          :href="url.url35"
          v-if="authVisibleMap.yahoo.shop"
        >
          ショップ分析
        </a>
        <a
          :class="['navItem', tab === 'item' ? 'navItemActive' : '']"
          :href="url.url37"
          v-if="authVisibleMap.yahoo.item"
        >
          商品分析
        </a>
        <a
          :class="['navItem', tab === 'notification' ? 'navItemActive' : '']"
          :href="url.url33"
          v-if="authVisibleMap.yahoo.notification"
        >
          通知設定
        </a>
        <a
          :class="['navItem', tab === 'person' ? 'navItemActive' : '']"
          :href="url.url14"
          v-if="authVisibleMap.yahoo.person"
        >
          アカウント
        </a>
        <a
          :class="['navItem']"
          href="https://www.nint.jp/cs-support/"
          target="_blank"
        >
          ヘルプセンター
        </a>
      </div>

      <div class="nav" v-else-if="market === 'amazon'">
        <a
          :class="['navItem']"
          :href="url.url18"
          target="_blank"
          v-if="authVisibleMap.amazon.share"
        >
          ランク分析
        </a>
        <a
          :class="['navItem']"
          :href="url.url19"
          v-if="authVisibleMap.amazon.dashboard"
        >
          ダッシュボード
        </a>
        <a
          :class="['navItem', tab === 'stat' ? 'navItemActive' : '']"
          :href="url.url100"
          v-if="authVisibleMap.amazon.stat"
        >
          業種分析
        </a>

        <a
          :class="['navItem', tab === 'ent' ? 'navItemActive' : '']"
          :href="url.url101"
          v-if="!authVisibleMap.amazon.stat && authVisibleMap.amazon.ent"
        >
          業種分析
        </a>

        <a
          :class="['navItem', tab === 'analysis' ? 'navItemActive' : '']"
          :href="url.url32"
          v-if="authVisibleMap.amazon.analysis"
        >
          成長機会分析
        </a>

        <a
          :class="['navItem', tab === 'shop' ? 'navItemActive' : '']"
          :href="url.url35"
          v-if="authVisibleMap.amazon.shop"
        >
          ショップ分析
        </a>
        <a
          :class="['navItem', tab === 'item' ? 'navItemActive' : '']"
          :href="url.url36"
          v-if="authVisibleMap.amazon.item"
        >
          ASIN分析
        </a>
        <a
          :class="['navItem', tab === 'notification' ? 'navItemActive' : '']"
          :href="url.url33"
          v-if="authVisibleMap.amazon.notification"
        >
          通知設定
        </a>
        <a
          :class="['navItem', tab === 'person' ? 'navItemActive' : '']"
          :href="url.url15"
          v-if="authVisibleMap.amazon.person"
        >
          アカウント
        </a>
        <a
          :class="['navItem']"
          href="https://www.nint.jp/cs-support/"
          target="_blank"
        >
          ヘルプセンター
        </a>
      </div>
    </q-header>
    <!-- page -->

    <q-page-container
      :class="['container', 'mbgBlue']"
      v-if="error === 'expired'"
    >
      <q-page class="page-padding">
        <ErrorExpired />
      </q-page>
    </q-page-container>

    <q-page-container
      :class="['container', 'mbgBlue']"
      v-else-if="error === 'error'"
    >
      <q-page class="page-padding">
        <Error />
      </q-page>
    </q-page-container>

    <q-page-container :class="['container']" v-else-if="error === 'noAuth'">
      <q-page class="page-padding b-flex b-align-center b-justify-center">
        <ErrorNoAuth />
      </q-page>
    </q-page-container>

    <q-page-container :class="['container', 'mbgWhite']" v-else>
      <q-page class="page-padding">
        <router-view
          v-if="
            $route.fullPath.includes('stat') ||
            $route.fullPath.includes('asinTrend')
          "
        />
        <router-view v-else :key="$route.fullPath" />
      </q-page>
    </q-page-container>
    <!-- footer -->
    <q-footer class="footer row items-center">
      <div class="col-3 vertical-center">
        <img
          class="logo b-pointer"
          src="~assets/img/logoEC_white_landscape.png"
          alt="Logo"
          @click="scrollToTop"
        />
      </div>
      <q-space />
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/privacy"
        target="_blank"
      >
        プライバシーポリシー
      </a>
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/anti-social-forces"
        target="_blank"
      >
        反社会的勢力に対する基本方針
      </a>
      <a
        flat
        class="footer-btn"
        href="https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/viewform"
        target="_blank"
      >
        お問い合わせ
      </a>
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/company"
        target="_blank"
      >
        会社紹介
      </a>
      <a flat class="footer-btn" :href="url.url1" target="_blank">利用規約</a>
    </q-footer>
    <!-- drawer -->
  </q-layout>
  <q-dialog v-model="alert">
    <q-card class="q-pa-lg">
      <q-card-section>ログアウトしますか？</q-card-section>

      <q-card-actions align="center">
        <q-btn flat label="キャンセル" color="primary" v-close-popup />
        <q-btn
          flat
          label="ログアウト"
          color="primary"
          v-close-popup
          @click="logout"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>

  <form :action="url.url31" style="display: none" ref="form"></form>
</template>

<script>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
// import { useStore } from 'vuex'
import { useRoute } from 'vue-router'

import { useGtm } from '@gtm-support/vue-gtm'

import { getAllAuth, getNotices } from 'src/api/base.js'
import { getDateRange } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'
import { clearNintLocalStorage } from 'src/util/localstorage.js'

import Error from 'src/pages/Error'
import ErrorExpired from 'src/pages/ErrorExpired'
import ErrorNoAuth from 'src/pages/ErrorNoAuth'

export default {
  name: 'MainLayout',
  components: {
    ErrorExpired,
    Error,
    ErrorNoAuth
  },
  setup() {
    // const store = useStore()
    const route = useRoute()
    const tab = ref('analysis')

    const alert = ref(false)
    const form = ref(null)
    const market = ref(route.query.Cpage || 'rakuten')
    if (!['rakuten', 'yahoo', 'amazon'].includes(market.value)) {
      router.push({ name: '404' })
    }

    const url = computed(() => {
      return {
        url1: `${process.env.BASEURL}/site/page?view=rule`,

        url2: `${process.env.BASEURL}/share?market=0`,

        url7: `${process.env.BASEURL}/history`,
        url8: `${process.env.BASEURL}/brand`,
        url9: `${process.env.BASEURL}/edc`,
        url10: `${process.env.BASEURL}/rank`,

        url12: `${process.env.BASEURL}/share?market=1`,

        url18: `${process.env.BASEURL}/share?market=2`,
        url19: `${process.env.BASEURL}/top?Cpage=amazon`,

        url15: `${process.env.BASEURL}/personal?Cpage=amazon`,
        url14: `${process.env.BASEURL}/personal?Cpage=yahoo`,
        url13: `${process.env.BASEURL}/personal`,

        url24: `${process.env.BASEURL}/statPro/attributeAll/index`,
        url25: `${process.env.BASEURL}/statPro/report/index`,

        url26: `${process.env.BASEURL}/personal/recommand?Cpage=${market.value}`,
        url27: `${process.env.BASEURL}/personal/priceSimulation?Cpage=${market.value}`,
        url28: `${process.env.BASEURL}/personal/addPriceSimulation?Cpage=${market.value}`,
        url29: `${process.env.BASEURL}/site/casestudy?Cpage=${market.value}`,
        url30: `${process.env.BASEURL}/news/notice?Cpage=${market.value}`,

        url31: `${process.env.BASEURL}/site/logout`,

        url32: `${process.env.BASEURL}/v/growth/maker?Cpage=${market.value}`,
        url33: `${process.env.BASEURL}/v/notification?Cpage=${market.value}`,
        url23: `${process.env.BASEURL}/v/personal?Cpage==${market.value}`,
        url100: `${process.env.BASEURL}/v/statPro?Cpage=${market.value}`,
        url101: `${process.env.BASEURL}/v/statEnt?Cpage=${market.value}`,
        url130: `${process.env.BASEURL}/v/dashboard?Cpage=${market.value}`,
        url35: `${process.env.BASEURL}/v/shop?Cpage=${market.value}`,
        url38: `${process.env.BASEURL}/v/dashboard/my-shop`,
        url37: `${process.env.BASEURL}/v/item?Cpage=${market.value}`,
        url36: `${process.env.BASEURL}/v/item?Cpage=${market.value}`
      }
    })

    // 算法
    const calculation = computed({
      get: () => store.state.example.calculation[market.value],
      set: (newVal) => {
        store.commit('example/setCalculation', {
          market: market.value,
          calculation: newVal
        })
      }
    })
    const calculationMap = ref(null)
    function getCalculationMapList() {
      const alist = []
      let aDefault = ''

      if (getAllAuthEnt('AmazonCalculationBeta')) {
        alist.push({ label: $t('$condition32'), value: 'v3' })
        aDefault = 'v3'
      }
      if (getAllAuthEnt('AmazonCalculationV4')) {
        alist.push({ label: 'Beta', value: 'v4' })
        aDefault = 'v4'
      }
      if (getAllAuthEnt('AmazonCalculationBetaDefault')) {
        aDefault = 'v3'
      }
      if (getAllAuthEnt('AmazonCalculationV4Default')) {
        aDefault = 'v4'
      }

      const rlist = []
      let rDefault = ''

      if (getAllAuthEnt('RakutenCalculationV1')) {
        rlist.push({ label: $t('$condition31'), value: 'v1' })
        rDefault = 'v1'
      }
      if (getAllAuthEnt('RakutenCalculationV2')) {
        rlist.push({ label: $t('$condition32'), value: 'v2' })
        rDefault = 'v2'
      }
      if (getAllAuthEnt('RakutenCalculationV1Default')) {
        rDefault = 'v1'
      }
      if (getAllAuthEnt('RakutenCalculationV2Default')) {
        rDefault = 'v2'
      }

      const ylist = []
      let yDefault = ''

      if (getAllAuthEnt('YahooCalculationV1')) {
        ylist.push({ label: $t('$condition35'), value: 'v1' })
        yDefault = 'v1'
      }
      if (getAllAuthEnt('YahooCalculationV2')) {
        ylist.push({ label: $t('$condition36'), value: 'v2' })
        yDefault = 'v2'
      }
      if (getAllAuthEnt('YahooCalculationV1Default')) {
        yDefault = 'v1'
      }
      if (getAllAuthEnt('YahooCalculationV2Default')) {
        yDefault = 'v2'
      }

      calculationMap.value = new Map([
        [
          'amazon',
          {
            list: alist,
            tooltip: '',
            default: aDefault
          }
        ],
        [
          'rakuten',
          {
            list: rlist,
            tooltip: $t('$condition37'),
            default: rDefault
          }
        ],
        [
          'yahoo',
          {
            list: ylist,
            tooltip: '',
            default: yDefault
          }
        ]
      ])
    }

    function initCalculation() {
      if (route.query?.calculation) {
        calculation.value = route.query.calculation
      }
      if (!calculation.value) {
        calculation.value = calculationMap.value.get(market.value).default
      }
    }

    // 算法end
    function logout() {
      clearNintLocalStorage()
      form.value.submit()
    }
    const zoom = ref('')
    const keyDown = (e) => {
      zoom.value = window.innerWidth / 1200 > 1 ? 1 : window.innerWidth / 1200
    }
    onMounted(() => {
      zoom.value = window.innerWidth / 1200 > 1 ? 1 : window.innerWidth / 1200
      window.addEventListener('resize', keyDown)
    })
    onUnmounted(() => {
      window.removeEventListener('resize', keyDown, false)
    })
    const serviceTime = ref('')
    const username = ref('')

    const load = ref(false)
    const allAuthLoaded = ref(false)
    const noticeMessage = ref('')
    const noticeMessageUrl = (noticeId) =>
      `${process.env.BASEURL}/news/notice?Cpage=${market.value}&notice_id=${noticeId}`
    const authVisibleMap = ref({
      rakuten: {},
      yahoo: {},
      amazon: {}
    })

    async function checkExpired() {
      if (checkSimpleExpired()) {
        return true
      } else {
        const authRes = await getAllAuth()
        if (authRes?.data?.code !== 20000) {
          store.commit('example/setErrorExpired')
          return false
        }
        serviceTime.value = authRes.data.data?.info?.expireTime
        if (checkSimpleExpired()) {
          initAuth(authRes)
          return true
        } else {
          store.commit('example/setErrorExpired')
          return false
        }
      }
    }

    function checkSimpleExpired() {
      let now = new Date()
      now = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate()
      const serviceDate = new Date(serviceTime.value)
      now = new Date(now)
      if (serviceDate < now) {
        return false
      }
      return true
    }

    function handleAuth(resData) {
      store.commit('example/setAllAuth', resData)

      serviceTime.value = resData.info.expireTime
      username.value = resData.info.userName + '(' + resData.info.userRole + ')'
      checkExpired()
      setGtm(resData.info.userName)
      authVisibleMap.value = {
        rakuten: {
          dashboard: !getAllAuthPro('TopInvisible'),
          stat:
            (!getAllAuthPro('StatSimpleController') &&
              !getAllAuthPro('StatInvisible')) ||
            (getAllAuthPro('StatSimpleController') &&
              !getAllAuthPro('StatSimpleInvisible')),
          ent: getAllAuthEnt('RakutenPage'),
          shop:
            getAllAuthPro('ShopController') && !getAllAuthPro('ShopInvisible'),
          item:
            getAllAuthPro('ItemController') && !getAllAuthPro('ItemInvisible'),
          person:
            getAllAuthPro('PersonalController') &&
            !getAllAuthPro('PersonalInvisible'),
          share:
            getAllAuthPro('ShareController') &&
            !getAllAuthPro('ShareLinkInvisible'),
          analysis:
            getAllAuthEnt('RakutenPage') ||
            getAllAuthEnt('YahooPage') ||
            getAllAuthEnt('AmazonPage'),
          notification: getAllAuthPro('StatSimpleController')
        },
        yahoo: {
          dashboard: !getAllAuthPro('TopInvisible'),
          stat:
            (!getAllAuthPro('StatSimpleController') &&
              !getAllAuthPro('YahooStatInvisible')) ||
            (getAllAuthPro('StatSimpleController') &&
              !getAllAuthPro('YahooStatSimpleInvisible')),
          ent: getAllAuthEnt('YahooPage'),
          shop:
            getAllAuthPro('ShopController') &&
            !getAllAuthPro('YahooShopInvisible'),
          item:
            getAllAuthPro('ItemController') &&
            !getAllAuthPro('YahooItemInvisible'),
          person:
            getAllAuthPro('PersonalController') &&
            !getAllAuthPro('PersonalInvisible'),
          share:
            getAllAuthPro('ShareController') &&
            !getAllAuthPro('ShareLinkInvisible'),
          analysis:
            getAllAuthEnt('RakutenPage') ||
            getAllAuthEnt('YahooPage') ||
            getAllAuthEnt('AmazonPage'),
          notification: getAllAuthPro('StatSimpleController')
        },
        amazon: {
          dashboard: !getAllAuthPro('TopInvisible'),
          stat:
            (!getAllAuthPro('StatSimpleController') &&
              !getAllAuthPro('AmazonStatInvisible')) ||
            (getAllAuthPro('StatSimpleController') &&
              !getAllAuthPro('AmazonStatSimpleInvisible')),
          ent: getAllAuthEnt('AmazonPage'),
          shop:
            getAllAuthPro('ShopController') &&
            !getAllAuthPro('AmazonShopInvisible'),
          item:
            getAllAuthPro('ItemController') &&
            !getAllAuthPro('AmazonItemInvisible'),
          person:
            getAllAuthPro('PersonalController') &&
            !getAllAuthPro('PersonalInvisible'),
          share:
            getAllAuthPro('ShareController') &&
            !getAllAuthPro('ShareLinkInvisible'),
          analysis:
            getAllAuthEnt('RakutenPage') ||
            getAllAuthEnt('YahooPage') ||
            getAllAuthEnt('AmazonPage'),
          notification: getAllAuthPro('StatSimpleController')
        }
      }
    }
    function handleVersion(version) {
      localStorage.setItem('-version', version)
    }

    async function initAuth(authRes1) {
      let authRes = {}
      if (authRes1) {
        authRes = authRes1
      } else {
        authRes = await getAllAuth()
      }

      if (authRes.data.code === 20000) {
        const resData = authRes.data.data
        handleAuth(resData)
        handleVersion(authRes.data.authVersion)

        if (checkSimpleExpired()) {
          const res = await getNotices()

          if (res.data.code === 20000) {
            noticeMessage.value = res.data.data.data
          }

          const params = JSON.stringify({
            authData: authRes.data.data,
            noticeMessage: res.data.data.data
          })
          const key = '-htua'

          localStorage.setItem(key, btoa(unescape(encodeURIComponent(params))))

          if (!localStorage.getItem(market.value + 'shop-dateRange')) {
            const dateRes = await getDateRange({
              market: market.value || 'rakuten'
            })
            if (dateRes.data.code === 20000) {
              const params = JSON.stringify({
                monthRange: {
                  start: dateRes.data.data.month.start,
                  end: dateRes.data.data.month.end
                },
                dayRange: {
                  start: dateRes.data.data.day.start,
                  end: dateRes.data.data.day.end
                }
              })
              localStorage.setItem(market.value + 'shop-dateRange', params)
            }
          }
        }
      }
      getCalculationMapList()
      initCalculation()
      allAuthLoaded.value = true
    }

    async function getBaseAuth() {
      if (localStorage.getItem('-htua') != null) {
        const localStorageAuth = decodeURIComponent(
          escape(atob(localStorage.getItem('-htua')))
        )
        noticeMessage.value = JSON.parse(localStorageAuth).noticeMessage
        handleAuth(JSON.parse(localStorageAuth).authData)
        if (!localStorage.getItem(market.value + 'shop-dateRange')) {
          const dateRes = await getDateRange({
            market: market.value || 'rakuten'
          })
          if (dateRes.data.code === 20000) {
            const params = JSON.stringify({
              monthRange: {
                start: dateRes.data.data.month.start,
                end: dateRes.data.data.month.end
              },
              dayRange: {
                start: dateRes.data.data.day.start,
                end: dateRes.data.data.day.end
              }
            })
            localStorage.setItem(market.value + 'shop-dateRange', params)
          }
        }
        getCalculationMapList()
        initCalculation()
        allAuthLoaded.value = true
      } else {
        clearNintLocalStorage()
        await initAuth()
      }
    }
    getBaseAuth()

    const error = computed(() => store.getters['example/getError'])

    function setGtm(userName) {
      const gtm = useGtm()
      window.dataLayer = []
      window.dataLayer.push({
        uid: userName.replace('_a', '').replace('_y', '')
      })
      gtm.enable(true)
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }

    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }

    function getAllAuthOther(auth) {
      return store.getters['example/getAllAuthOther'](auth)
    }

    function getDefaultPage(market) {
      if (market === 'rakuten') {
        if (authVisibleMap.value.rakuten.dashboard) {
          router.push({ name: 'dashboard', query: { Cpage: 'rakuten' } })
        } else if (authVisibleMap.value.rakuten.stat) {
          window.location.href = url.value.url100.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.rakuten.ent) {
          window.location.href = url.value.url101.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.rakuten.shop) {
          router.push({ name: 'shopList', query: { Cpage: 'rakuten' } })
        } else if (authVisibleMap.value.rakuten.item) {
          router.push({ name: 'catalogList', query: { Cpage: 'rakuten' } })
        } else if (authVisibleMap.value.rakuten.person) {
          router.push({
            name: 'personalInformation',
            query: { Cpage: 'rakuten' }
          })
        } else if (authVisibleMap.value.rakuten.share) {
          window.location.href = url.value.url2.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.rakuten.analysis) {
          router.push({
            name: 'makerGrowth',
            query: { Cpage: 'rakuten' }
          })
        } else if (
          route.path.indexOf('/notification/') > -1 &&
          authVisibleMap.value.rakuten.notification
        ) {
          router.push({
            name: 'log',
            query: { Cpage: 'rakuten' }
          })
        } else {
          router.push({
            name: '404'
          })
        }
      } else if (market === 'yahoo') {
        if (authVisibleMap.value.yahoo.dashboard) {
          router.push({ name: 'dashboard', query: { Cpage: 'yahoo' } })
        } else if (authVisibleMap.value.yahoo.stat) {
          window.location.href = url.value.url100.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.yahoo.ent) {
          window.location.href = url.value.url101.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.yahoo.shop) {
          router.push({ name: 'shopList', query: { Cpage: 'yahoo' } })
        } else if (authVisibleMap.value.yahoo.item) {
          router.push({ name: 'catalogList', query: { Cpage: 'yahoo' } })
        } else if (authVisibleMap.value.yahoo.person) {
          router.push({
            name: 'personalInformation',
            query: { Cpage: 'yahoo' }
          })
        } else if (authVisibleMap.value.yahoo.share) {
          window.location.href = url.value.url12.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.yahoo.analysis) {
          router.push({
            name: 'makerGrowth',
            query: { Cpage: 'yahoo' }
          })
        } else if (
          route.path.indexOf('/notification/') > -1 &&
          authVisibleMap.value.yahoo.notification
        ) {
          router.push({
            name: 'log',
            query: { Cpage: 'yahoo' }
          })
        } else {
          router.push({
            name: '404'
          })
        }
      } else {
        if (authVisibleMap.value.amazon.dashboard) {
          window.location.href = url.value.url19
        } else if (authVisibleMap.value.amazon.stat) {
          window.location.href = url.value.url100.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.amazon.ent) {
          window.location.href = url.value.url101.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.amazon.shop) {
          router.push({ name: 'shopList', query: { Cpage: 'amazon' } })
        } else if (authVisibleMap.value.amazon.item) {
          router.push({ name: 'catalogList', query: { Cpage: 'amazon' } })
        } else if (authVisibleMap.value.amazon.person) {
          router.push({
            name: 'personalInformation',
            query: { Cpage: 'amazon' }
          })
        } else if (authVisibleMap.value.amazon.share) {
          window.location.href = url.value.url18.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market}`
          )
        } else if (authVisibleMap.value.amazon.analysis) {
          router.push({
            name: 'makerGrowth',
            query: { Cpage: 'amazon' }
          })
        } else if (
          route.path.indexOf('/notification/') > -1 &&
          authVisibleMap.value.amazon.notification
        ) {
          router.push({
            name: 'log',
            query: { amazon: 'yahoo' }
          })
        } else {
          router.push({
            name: '404'
          })
        }
      }
    }

    function onItemClick(newMarket) {
      market.value = newMarket
      if (
        route.path.indexOf('/dashboard') > -1 &&
        authVisibleMap.value[newMarket].dashboard
      ) {
        if (newMarket === 'amazon') {
          window.location.href = url.value.url19.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market.value}`
          )
        } else {
          router.push({ name: 'dashboard', query: { Cpage: newMarket } })
        }
      } else if (
        route.path.indexOf('/shop/') > -1 &&
        authVisibleMap.value[newMarket].shop
      ) {
        router.push({ name: 'shopList', query: { Cpage: newMarket } })
      } else if (
        route.path.indexOf('/item/') > -1 &&
        authVisibleMap.value[newMarket].item
      ) {
        if (newMarket === 'amazon') {
          window.location.href = url.value.url36
          return
        }
        router.push({ name: 'catalogList', query: { Cpage: newMarket } })
      } else if (
        route.path.indexOf('/statEnt') > -1 &&
        authVisibleMap.value[newMarket].ent
      ) {
        window.location.href = url.value.url101.replace(
          /Cpage=[a-zA-Z]+/g,
          `Cpage=${newMarket}`
        )
      } else if (
        route.path.indexOf('/statPro') > -1 &&
        authVisibleMap.value[newMarket].stat
      ) {
        window.location.href = url.value.url100.replace(
          /Cpage=[a-zA-Z]+/g,
          `Cpage=${newMarket}`
        )
      } else if (
        route.path.indexOf('/personal') > -1 &&
        authVisibleMap.value[newMarket].person
      ) {
        router.push({
          name: 'personalInformation',
          query: { Cpage: newMarket }
        })
      } else if (
        route.path.indexOf('/growth/') > -1 &&
        authVisibleMap.value[newMarket].analysis
      ) {
        router.push({
          name: 'makerGrowth',
          query: { Cpage: newMarket }
        })
      } else if (
        route.path.indexOf('/notification/') > -1 &&
        authVisibleMap.value[newMarket].notification
      ) {
        router.push({
          name: 'log',
          query: { Cpage: newMarket }
        })
      } else {
        getDefaultPage(newMarket)
      }
      getActiveTab()
    }

    function checkEnterAuth(newMarket) {
      if (
        route.path.indexOf('/dashboard') > -1 &&
        authVisibleMap.value[newMarket].dashboard
      ) {
        if (newMarket === 'amazon') {
          window.location.href = url.value.url19.replace(
            /Cpage=[a-zA-Z]+/g,
            `Cpage=${market.value}`
          )
        } else {
          return true
        }
      } else if (
        route.path.indexOf('/shop/') > -1 &&
        authVisibleMap.value[newMarket].shop
      ) {
        const searchAuth = {
          rakuten: 'NoShopSearch',
          yahoo: 'NoYahooShopSearch',
          amazon: 'NoAmazonShopSearch'
        }
        if (
          route.path.indexOf('/shop/search') > -1 &&
          getAllAuthPro(searchAuth[newMarket])
        ) {
          return false
        }
        return true
      } else if (route.path.indexOf('/marketing/') > -1) {
        const searchAuth = {
          rakuten: 'NoMarketingSearch',
          yahoo: 'NoYahooMarketingSearch',
          amazon: 'NoAmazonMarketingSearch'
        }
        const marketingInvisibleAuth = {
          rakuten: 'MarketingInvisible',
          yahoo: 'YahooMarketingInvisible',
          amazon: 'AmazonMarketingInvisible'
        }

        if (getAllAuthPro(marketingInvisibleAuth[newMarket])) {
          return false
        }

        if (
          route.path.indexOf('/marketing/search') > -1 &&
          getAllAuthPro(searchAuth[newMarket])
        ) {
          return false
        }
        return true
      } else if (
        route.path.indexOf('/item/') > -1 &&
        authVisibleMap.value[newMarket].item
      ) {
        // if (
        //   newMarket === 'amazon' &&
        //   !getAllAuthPro('ServicePackSuperAdmin') &&
        //   !getAllAuthPro('ServicePackAdmin')
        // ) {
        //   return false
        // }
        return true
      } else if (
        route.path.indexOf('/statEnt') > -1 &&
        authVisibleMap.value[newMarket].ent
      ) {
        return true
      } else if (
        route.path.indexOf('/statPro') > -1 &&
        authVisibleMap.value[newMarket].stat
      ) {
        return true
      } else if (
        route.path.indexOf('/growth/') > -1 &&
        authVisibleMap.value[newMarket].analysis
      ) {
        return true
      } else if (
        route.path.indexOf('/notification/') > -1 &&
        authVisibleMap.value[newMarket].notification
      ) {
        return true
      } else {
        return false
      }
    }

    function getActiveTab() {
      if (route.path.indexOf('/dashboard') > -1) {
        tab.value = 'dashboard'
      } else if (route.path.indexOf('/shop/') > -1) {
        tab.value = 'shop'
      } else if (route.path.indexOf('/marketing/') > -1) {
        tab.value = 'shop'
      } else if (route.path.indexOf('/item/') > -1) {
        tab.value = 'item'
      } else if (route.path.indexOf('/statEnt') > -1) {
        if (
          !authVisibleMap.value[market.value].stat &&
          authVisibleMap.value[market.value].ent
        ) {
          tab.value = 'ent'
        } else {
          tab.value = 'stat'
        }
      } else if (route.path.indexOf('/statPro') > -1) {
        tab.value = 'stat'
      } else if (route.path.indexOf('/growth/') > -1) {
        tab.value = 'analysis'
      } else if (route.path.indexOf('/notification/') > -1) {
        tab.value = 'notification'
      }
    }

    watch(
      [() => allAuthLoaded.value, () => route.fullPath],
      ([new1]) => {
        if (new1) {
          if (!checkExpired()) {
            load.value = true
            getActiveTab()
            return
          }
          if (checkEnterAuth(market.value)) {
            load.value = true
            getActiveTab()
          } else {
            load.value = true
            tab.value = ''
            store.commit('example/setErrorNoAuth')
          }
        }
      },
      {
        immediate: true
      }
    )

    function scrollToTop() {
      window.scrollTo(0, 0)
    }
    function getGtm(w, d, s, l, i) {
      w[l] = w[l] || []
      w[l].push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' })
      const f = d.getElementsByTagName(s)[0],
        j = d.createElement(s),
        dl = l !== 'dataLayer' ? '&l=' + l : ''
      j.async = true
      j.src = '//www.googletagmanager.com/gtm.js?id=' + i + dl
      f.parentNode.insertBefore(j, f)
    }
    const dataLayer = []
    dataLayer.push({
      uid: username.value.replace('_y', '')
    })
    setTimeout(function () {
      getGtm(window, document, 'script', 'dataLayer', 'GTM-TJNB8LZ')
    }, 300)
    watch(
      () => route.query.Cpage,
      async (newVal) => {
        if (!localStorage.getItem(market.value + 'shop-dateRange')) {
          const dateRes = await getDateRange({
            market: market.value || 'rakuten'
          })
          if (dateRes.data.code === 20000) {
            const params = JSON.stringify({
              monthRange: {
                start: dateRes.data.data.month.start,
                end: dateRes.data.data.month.end
              },
              dayRange: {
                start: dateRes.data.data.day.start,
                end: dateRes.data.data.day.end
              }
            })
            localStorage.setItem(market.value + 'shop-dateRange', params)
          }
        }
      },
      {
        deep: true
      }
    )

    return {
      url,
      onItemClick,
      tab,
      market,
      alert,
      form,
      logout,

      route,
      username,
      serviceTime,

      load,
      error,
      allAuthLoaded,
      getAllAuthPro,
      authVisibleMap,
      getAllAuthEnt,
      noticeMessage,
      getAllAuthOther,
      getDefaultPage,
      scrollToTop,
      zoom,
      noticeMessageUrl,
      calculationMap,
      calculation
    }
  }
}
</script>
<style lang="scss" scoped>
.footer {
  background: #0d54ac;
}

.header {
  background: #eff3fa;
}

.footer,
.container {
  padding-left: 19px;
  padding-right: 19px;
}

.logo {
  height: 30px;
}

.market {
  background-color: white;
  color: black;
  font-size: 14px;
  font-weight: normal;
  margin-right: 15px;
  width: 92px;
}

.user {
  color: black;
  font-size: 14px;
  font-weight: normal;
  margin-right: 10px;
}

.user:hover {
  color: black;
}
.user::before {
  box-shadow: unset;
}

.footer-btn {
  color: rgb(255 255 255 / 60%);
  padding: 17px 15px;
  text-decoration: none;
}

.footer-btn:hover {
  background-color: rgb(17 107 219 / 80%);
}

.navigate {
  background-color: white;
  background-image: linear-gradient(
    to right bottom,
    rgb(15 96 196 / 80%) 0%,
    rgb(13 84 172 / 80%) 100%
  );
}

.imgPadding {
  padding: 10px 15px 5px 0;
  margin-right: 20px;
}

.serviceTime {
  color: black;
  font-size: 13px;
  padding: 15px;
  width: 165px;
}

.serviceTime:hover {
  color: black;
  cursor: pointer;
}

:deep(.user .q-icon) {
  font-size: 17px;
  margin-left: 0;
}

:deep(.market .q-icon) {
  font-size: 17px;
  margin-left: 0;
}

:deep(.mqitem) {
  font-size: 14px;
  line-height: unset !important;
  min-height: unset;
  padding: 4px 20px;
}

:deep(.mqitem:hover) {
  background-color: rgb(13 84 172);
  color: #fff;

  a {
    color: #fff;
  }

  span {
    color: #fff;
  }
}

.menu {
  color: black;
  font-size: 14px;
}

.nav {
  background-color: white;
  background-image: linear-gradient(
    to right bottom,
    rgb(15 96 196 / 80%) 0%,
    rgb(13 84 172 / 80%) 100%
  );
  padding: 0 30px;
}

.nav .navItem {
  color: white;
  cursor: pointer;
  display: inline-block;
  max-width: 198px;
  min-width: 121px;
  padding: 14px 0;
  text-align: center;
  text-decoration: none;
  width: 8.33333%;
}

.nav .navItem:hover {
  background-color: rgb(13 84 172 / 80%);
}

.nav .navItemActive {
  background: #0d54ac;
}

.noDecoration {
  color: black;
  text-decoration: none;
  width: 100%;
}

.logout {
  border-top: 2px solid #eee;
}

.mlist {
  margin-bottom: 5px;
  margin-top: 5px;
}

.marketActive {
  background-color: #0d54ac;

  span {
    color: #fff;
  }
}

.market:hover {
  background-color: rgb(13 84 172 / 80%);
  border: 1px solid white;
  color: #fff;
}

.mbgBlue {
  background: #0c4d9e;
}

.mbgWhite {
  background: #f6f5f6;
}

.page-padding {
  padding-bottom: 40px;
}

.splitLine {
  border-right: 2px solid #95abd0;
  width: 1px;
  height: 40px;
  margin-left: 10px;
  margin-right: 10px;
}
</style>
