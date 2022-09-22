<template>
  <q-layout view="hhh lpr fff" style="min-width:1000px">
    <!-- header -->
    <q-header class="header">
      <q-toolbar class="row items-center" style="padding-left: 15px; padding-right: 0">
        <!-- Logo -->
        <div class="col-3 vertical-center imgPadding">
          <img class="logo" src="~assets/img/logoEC_white_landscape.png" alt="Logo" />
        </div>
        <q-space />
        <!-- 市场 -->
        <div>
          <q-btn-dropdown class="market" :label="market" no-caps>
            <q-list>
              <q-item clickable v-close-popup @click="onItemClick(1)" class="mqitem">
                <q-item-section>
                  <q-item-label>Rakuten</q-item-label>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="onItemClick(2)" class="mqitem">
                <q-item-section>
                  <q-item-label>Yahoo</q-item-label>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="onItemClick(3)" class="mqitem">
                <q-item-section>
                  <q-item-label>Amazon</q-item-label>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="onItemClick(3)" class="mqitem">
                <q-item-section>
                  <q-item-label>すべて</q-item-label>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="onItemClick(3)" class="mqitem">
                <q-item-section>
                  <q-item-label>アドバンスレポート</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
        <!-- 使用期限 -->
        <div class="serviceTime">
          <span> 利用期限 {{ serviceTime }} </span>
        </div>
        <!-- 下拉框 -->
        <div>
          <q-btn-dropdown class="user" :label="username" no-caps>
            <template #label>
              {{ userName }}
              <span class="menu">&nbsp;メニュー</span>
            </template>
            <q-list>
              <q-item clickable v-close-popup @click="onItemClick2()" class="mqitem">
                <q-item-section>
                  <q-item-label>価格シュミレーション</q-item-label>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="onItemClick2()" class="mqitem">
                <q-item-section>
                  <q-item-label>追加購入</q-item-label>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="onItemClick2()" class="mqitem">
                <q-item-section>
                  <q-item-label>導入企業例</q-item-label>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="onItemClick2()" class="mqitem">
                <q-item-section>
                  <q-item-label>お知らせ</q-item-label>
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="onItemClick2()" class="mqitem">
                <q-item-section>
                  <q-item-label>ログアウト</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </q-toolbar>
      <div class="nav" v-if="market === 'Rakuten'">
        <a
          :class="['navItem', tab === 'A' ? 'navItemActive' : '']"
          :href="url.url2"
          target="_blank"
          >ランク分析</a
        >
        <a
          :class="['navItem', tab === 'B' ? 'navItemActive' : '']"
          :href="url.url3"
          target="_blank"
        >
          ダッシュボードβ版
        </a>
        <a
          :class="['navItem', tab === 'C' ? 'navItemActive' : '']"
          :href="url.url4"
          target="_blank"
          >業種分析</a
        >
        <a
          :class="['navItem', tab === 'D' ? 'navItemActive' : '']"
          :href="url.url5"
          target="_blank"
          >ショップ分析</a
        >
        <a
          :class="['navItem', tab === 'E' ? 'navItemActive' : '']"
          :href="url.url6"
          target="_blank"
          >商品分析</a
        >
        <a
          :class="['navItem', tab === 'F' ? 'navItemActive' : '']"
          :href="url.url7"
          target="_blank"
          >過去広告</a
        >
        <a
          :class="['navItem', tab === 'G' ? 'navItemActive' : '']"
          :href="url.url8"
          target="_blank"
          >ブランド分析</a
        >
        <a
          :class="['navItem', tab === 'H' ? 'navItemActive' : '']"
          :href="url.url9"
          target="_blank"
          >EC Dr.</a
        >
        <a
          :class="['navItem', tab === 'I' ? 'navItemActive' : '']"
          :href="url.url10"
          target="_blank"
          >SEO分析</a
        >
        <a
          :class="['navItem', tab === 'J' ? 'navItemActive' : '']"
          :href="url.url11"
          target="_blank"
          >アカウント</a
        >
        <a
          :class="['navItem', tab === 'K' ? 'navItemActive' : '']"
          href="https://cs-support.nint.jp/knowledge"
          target="_blank"
          >ヘルプセンター</a
        >
      </div>

      <div class="nav" v-else-if="market === 'Yahoo'">
        <a
          :class="['navItem', tab === 'A' ? 'navItemActive' : '']"
          :href="url.url12"
          target="_blank"
          >ランク分析</a
        >
        <a
          :class="['navItem', tab === 'B' ? 'navItemActive' : '']"
          :href="url.url13"
          target="_blank"
        >
          ダッシュボードβ版
        </a>
        <a
          :class="['navItem', tab === 'C' ? 'navItemActive' : '']"
          :href="url.url14"
          target="_blank"
          >業種分析</a
        >
        <a
          :class="['navItem', tab === 'D' ? 'navItemActive' : '']"
          :href="url.url15"
          target="_blank"
          >ショップ分析</a
        >
        <a
          :class="['navItem', tab === 'E' ? 'navItemActive' : '']"
          :href="url.url16"
          target="_blank"
          >商品分析</a
        >
        <a
          :class="['navItem', tab === 'G' ? 'navItemActive' : '']"
          :href="url.url17"
          target="_blank"
          >ブランド分析</a
        >
        <a
          :class="['navItem', tab === 'K' ? 'navItemActive' : '']"
          href="https://cs-support.nint.jp/knowledge"
          target="_blank"
          >ヘルプセンター</a
        >
      </div>

      <div class="nav" v-else-if="market === 'amazon'">
        <a
          :class="['navItem', tab === 'A' ? 'navItemActive' : '']"
          :href="url.url18"
          target="_blank"
          >ランク分析</a
        >
        <a
          :class="['navItem', tab === 'B' ? 'navItemActive' : '']"
          :href="url.url19"
          target="_blank"
        >
          ダッシュボード
        </a>
        <a
          :class="['navItem', tab === 'C' ? 'navItemActive' : '']"
          :href="url.url20"
          target="_blank"
          >業種分析</a
        >
        <a
          :class="['navItem', tab === 'D' ? 'navItemActive' : '']"
          :href="url.url21"
          target="_blank"
          >ショップ分析</a
        >
        <a
          :class="['navItem', tab === 'E' ? 'navItemActive' : '']"
          :href="url.url22"
          target="_blank"
          >ASIN分析</a
        >
        <a
          :class="['navItem', tab === 'G' ? 'navItemActive' : '']"
          :href="url.url23"
          target="_blank"
          >ブランド分析</a
        >
        <a
          :class="['navItem', tab === 'K' ? 'navItemActive' : '']"
          href="https://cs-support.nint.jp/knowledge"
          target="_blank"
          >ヘルプセンター</a
        >
      </div>
    </q-header>
    <!-- page -->
    <q-page-container class="container">
      <q-page class="q-mb-md">
        <router-view />
      </q-page>
    </q-page-container>
    <!-- footer -->
    <q-footer class="footer row items-center q-mt-md">
      <div class="col-3 vertical-center">
        <img class="logo" src="~assets/img/logoEC_white_landscape.png" alt="Logo" />
      </div>
      <q-space />
      <a flat class="footer-btn" href="https://www.nint.jp/site/privacy" target="_blank"
        >プライバシーポリシー</a
      >
      <a
        flat
        class="footer-btn"
        href="https://www.nint.jp/site/anti-social-forces"
        target="_blank"
        >反社会的勢力に対する基本方針</a
      >
      <a
        flat
        class="footer-btn"
        href="https://cs-support.nint.jp/knowledge/kb-tickets/new"
        target="_blank"
        >お問い合わせ</a
      >
      <a flat class="footer-btn" href="https://www.nint.jp/site/company" target="_blank"
        >会社紹介</a
      >
      <a flat class="footer-btn" :href="url.url1" target="_blank">利用規約</a>
    </q-footer>
    <!-- drawer -->
  </q-layout>
</template>

<script>
import { ref } from 'vue'
import { useStore } from 'vuex'
// import router from '../router/index.js'

export default {
  name: 'MainLayout',
  data() {
    return {
      market: 'Rakuten',
      serviceTime: '2021-09-01',
      username: 'zhu.yicheng(Super Admin)'
    }
  },
  // methods: {
  //   onItemClick: function (val) {
  //     switch (val) {
  //       case 1:
  //         this.market = 'Rakuten'
  //         break
  //       case 2:
  //         this.market = 'Yahoo'
  //         break
  //       case 3:
  //         this.market = 'Amazon'
  //         break
  //       default:
  //         this.market = 'Rakuten'
  //         break
  //     }
  //   }
  // },
  setup() {
    const store = useStore()
    const tab = ref('A')
    // tab.value = router.currentRoute.value.name
    // watch(tab, (newValue, oldValue) => {
    //   router.push({ name: tab.value })
    // })
    function onItemClick() {
      console.log('MainLayout')
      console.log(store.state.app.breadList)
      console.log('mainlayoutend')
      store.commit('breadcrumb/setBreadcrumbByRouter', 'mainchangelayout')
      console.log(store.state.app.breadList)
    }

    const url = {
      url1: `${process.env.BASEURL}/site/page?view=rule`,

      url2: `${process.env.BASEURL}/share?market=0`,
      url3: `${process.env.BASEURL}/dashboard`,
      url4: `${process.env.BASEURL}/stat`,
      url5: `${process.env.BASEURL}/shop`,
      url6: `${process.env.BASEURL}/item`,
      url7: `${process.env.BASEURL}/history`,
      url8: `${process.env.BASEURL}/brand`,
      url9: `${process.env.BASEURL}/edc`,
      url10: `${process.env.BASEURL}/rank`,
      url11: `${process.env.BASEURL}/personal`,

      url12: `${process.env.BASEURL}/share?market=1`,
      url13: `${process.env.BASEURL} /dashboard?Cpage=yahoo`,
      url14: `${process.env.BASEURL}/yahoo/stat`,
      url15: `${process.env.BASEURL}/yahoo/shop`,
      url16: `${process.env.BASEURL}/yahoo/item`,
      url17: `${process.env.BASEURL}/personal?Cpage=yahoo`,

      url18: `${process.env.BASEURL}/share?market=2`,
      url19: `${process.env.BASEURL} /top?Cpage=amazon`,
      url20: `${process.env.BASEURL}/amazon/stat`,
      url21: `${process.env.BASEURL}/amazon/shop`,
      url22: `${process.env.BASEURL}/amazon/item`,
      url23: `${process.env.BASEURL}/personal?Cpage=amazon`

    }
    return {
      url,
      onItemClick,
      tab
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
  padding-left: 12px;
  padding-right: 12px;
}

.container {
  background: #f6f5f6;
}
.logo {
  height: 30px;
}

.market {
  color: black;
  background-color: white;
  font-size: 14px;
  font-weight: normal;
  margin-right: 15px;
  width: 92px;
}
.user {
  font-weight: normal;
  color: #9d9d9d;
  font-size: 14px;
}
.user:hover {
  color: white;
}
.footer-btn {
  color: rgba(255, 255, 255, 0.6);
  padding: 17px 15px;

  text-decoration: none;
}

.footer-btn:hover {
  background-color: rgba(17, 107, 219, 0.8);
}

.navigate {
  background-image: linear-gradient(
    to right bottom,
    rgba(15, 96, 196, 0.8) 0%,
    rgba(13, 84, 172, 0.8) 100%
  );
  background-color: white;
}

.imgPadding {
  padding: 10px 15px 5px 0;
}
.serviceTime {
  width: 161px;
  padding: 15px;
  color: #9d9d9d;
  font-size: 13px;
}
.serviceTime:hover {
  color: white;
  cursor: pointer;
}

:deep(.user .q-icon) {
  margin-left: 0;
  font-size: 17px;
}
:deep(.market .q-icon) {
  margin-left: 0;
  font-size: 17px;
}

:deep(.mqitem) {
  padding: 3px 20px;
  font-size: 14px;
  min-height: unset;
  line-height: unset !important;
}
:deep(.mqitem:hover) {
  background-color: rgba(13, 84, 172);
  color: #fff;
}
.menu {
  font-size: 14px;
  color: white;
}
.nav {
  background-image: linear-gradient(
    to right bottom,
    rgba(15, 96, 196, 0.8) 0%,
    rgba(13, 84, 172, 0.8) 100%
  );
  background-color: white;
  padding: 0 30px;
}
.nav .navItem {
  max-width: 198px;
  min-width: 154px;
  padding: 14px 0;
  text-align: center;
  cursor: pointer;
  display: inline-block;
  text-decoration: none;
  color: white;
}

.nav .navItem:hover {
  background-color: rgba(13, 84, 172, 0.8);
}

.nav .navItemActive {
  background: #0d54ac;
}
</style>
