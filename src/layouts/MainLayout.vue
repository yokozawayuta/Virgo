<template>
  <q-layout view="hhh lpr fff" v-if="load" style="min-width: 1200px">
    <!-- header -->
    <q-header class="header">
      <q-toolbar
        class="row items-center"
        style="padding-left: 15px; padding-right: 0"
      >
        <!-- Logo -->
        <div
          v-if="$route.fullPath.indexOf('/purchase') === -1"
          class="vertical-center imgPadding"
        >
          <img
            class="logo b-pointer"
            src="~assets/img/logoEC_white_landscape.png"
            alt="Logo"
            @click="
              () => {
                getDefaultPage(market)
              }
            "
          />
        </div>
        <div v-else class="vertical-center imgPadding2">
          <img
            class="logo2 b-pointer"
            src="~assets/img/purchase/purchase_logo.svg"
            alt="Logo"
          />
        </div>
        <q-space />
        <!-- 市场 -->
        <a
          class="b-pointer q-mr-md b-hover-underline"
          style="color: red"
          :href="noticeMessageUrl(noticeMessage?.[market]?.id)"
          v-if="noticeMessage?.[market]?.id"
          target="_blank"
        >
          {{ noticeMessage[market].title }}
        </a>

        <div v-if="$route.fullPath.indexOf('/purchase') === -1">
          <q-btn-dropdown
            class="market noMinWidth"
            no-caps
            :menu-offset="[0, 3]"
            content-style=" opacity:0.9;width:170px;z-index: 999999999999;"
          >
            <template #label>
              <span v-if="allPlatform">
                {{ $t('$layouts_all') }}
              </span>
              <span style="text-transform: capitalize" v-else>
                {{ market }}
              </span>
            </template>
            <q-list class="mlist">
              <q-item
                clickable
                v-close-popup
                :class="[
                  'mqitem',
                  market === 'rakuten' && !allPlatform ? 'marketActive' : ''
                ]"
              >
                <span @click="onItemClick('rakuten')" class="noDecoration">
                  {{ $t('$layouts_market_rakuten') }}
                </span>
              </q-item>
              <q-item
                clickable
                v-close-popup
                :class="[
                  'mqitem',
                  market === 'yahoo' && !allPlatform ? 'marketActive' : ''
                ]"
              >
                <span @click="onItemClick('yahoo')" class="noDecoration">
                  {{ $t('$layouts_market_yahoo') }}
                </span>
              </q-item>

              <q-item
                clickable
                v-close-popup
                :class="[
                  'mqitem',
                  market === 'amazon' && !allPlatform ? 'marketActive' : ''
                ]"
              >
                <span @click="onItemClick('amazon')" class="noDecoration">
                  {{ $t('$layouts_market_amazon') }}
                </span>
              </q-item>
              <q-item
                clickable
                v-close-popup
                :class="['mqitem', allPlatform ? 'marketActive' : '']"
                v-if="
                  getAllAuth('StatEntAllPlatform') &&
                  ($route.fullPath.indexOf('/statEnt') > -1 ||
                    $route.fullPath.indexOf('/attributeAll') > -1)
                "
              >
                <a :href="url.url24" target="_blank" class="noDecoration">
                  {{ $t('$layouts_market_all_platform') }}
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  getAllAuth('StatEntReport') &&
                  ($route.fullPath.indexOf('/statEnt') > -1 ||
                    $route.fullPath.indexOf('/attributeAll') > -1)
                "
              >
                <a :href="url.url25" target="_blank" class="noDecoration">
                  {{ $t('$layouts_advanced_report') }}
                </a>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
        <!-- 使用期限 -->
        <div
          class="serviceTime"
          v-if="$route.fullPath.indexOf('/purchase') === -1"
        >
          <span>{{ $t('$layouts_expires_in') }} {{ serviceTime }}</span>
        </div>
        <!-- // FIXME: Nint仕入れの利用期限を表示する。-->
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
              <span class="menu">&nbsp;{{ $t('$layouts_user_menu') }}</span>
            </template>
            <q-list class="mlist">
              <q-item clickable v-close-popup class="mqitem">
                <a :href="url.url27" target="_blank" class="noDecoration">
                  {{ $t('$layouts_price_simulation') }}
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  $route.fullPath.indexOf('/growth') > -1 ||
                  $route.fullPath.indexOf('/statEnt') > -1 ||
                  $route.fullPath.indexOf('/attributeAll') > -1
                "
              >
                <a :href="url.url29" target="_blank" class="noDecoration">
                  {{ $t('$layouts_case_studies') }}
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuth('NewsController')"
              >
                <a :href="url.url30" target="_blank" class="noDecoration">
                  {{ $t('$layouts_news') }}
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuth('StatSimple')"
              >
                <a :href="url.url38" target="_blank" class="noDecoration">
                  {{ $t('$layouts_shop_settings') }}
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                @click="alert = true"
                class="mqitem logout"
              >
                <q-item-section>
                  <q-item-label>{{ $t('$layouts_logout') }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
        <!-- lang -->
        <div>
          <q-btn-dropdown
            class="market noMinWidth"
            no-caps
            :menu-offset="[0, 3]"
            content-class="lang-item"
          >
            <template #label>
              <span style="text-transform: capitalize">
                {{ langDisplay }}
              </span>
            </template>
            <q-list class="langlist">
              <q-item clickable v-close-popup>
                <span @click="clickLang('ja')" class="noDecoration">
                  日本語
                </span>
              </q-item>
              <q-item clickable v-close-popup>
                <span @click="clickLang('en-us')" class="noDecoration">
                  English
                </span>
              </q-item>
              <q-item clickable v-close-popup>
                <span @click="clickLang('zh-cn')" class="noDecoration">
                  中文
                </span>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </q-toolbar>
      <div class="nav" v-if="market === 'rakuten'">
        <a
          :class="['navItem', tab === 'share' ? 'navItemActive' : '']"
          :href="url.url2"
          v-if="
            authVisibleMap.rakuten.share &&
            $route.fullPath.indexOf('/purchase') === -1
          "
        >
          {{ $t('$layouts_rank_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'dashboard' ? 'navItemActive' : '']"
          :href="url.url130"
          v-if="authVisibleMap.rakuten.dashboard"
        >
          {{ $t('$layouts_dashboard_beta') }}
        </a>

        <a
          :class="['navItem', tab === 'stat' ? 'navItemActive' : '']"
          :href="url.url100"
          v-if="authVisibleMap.rakuten.stat"
        >
          {{ $t('$layouts_industry_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'ent' ? 'navItemActive' : '']"
          :href="url.url101"
          v-if="!authVisibleMap.rakuten.stat && authVisibleMap.rakuten.ent"
        >
          {{ $t('$layouts_industry_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'analysis' ? 'navItemActive' : '']"
          :href="url.url32"
          v-if="authVisibleMap.rakuten.analysis"
        >
          {{ $t('$layouts_growth_opportunity_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'shop' ? 'navItemActive' : '']"
          :href="url.url35"
          v-if="authVisibleMap.rakuten.shop"
        >
          {{ $t('$layouts_shop_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'item' ? 'navItemActive' : '']"
          :href="url.url37"
          v-if="authVisibleMap.rakuten.item"
        >
          {{ $t('$layouts_item_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'purchase' ? 'navItemActive' : '']"
          :href="url.url50"
          v-if="authVisibleMap.rakuten.purchase"
        >
          {{ $t('$layouts_purchase') }}
        </a>
        <a
          :class="['navItem', tab === 'chat' ? 'navItemActive' : '']"
          :href="url.url_chat"
          target="_blank"
        >
          {{ $t('$layouts_chat_commerce') }}
        </a>
        <a
          :class="['navItem', tab === 'notification' ? 'navItemActive' : '']"
          :href="url.url33"
          v-if="authVisibleMap.rakuten.notification"
        >
          {{ $t('$layouts_notification_settings') }}
        </a>
        <!-- <a
          :class="['navItem', tab === 'F' ? 'navItemActive' : '']"
          :href="url.url7"
          v-if="!getAllAuthPro('HistoryInvisible')"
        >
          過去広告
        </a> -->
        <!-- <a
          :class="['navItem', tab === 'G' ? 'navItemActive' : '']"
          :href="url.url8"
          v-if="
            !getAllAuthPro('BrandInvisible') && getAllAuthPro('BrandController')
          "
        >
          ブランド分析
        </a> -->
        <!-- <a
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
        </a> -->
        <a
          :class="['navItem', tab === 'person' ? 'navItemActive' : '']"
          :href="url.url23"
          v-if="authVisibleMap.rakuten.person"
        >
          {{ $t('$layouts_account') }}
        </a>
        <a
          :class="['navItem']"
          href="https://nint.notion.site/Nint-ECommerce-1c2173b00878805e9a7cdcde8af945c3"
          target="_blank"
        >
          {{ $t('$layouts_help_center') }}
        </a>
        <a
          :class="['navItem', tab === 'plan' ? 'navItemActive' : '']"
          :href="url.url40"
        >
          {{ $t('$layouts_improvement_plan') }}
          <el-badge
            v-if="unreadCount > 0"
            :value="unreadCount"
            class="item"
          ></el-badge>
        </a>
      </div>

      <div class="nav" v-else-if="market === 'yahoo'">
        <a
          :class="['navItem', tab === 'share' ? 'navItemActive' : '']"
          :href="url.url2"
          v-if="authVisibleMap.yahoo.share"
        >
          {{ $t('$layouts_rank_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'dashboard' ? 'navItemActive' : '']"
          :href="url.url130"
          v-if="authVisibleMap.yahoo.dashboard"
        >
          {{ $t('$layouts_dashboard_beta') }}
        </a>
        <a
          :class="['navItem', tab === 'stat' ? 'navItemActive' : '']"
          :href="url.url100"
          v-if="authVisibleMap.yahoo.stat"
        >
          {{ $t('$layouts_industry_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'ent' ? 'navItemActive' : '']"
          :href="url.url101"
          v-if="!authVisibleMap.yahoo.stat && authVisibleMap.yahoo.ent"
        >
          {{ $t('$layouts_industry_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'analysis' ? 'navItemActive' : '']"
          :href="url.url32"
          v-if="authVisibleMap.yahoo.analysis"
        >
          {{ $t('$layouts_growth_opportunity_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'shop' ? 'navItemActive' : '']"
          :href="url.url35"
          v-if="authVisibleMap.yahoo.shop"
        >
          {{ $t('$layouts_shop_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'item' ? 'navItemActive' : '']"
          :href="url.url37"
          v-if="authVisibleMap.yahoo.item"
        >
          {{ $t('$layouts_item_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'purchase' ? 'navItemActive' : '']"
          :href="url.url50"
          v-if="authVisibleMap.yahoo.purchase"
        >
          {{ $t('$layouts_purchase') }}
        </a>
        <a
          :class="['navItem', tab === 'chat' ? 'navItemActive' : '']"
          :href="url.url_chat"
          target="_blank"
        >
          {{ $t('$layouts_chat_commerce') }}
        </a>
        <a
          :class="['navItem', tab === 'notification' ? 'navItemActive' : '']"
          :href="url.url33"
          v-if="authVisibleMap.yahoo.notification"
        >
          {{ $t('$layouts_notification_settings') }}
        </a>
        <a
          :class="['navItem', tab === 'person' ? 'navItemActive' : '']"
          :href="url.url23"
          v-if="authVisibleMap.yahoo.person"
        >
          {{ $t('$layouts_account') }}
        </a>
        <a
          :class="['navItem']"
          href="https://nint.notion.site/Nint-ECommerce-1c2173b00878805e9a7cdcde8af945c3"
          target="_blank"
        >
          {{ $t('$layouts_help_center') }}
        </a>
        <a
          :class="['navItem', tab === 'plan' ? 'navItemActive' : '']"
          :href="url.url40"
        >
          {{ $t('$layouts_improvement_plan') }}
          <el-badge
            v-if="unreadCount > 0"
            :value="unreadCount"
            class="item"
          ></el-badge>
        </a>
      </div>

      <div class="nav" v-else-if="market === 'amazon'">
        <a
          :class="['navItem', tab === 'share' ? 'navItemActive' : '']"
          :href="url.url2"
          v-if="authVisibleMap.amazon.share"
        >
          {{ $t('$layouts_rank_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'dashboard' ? 'navItemActive' : '']"
          :href="url.url130"
          v-if="authVisibleMap.amazon.dashboard"
        >
          {{ $t('$layouts_dashboard_beta') }}
        </a>

        <a
          :class="['navItem', tab === 'stat' ? 'navItemActive' : '']"
          :href="url.url100"
          v-if="authVisibleMap.amazon.stat"
        >
          {{ $t('$layouts_industry_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'ent' ? 'navItemActive' : '']"
          :href="url.url101"
          v-if="!authVisibleMap.amazon.stat && authVisibleMap.amazon.ent"
        >
          {{ $t('$layouts_industry_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'analysis' ? 'navItemActive' : '']"
          :href="url.url32"
          v-if="authVisibleMap.amazon.analysis"
        >
          {{ $t('$layouts_growth_opportunity_analysis') }}
        </a>

        <a
          :class="['navItem', tab === 'shop' ? 'navItemActive' : '']"
          :href="url.url35"
          v-if="authVisibleMap.amazon.shop"
        >
          {{ $t('$layouts_shop_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'item' ? 'navItemActive' : '']"
          :href="url.url36"
          v-if="authVisibleMap.amazon.item"
        >
          {{ $t('$layouts_asin_analysis') }}
        </a>
        <a
          :class="['navItem', tab === 'purchase' ? 'navItemActive' : '']"
          :href="url.url50"
          v-if="authVisibleMap.amazon.purchase"
        >
          {{ $t('$layouts_purchase') }}
        </a>
        <a
          :class="['navItem', tab === 'chat' ? 'navItemActive' : '']"
          :href="url.url_chat"
          target="_blank"
        >
          {{ $t('$layouts_chat_commerce') }}
        </a>
        <a
          :class="['navItem', tab === 'notification' ? 'navItemActive' : '']"
          :href="url.url33"
          v-if="authVisibleMap.amazon.notification"
        >
          {{ $t('$layouts_notification_settings') }}
        </a>
        <a
          :class="['navItem', tab === 'person' ? 'navItemActive' : '']"
          :href="url.url23"
          v-if="authVisibleMap.amazon.person"
        >
          {{ $t('$layouts_account') }}
        </a>
        <a
          :class="['navItem']"
          href="https://nint.notion.site/Nint-ECommerce-1c2173b00878805e9a7cdcde8af945c3"
          target="_blank"
        >
          {{ $t('$layouts_help_center') }}
        </a>
        <a
          :class="['navItem', tab === 'plan' ? 'navItemActive' : '']"
          :href="url.url40"
        >
          {{ $t('$layouts_improvement_plan') }}
          <el-badge
            v-if="unreadCount > 0"
            :value="unreadCount"
            class="item"
          ></el-badge>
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

    <q-page-container
      :class="['container', 'mbgWhite', 'main-container']"
      v-else
    >
      <q-page class="page-padding">
        <router-view
          v-if="
            $route.fullPath.includes('stat') ||
            $route.fullPath.includes('asinTrend') ||
            $route.fullPath.includes('news/notice')
          "
        />
        <router-view v-else :key="$route.fullPath" />
      </q-page>
    </q-page-container>
    <!-- footer -->
    <q-footer class="footer row items-center">
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/privacy"
        target="_blank"
      >
        {{ $t('$layouts_privacy_policy') }}
      </a>
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/anti-social-forces"
        target="_blank"
      >
        {{ $t('$layouts_anti_social_policy') }}
      </a>
      <a
        flat
        class="footer-btn"
        href="https://docs.google.com/forms/d/e/1FAIpQLSfbWzLe8Lfdr1cVZbCdYGlLZZCnIEMNvRXY-Faug_DAHhdvFQ/viewform"
        target="_blank"
      >
        {{ $t('$layouts_contact') }}
      </a>
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/company"
        target="_blank"
      >
        {{ $t('$layouts_company_description') }}
      </a>
      <a flat class="footer-btn" :href="url.url1" target="_blank">
        {{ $t('$layouts_terms_of_service') }}
      </a>
    </q-footer>
    <!-- drawer -->
  </q-layout>
  <q-dialog v-model="alert">
    <q-card class="q-pa-lg">
      <q-card-section>{{ $t('$layouts_confirm_logout') }}</q-card-section>

      <q-card-actions align="center">
        <q-btn
          flat
          :label="$t('$layouts_cancel')"
          color="primary"
          v-close-popup
        />
        <q-btn
          flat
          :label="$t('$layouts_logout')"
          color="primary"
          v-close-popup
          @click="logout"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script>
import { ref, computed, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import { useGtm } from '@gtm-support/vue-gtm'

import {
  getAllAuth as getAllAuthApi,
  getNotices,
  logout as logoutApi
} from '@/api/base.js'
import { getDateRange } from '@/api/shop/shop.js'
import Error from '@/pages/Error'
import ErrorExpired from '@/pages/ErrorExpired'
import ErrorNoAuth from '@/pages/ErrorNoAuth'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { initVuexCalculation } from '@/util/calculation.js'
import { clearLocalStorageExceptReadItem } from '@/util/localstorage.js'
import { initPdfButtonPositionManager } from '@/util/pdfButtonPositionManager'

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
    const market = ref(route.query.Cpage || 'rakuten')

    const { locale } = useI18n()
    const langStore = useStore()
    const setLanguage = (language) => {
      langStore.commit('lang/setLanguage', language)
    }
    locale.value = langStore.state.lang.language
      ? langStore.state.lang.language
      : locale.value

    const lang = ref(locale.value)
    const langDisplayMap = {
      ja: '日本語',
      'en-us': 'English',
      'zh-cn': '中文'
    }
    const langDisplay = computed(() => {
      return langDisplayMap[locale.value]
    })

    if (!['rakuten', 'yahoo', 'amazon'].includes(market.value)) {
      router.push({ name: '404' })
    }
    initVuexCalculation(market.value, route)

    // 初始化PDF按钮位置管理器
    onMounted(() => {
      // 延迟初始化，确保DOM完全加载
      setTimeout(() => {
        initPdfButtonPositionManager()
      }, 500)
    })
    const USER_INFO_REFRESH_MS = 30 * 60 * 1000
    const USER_INFO_FETCHED_AT_KEY = 'userInfoFetchedAt'

    const url = computed(() => {
      return {
        url1: 'https://www.nint.jp/corp/terms-of-nint-common/',

        url2: `${process.env.BASEURL}/v/rank/index?Cpage=${market.value}`,

        url7: `${process.env.BASEURL}/history`,
        url8: `${process.env.BASEURL}/brand`,
        url9: `${process.env.BASEURL}/edc`,
        url10: `${process.env.BASEURL}/rank`,

        url15: `${process.env.BASEURL}/personal?Cpage=amazon`,
        url14: `${process.env.BASEURL}/personal?Cpage=yahoo`,
        url13: `${process.env.BASEURL}/personal`,

        url24: `${process.env.BASEURL}/v/attributeAll`,
        url25: `${process.env.BASEURL}/v/report/index`,

        url27: `${process.env.BASEURL}/v/personal/priceSimulation`,
        url28: `${process.env.BASEURL}/personal/addPriceSimulation?Cpage=${market.value}`,
        url29: `https://www.nint.jp/ec/customers/`,
        url30: `${process.env.BASEURL}/v/news/notice?Cpage=${market.value}`,

        url32: `${process.env.BASEURL}/v/growth/maker?Cpage=${market.value}`,
        url33: `${process.env.BASEURL}/v/notification?Cpage=${market.value}`,
        url23: `${process.env.BASEURL}/v/personal?Cpage=${market.value}`,
        url100: `${process.env.BASEURL}/v/statPro?Cpage=${market.value}`,
        url101: `${process.env.BASEURL}/v/statEnt?Cpage=${market.value}`,
        url130: `${process.env.BASEURL}/v/dashboard?Cpage=${market.value}`,
        url35: `${process.env.BASEURL}/v/shop?Cpage=${market.value}`,
        url38: `${process.env.BASEURL}/v/dashboard/my-shop`,
        url37: `${process.env.BASEURL}/v/item?Cpage=${market.value}`,
        url36: `${process.env.BASEURL}/v/item?Cpage=${market.value}`,

        url40: `${process.env.BASEURL}/v/plan?Cpage=${market.value}`,

        url50: `${process.env.BASEURL}/v/purchase?Cpage=${market.value}`,
        url_chat: 'https://chat.nint.jp/'
      }
    })

    async function logout() {
      try {
        await logoutApi()
        clearLocalStorageExceptReadItem()
        window.location.href = `${process.env.BASEURL}/`
      } catch (error) {
        console.error('Logout failed:', error)
        clearLocalStorageExceptReadItem()
        window.location.href = `${process.env.BASEURL}/`
      }
    }

    const serviceTime = ref('')
    const username = ref('')

    const load = ref(false)
    const allAuthLoaded = ref(false)
    const noticeMessage = ref('')
    const noticeMessageUrl = (id) =>
      `${process.env.BASEURL}/v/news/notice?Cpage=${market.value}&id=${id}`
    const authVisibleMap = ref({
      rakuten: {},
      yahoo: {},
      amazon: {}
    })

    async function checkExpired() {
      if (checkSimpleExpired()) {
        return true
      } else {
        const authRes = await getAllAuthApi()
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
          dashboard: getAllAuth('DashboardController'),
          stat: getAllAuth('RakutenStatProController'),
          ent: getAllAuth('RakutenStatEntController'),
          shop: getAllAuth('RakutenShopController'),
          item: getAllAuth('RakutenItemController'),
          purchase: getAllAuth('ECPurchaseController'),
          person: getAllAuth('AccountController'),
          share: getAllAuth('RankController'),
          analysis:
            getAllAuth('RakutenStatEntController') ||
            getAllAuth('YahooStatEntController') ||
            getAllAuth('AmazonStatEntController'),
          notification: getAllAuth('StatSimple')
        },
        yahoo: {
          dashboard: getAllAuth('DashboardController'),
          stat: getAllAuth('YahooStatProController'),
          ent: getAllAuth('YahooStatEntController'),
          shop: getAllAuth('YahooShopController'),

          item: getAllAuth('YahooItemController'),
          purchase: getAllAuth('ECPurchaseController'),
          person: getAllAuth('AccountController'),
          share: getAllAuth('RankController'),
          analysis:
            getAllAuth('RakutenStatEntController') ||
            getAllAuth('YahooStatEntController') ||
            getAllAuth('AmazonStatEntController'),
          notification: getAllAuth('StatSimple')
        },
        amazon: {
          dashboard: getAllAuth('DashboardController'),
          stat: getAllAuth('AmazonStatProController'),
          ent: getAllAuth('AmazonStatEntController'),
          shop: getAllAuth('AmazonShopController'),
          item: getAllAuth('AmazonItemController'),
          purchase: getAllAuth('ECPurchaseController'),
          person: getAllAuth('AccountController'),
          share: getAllAuth('RankController'),
          analysis:
            getAllAuth('RakutenStatEntController') ||
            getAllAuth('YahooStatEntController') ||
            getAllAuth('AmazonStatEntController'),
          notification: getAllAuth('StatSimple')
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
        authRes = await getAllAuthApi()
      }

      if (authRes.data.code === 20000) {
        const resData = authRes.data.data
        handleAuth(resData)
        handleVersion(authRes.data.authVersion)

        // ログイン成功時に userInfo として保存する
        localStorage.setItem('userInfo', JSON.stringify(resData.info))
        localStorage.setItem(USER_INFO_FETCHED_AT_KEY, String(Date.now()))
        // ログイン時間を記録
        localStorage.setItem('lastLoginTime', new Date().toISOString())
        window.dispatchEvent(new Event('authTokenSet'))

        if (checkSimpleExpired()) {
          const res = await getNotices()

          if (res.data.code === 20000) {
            noticeMessage.value = res.data.data.data
          }

          const params = JSON.stringify({
            authData: authRes.data.data,
            noticeMessage: res.data.data.data
          })
          const key = '-htuaV2'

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
      allAuthLoaded.value = true
    }

    // ログイン時間が前月かどうかをチェックする関数
    function isLoginTimePreviousMonth() {
      const lastLoginTime = localStorage.getItem('lastLoginTime')
      if (!lastLoginTime) {
        return false
      }

      const lastLogin = new Date(lastLoginTime)
      const now = new Date()

      // 年が異なる、または同じ年で月が異なる場合は前月とみなす
      if (
        lastLogin.getFullYear() < now.getFullYear() ||
        (lastLogin.getFullYear() === now.getFullYear() &&
          lastLogin.getMonth() < now.getMonth())
      ) {
        return true
      }

      return false
    }

    async function getBaseAuth() {
      if (localStorage.getItem('-htuaV2') != null) {
        const localStorageAuth = decodeURIComponent(
          escape(atob(localStorage.getItem('-htuaV2')))
        )
        const parsedLocalStorageAuth = JSON.parse(localStorageAuth)
        noticeMessage.value = parsedLocalStorageAuth.noticeMessage
        handleAuth(parsedLocalStorageAuth.authData)

        const userInfoFetchedAt = Number(
          localStorage.getItem(USER_INFO_FETCHED_AT_KEY) || 0
        )
        const shouldRefreshUserInfo =
          !localStorage.getItem('userInfo') ||
          !Number.isFinite(userInfoFetchedAt) ||
          Date.now() - userInfoFetchedAt >= USER_INFO_REFRESH_MS

        if (shouldRefreshUserInfo) {
          const userInfoAuthRes = await getAllAuthApi()
          if (userInfoAuthRes?.data?.code === 20000) {
            localStorage.setItem(
              'userInfo',
              JSON.stringify(userInfoAuthRes.data.data.info)
            )
            localStorage.setItem(USER_INFO_FETCHED_AT_KEY, String(Date.now()))
          } else if (
            !localStorage.getItem('userInfo') &&
            parsedLocalStorageAuth?.authData?.info
          ) {
            localStorage.setItem(
              'userInfo',
              JSON.stringify(parsedLocalStorageAuth.authData.info)
            )
          }
        }

        // ログイン時間が前月の場合、shop-dateRangeを自動更新
        const shouldUpdateDateRange = isLoginTimePreviousMonth()

        if (
          !localStorage.getItem(market.value + 'shop-dateRange') ||
          shouldUpdateDateRange
        ) {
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

            // 日付範囲を更新した場合、ログイン時間も更新
            if (shouldUpdateDateRange) {
              localStorage.setItem('lastLoginTime', new Date().toISOString())
            }
          }
        }
        allAuthLoaded.value = true
        window.dispatchEvent(new Event('authTokenSet'))
      } else {
        clearLocalStorageExceptReadItem()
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

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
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
          router.push({
            name: 'rankIndex',
            query: { Cpage: 'rakuten' }
          })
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
          router.push({
            name: 'rankIndex',
            query: { Cpage: 'yahoo' }
          })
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
          router.push({ name: 'dashboard', query: { Cpage: 'amazon' } })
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
          router.push({
            name: 'rankIndex',
            query: { Cpage: 'amazon' }
          })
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

    function clickLang(lang) {
      setLanguage(lang)
      locale.value = lang
    }

    function onItemClick(newMarket) {
      market.value = newMarket
      if (
        route.path.indexOf('/rank') > -1 &&
        authVisibleMap.value[newMarket].share
      ) {
        router.push({ name: 'rankIndex', query: { Cpage: newMarket } })
      } else if (
        route.path.indexOf('/dashboard') > -1 &&
        authVisibleMap.value[newMarket].dashboard
      ) {
        router.push({ name: 'dashboard', query: { Cpage: newMarket } })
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
      } else if (route.path.indexOf('/personal/priceSimulation') > -1) {
        router.push({
          name: 'priceSimulation',
          query: { Cpage: newMarket }
        })
      } else if (route.path.indexOf('/purchase') > -1) {
        router.push({ name: 'purchase', query: { Cpage: newMarket } })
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
      } else if (route.path.indexOf('/plan') > -1) {
        router.push({ name: 'plan', query: { Cpage: newMarket } })
      } else if (
        route.path.indexOf('/news/notice') > -1 &&
        getAllAuth('NewsController')
      ) {
        router.push({
          name: 'news',
          query: { Cpage: newMarket }
        })
      } else {
        getDefaultPage(newMarket)
      }

      getActiveTab()
    }

    function checkEnterAuth(newMarket) {
      if (
        route.path.indexOf('/rank') > -1 &&
        authVisibleMap.value[newMarket].share
      ) {
        return true
      } else if (
        route.path.indexOf('/dashboard') > -1 &&
        authVisibleMap.value[newMarket].dashboard
      ) {
        return true
      } else if (
        route.path.indexOf('/shop/') > -1 &&
        authVisibleMap.value[newMarket].shop
      ) {
        const searchAuth = {
          rakuten: 'RakutenShopSearch',
          yahoo: 'YahooShopSearch',
          amazon: 'AmazonShopSearch'
        }
        if (
          route.path.indexOf('/shop/search') > -1 &&
          !getAllAuth(searchAuth[newMarket])
        ) {
          return false
        }
        return true
      } else if (route.path.indexOf('/marketing/') > -1) {
        const searchAuth = {
          rakuten: 'RakutenMarketingSearch',
          yahoo: 'YahooMarketingSearch',
          amazon: 'AmazonMarketingSearch'
        }
        const marketingInvisibleAuth = {
          rakuten: 'RakutenMarketingController',
          yahoo: 'YahooMarketingController',
          amazon: 'AmazonMarketingController'
        }

        if (!getAllAuth(marketingInvisibleAuth[newMarket])) {
          return false
        }

        if (
          route.path.indexOf('/marketing/search') > -1 &&
          !getAllAuth(searchAuth[newMarket])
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
        (route.path.indexOf('/statEnt') > -1 ||
          route.path.indexOf('/attributeAll') > -1) &&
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
      } else if (route.path.indexOf('/plan') > -1) {
        return true
      } else if (route.path.indexOf('/personal/priceSimulation') > -1) {
        return true
      } else if (
        route.path.indexOf('/news/notice') > -1 &&
        getAllAuth('NewsController')
      ) {
        return true
      } else if (
        route.path.indexOf('/purchase') > -1 &&
        authVisibleMap.value[newMarket].purchase
      ) {
        return true
      } else if (
        route.path.indexOf('/personal') > -1 &&
        authVisibleMap.value[newMarket].person
      ) {
        return true
      } else if (route.path.indexOf('/agreement-success') > -1) {
        return true
      } else {
        return false
      }
    }

    function getActiveTab() {
      if (route.path.indexOf('/rank') > -1) {
        tab.value = 'share'
      } else if (route.path.indexOf('/dashboard') > -1) {
        tab.value = 'dashboard'
      } else if (route.path.indexOf('/shop/') > -1) {
        tab.value = 'shop'
      } else if (route.path.indexOf('/marketing/') > -1) {
        tab.value = 'shop'
      } else if (route.path.indexOf('/item/') > -1) {
        tab.value = 'item'
      } else if (
        route.fullPath.indexOf('/statEnt') > -1 ||
        route.fullPath.indexOf('/attributeAll') > -1
      ) {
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
      } else if (route.path.indexOf('/plan') > -1) {
        tab.value = 'plan'
      } else if (route.path.indexOf('/personal') > -1) {
        tab.value = 'person'
      } else if (route.path.indexOf('/purchase') > -1) {
        tab.value = 'purchase'
      } else {
        tab.value = ''
      }
    }

    const checkUnreadCount = async () => {
      const now = Date.now()
      const expireTime = localStorage.getItem('expireTime')
      const unreadCount = localStorage.getItem('unreadCount')
      if (expireTime === null || unreadCount === null || expireTime < now) {
        if (!window.location.href.match(/plan/)) {
          await Promise.all([
            store.dispatch('plan/fetchDataPlanning'),
            store.dispatch('plan/fetchDataDone')
          ])
          await store.dispatch('plan/initUnreadCount')
        }
      } else {
        store.commit('plan/setUnreadCount', unreadCount)
      }
    }

    const unreadCount = computed(() => {
      return store.state.plan.unreadCount
    })

    checkUnreadCount()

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

    function keepPath(fullPath) {
      const list = ['stat', 'rank/index', 'rank/search', 'asinTrend']
      let result = false

      list.forEach((item) => {
        if (fullPath.includes(item)) {
          result = true
        }
      })
      return result
    }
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
        if (newVal) {
          market.value = newVal
          initVuexCalculation(market.value, route)
        }
      },
      {
        deep: true
      }
    )

    const allPlatform = computed(() => {
      return route.fullPath.indexOf('/attributeAll') > -1
    })

    return {
      url,
      onItemClick,
      tab,
      market,
      alert,
      logout,

      route,
      username,
      serviceTime,
      unreadCount,

      load,
      error,
      allAuthLoaded,
      getAllAuth,
      authVisibleMap,
      noticeMessage,
      getAllAuthOther,
      getDefaultPage,
      scrollToTop,

      noticeMessageUrl,
      allPlatform,
      keepPath,

      lang,
      langDisplay,
      clickLang
    }
  }
}
</script>
<style lang="scss" scoped>
.footer {
  background: #0d54ac;
}

.header {
  background: $dark;
}

.footer,
.container {
  padding-left: 19px;
  padding-right: 19px;
}

.logo {
  height: 30px;
}

.logo2 {
  height: 40px;
}

.market {
  background-color: white;
  color: black;
  font-size: 14px;
  font-weight: normal;
  margin-right: 15px;
  width: 92px;
}

.lang-item {
  opacity: 0.9;
  width: 100px;
  z-index: 999999999999;
}

.user {
  color: #9d9d9d;
  font-size: 14px;
  font-weight: normal;
  margin-right: 10px;
}

.user:hover {
  color: white;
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
  margin-right: 20px;
  padding: 10px 15px 5px 0;
}

.imgPadding2 {
  margin-right: 20px;
  padding: 5px 15px 0 0;
}

.serviceTime {
  color: #9d9d9d;
  font-size: 13px;
  min-width: 165px;
  padding: 15px;
  width: 165px;
}

.serviceTime:hover {
  color: white;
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

:deep(.el-badge__content--danger) {
  border: 0;
  font-size: 10px;
  font-weight: bold;
  height: 15px;
  padding: 0 5px;
  position: relative;
  top: 2px;
}

.menu {
  color: white;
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
  width: 8.3333%;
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

.langlist {
  margin-bottom: 5px;
  margin-top: 5px;
}

.marketActive {
  background-color: #0d54ac;

  span {
    color: #fff;
  }
  a {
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
  height: 40px;
  margin-left: 10px;
  margin-right: 10px;
  width: 1px;
}

.main-container {
  position: relative;
}

.banner {
  position: absolute;
  right: 10px;
  top: 10px;
}
</style>
