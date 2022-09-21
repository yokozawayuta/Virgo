<template>
  <q-layout view="hHh lpr fff">
    <!-- header -->
    <q-header class="header" elevated>
      <q-toolbar class="row items-center">
        <!-- Logo -->
        <div class="col-3 vertical-center">
          <img class="logo" src="~assets/img/logoEC_white_landscape.png" alt="Logo" />
        </div>
        <q-space />
        <!-- 市场 -->
        <div>
          <q-btn-dropdown class="market" :label="market" no-caps>
            <q-list>
              <q-item clickable v-close-popup @click="onItemClick(1)">
                <q-item-section>
                  <q-item-label>Rakuten</q-item-label>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="onItemClick(2)">
                <q-item-section>
                  <q-item-label>Yahoo</q-item-label>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="onItemClick(3)">
                <q-item-section>
                  <q-item-label>Amazon</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
        <!-- 使用期限 -->
        <span> 利用期限 {{ serviceTime }} </span>

        <!-- 下拉框 -->
        <div>
          <q-btn-dropdown class="user" :label="username" no-caps>
            <q-list>
              <q-item clickable v-close-popup @click="onItemClick2()">
                <q-item-section>
                  <q-item-label>返回</q-item-label>
                </q-item-section>
              </q-item>

              <q-item clickable v-close-popup @click="onItemClick2()">
                <q-item-section>
                  <q-item-label>登出</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </div>
      </q-toolbar>
      <q-tabs v-model="tab" inline-label class="text-white navigate">
        <q-tab name="mails" label="ランク分析" />
        <q-tab name="alarms" label="ダッシュボードβ版" />
        <q-tab name="stat" label="業種分析" />
        <q-tab name="photos" label="ショップ分析" />
        <q-tab name="eventSearch" label="贩促分析" />
        <q-tab name="addressbook" label="商品分析" />
      </q-tabs>
    </q-header>
    <!-- page -->
    <q-page-container class="container">
      <q-page class=" q-mb-md">
        <router-view />
      </q-page>
    </q-page-container>
    <!-- footer -->
    <q-footer class="footer row items-center q-mt-md">
      <div class="col-3 vertical-center">
        <img class="logo" src="~assets/img/logoEC_white_landscape.png" alt="Logo" />
      </div>
      <q-space />
      <q-btn flat class="footer-btn" label="プライバシーポリシー" />
      <q-btn flat class="footer-btn" label="反社会的勢力に対する基本方針" />
      <q-btn flat class="footer-btn" label="お問い合わせ" />
      <q-btn flat class="footer-btn" label="会社紹介" />
      <q-btn flat class="footer-btn" label="利用規約" />
    </q-footer>
    <!-- drawer -->
  </q-layout>
</template>

<script>
import { ref, watch } from 'vue'
import { useStore } from 'vuex'
import router from '../router/index.js'

export default {
  name: 'MainLayout',
  data() {
    return {
      market: 'Rakuten',
      serviceTime: '2021-09-01',
      username: 'zhu.yicheng(superAmdin)'
      // tab: 'videos'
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
    const tab = ref('')
    tab.value = router.currentRoute.value.name
    watch(tab, (newValue, oldValue) => {
      router.push({ name: tab.value })
    })
    function onItemClick() {
      console.log('MainLayout')
      console.log(store.state.app.breadList)
      console.log('mainlayoutend')
      store.commit('breadcrumb/setBreadcrumbByRouter', 'mainchangelayout')
      console.log(store.state.app.breadList)
    }
    return {
      onItemClick,
      tab
    }
  }
}
</script>

<style lang="scss" scoped>
.footer {
  height: 50px;
}
.header {
  height: 98px;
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
  font-size: 14px;
  font-weight: normal;
}
.footer-btn {
  color: rgba(255, 255, 255, 0.6);
}
.navigate {
  background-image: linear-gradient(
    to right bottom,
    rgba(15, 96, 196, 0.8) 0%,
    rgba(13, 84, 172, 0.8) 100%
  );
  background-color: white;
}
</style>
