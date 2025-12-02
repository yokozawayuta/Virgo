<template>
  <q-layout view="hhh lpr fff" v-if="load" style="min-width: 1200px">
    <!-- header -->
    <q-header class="header">
      <q-toolbar
        class="row items-center"
        style="padding-left: 15px; padding-right: 0"
      >
        <!-- Logo -->
        <div class="col-3 vertical-center imgPadding">
          <img
            class="logo b-pointer"
            src="~assets/img/logoEC_white_landscape.png"
            alt="Logo"
          />
        </div>
        <q-space />
        <!-- 市场 -->

        <div>
          <q-btn-dropdown
            class="market noMinWidth"
            no-caps
            :menu-offset="[0, 3]"
            content-style=" opacity:0.9;width:170px;z-index: 999999999999;"
          >
            <template #label>
              <span>{{ $t('$layouts_market_all_platform') }}</span>
            </template>
            <q-list class="mlist">
              <q-item clickable v-close-popup :class="['mqitem']">
                <span @click="onItemClick('rakuten')" class="noDecoration">
                  {{ $t('$layouts_market_rakuten') }}
                </span>
              </q-item>
              <q-item clickable v-close-popup :class="['mqitem']">
                <span @click="onItemClick('yahoo')" class="noDecoration">
                  {{ $t('$layouts_market_yahoo') }}
                </span>
              </q-item>

              <q-item clickable v-close-popup :class="['mqitem']">
                <span @click="onItemClick('amazon')" class="noDecoration">
                  {{ $t('$layouts_market_amazon') }}
                </span>
              </q-item>
              <q-item
                clickable
                v-close-popup
                :class="['mqitem', 'marketActive']"
                v-if="
                  getAllAuth('StatEntAllPlatform') &&
                  $route.fullPath.indexOf('/attributeAll') > -1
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
        <div class="serviceTime">
          <span>{{ $t('$layouts_expires_in') }} {{ serviceTime }}</span>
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
              <span class="menu">&nbsp;{{ $t('$layouts_user_menu') }}</span>
            </template>
            <q-list class="mlist">
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('recommandVisiable')"
              >
                <a :href="url.url26" target="_blank" class="noDecoration">
                  {{ $t('$layouts_recommand_purchase_content') }}
                </a>
              </q-item>

              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('priceSimulationVisiable')"
              >
                <a :href="url.url27" target="_blank" class="noDecoration">
                  {{ $t('$layouts_price_simulation') }}
                </a>
              </q-item>

              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="getAllAuthOther('addPriceSimulationVisiable')"
              >
                <a :href="url.url28" target="_blank" class="noDecoration">
                  {{ $t('$layouts_add_purchase') }}
                </a>
              </q-item>
              <q-item
                clickable
                v-close-popup
                class="mqitem"
                v-if="
                  getAllAuthOther('casestudyVisiable') &&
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
                v-if="getAllAuthOther('noticeVisiable')"
              >
                <a :href="url.url30" target="_blank" class="noDecoration">
                  {{ $t('$layouts_news') }}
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
            class="lang noMinWidth"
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
      <div class="nav">
        <a
          :class="['navItem', tab === 'dashboard' ? 'navItemActive' : '']"
          :href="url.url23"
          v-if="authVisibleMap.allPlatform.dashboard"
        >
          {{ $t('$layouts_dashboard') }}
        </a>
        <a
          :class="['navItem', tab === 'allPlatform' ? 'navItemActive' : '']"
          :href="url.url24"
          v-if="authVisibleMap.allPlatform.allPlatform"
        >
          {{ $t('$layouts_industry_analysis') }}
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
      <q-card-section>
        {{ $t('$layouts_confirm_logout') }}
      </q-card-section>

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
import { ref, computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'

import {
  getAllAuth as getAllAuthApi,
  getNotices,
  logout as logoutApi
} from '@/api/base.js'
import Error from '@/pages/Error'
import ErrorExpired from '@/pages/ErrorExpired'
import ErrorNoAuth from '@/pages/ErrorNoAuth'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { clearLocalStorageExceptReadItem } from '@/util/localstorage.js'

export default {
  name: 'MainLayout',
  components: {
    ErrorExpired,
    Error,
    ErrorNoAuth
  },
  setup() {
    const route = useRoute()
    const tab = ref('allPlatform')

    const alert = ref(false)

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

    const url = computed(() => {
      return {
        url1: 'https://www.nint.jp/corp/terms-of-nint-common/',
        url2: `${process.env.BASEURL}/share?market=0`,
        url12: `${process.env.BASEURL}/share?market=1`,

        url23: `${process.env.BASEURL}/v/attributeAll/top`,
        url24: `${process.env.BASEURL}/v/attributeAll/index`,
        url25: `${process.env.BASEURL}/v/report/index`,
        url26: `${process.env.BASEURL}/personal/recommand?Cpage=`,
        url27: `${process.env.BASEURL}/personal/priceSimulation?Cpage=`,
        url28: `${process.env.BASEURL}/personal/addPriceSimulation?Cpage=`,
        url29: `${process.env.BASEURL}/site/casestudy?Cpage=`,
        url30: `${process.env.BASEURL}/news/notice?Cpage=`,

        url100: `${process.env.BASEURL}/v/statPro?Cpage=rakuten`,
        url101: `${process.env.BASEURL}/v/statEnt?Cpage=rakuten`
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

    const authVisibleMap = ref({
      rakuten: {},
      yahoo: {},
      amazon: {},
      allPlatform: {}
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

    function clickLang(lang) {
      setLanguage(lang)
      locale.value = lang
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

      authVisibleMap.value = {
        rakuten: {
          dashboard: getAllAuth('DashboardController'),
          stat: getAllAuth('RakutenStatProController'),
          ent: getAllAuth('RakutenStatEntController'),
          shop: getAllAuth('RakutenShopController'),
          item: getAllAuth('RakutenItemController'),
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
          person: getAllAuth('AccountController'),
          share: getAllAuth('RankController'),
          analysis:
            getAllAuth('RakutenStatEntController') ||
            getAllAuth('YahooStatEntController') ||
            getAllAuth('AmazonStatEntController'),
          notification: getAllAuth('StatSimple')
        },
        allPlatform: {
          allPlatform: getAllAuth('StatEntAllPlatform'),
          dashboard: getAllAuth('DashboardController')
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

        if (checkSimpleExpired()) {
          const res = await getNotices()
          const params = JSON.stringify({
            authData: authRes.data.data,
            noticeMessage: res.data.data.data
          })
          const key = '-htua'

          localStorage.setItem(key, btoa(unescape(encodeURIComponent(params))))
        }
      }

      allAuthLoaded.value = true
    }

    async function getBaseAuth() {
      if (localStorage.getItem('-htua') != null) {
        const localStorageAuth = decodeURIComponent(
          escape(atob(localStorage.getItem('-htua')))
        )
        handleAuth(JSON.parse(localStorageAuth).authData)
        allAuthLoaded.value = true
      } else {
        clearLocalStorageExceptReadItem()
        await initAuth()
      }
    }
    getBaseAuth()

    const error = computed(() => store.getters['example/getError'])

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
          window.location.href = url.value.url2.replace(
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
      getDefaultPage(newMarket)
    }

    function checkEnterAuth() {
      if (
        route.path.indexOf('/attributeAll') > -1 &&
        authVisibleMap.value.allPlatform.allPlatform
      ) {
        return true
      } else {
        return false
      }
    }

    function getActiveTab() {
      if (route.fullPath.indexOf('/attributeAll/index') > -1) {
        tab.value = 'allPlatform'
      } else if (route.fullPath.indexOf('/attributeAll/top') > -1) {
        tab.value = 'dashboard'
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
          if (checkEnterAuth()) {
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

    const allPlatform = computed(() => {
      return route.fullPath.indexOf('/attributeAll') > -1
    })
    return {
      url,
      onItemClick,
      tab,

      alert,
      logout,

      route,
      username,
      serviceTime,

      load,
      error,
      allAuthLoaded,
      getAllAuth,
      authVisibleMap,
      getAllAuthOther,
      scrollToTop,
      allPlatform,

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

.market {
  background-color: white;
  color: black;
  font-size: 14px;
  font-weight: normal;
  margin-right: 15px;
  width: 92px;
}

.lang {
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
}

.serviceTime {
  color: #9d9d9d;
  font-size: 13px;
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
</style>
