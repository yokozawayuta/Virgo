<template>
  <div class="index">
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0">></span>
        <span v-if="!item.name">{{ item.label }}</span>
        <span v-else class="link" @click="linkTo(item.name)">
          {{ item.label }}
        </span>
      </template>
    </div>

    <div class="main-box" v-loading2="loading">
      <ConditionFrame icon="fas fa-sliders-h">
        <div class="shop-title-search">
          <div
            class="min-width"
            v-if="
              getAllAuthPro('ServicePackAdmin') ||
              getAllAuthPro('ServicePackSuperAdmin')
            "
          >
            <span class="label">{{ $t('$shop_list_2') }}</span>
            <NInputWithBtn
              v-model="condition.shop_title"
              :buttonLabel="$t('$shop_list_3')"
              @keyup.enter="handlefilterNoticeShop"
              @click="handlefilterNoticeShop"
              style="width: 248px"
              :placeholder="$t('$shop_list_4')"
            ></NInputWithBtn>
          </div>
          <div class="min-width">
            <span class="label">{{ $t('$shop_list_5') }}</span>
            <NInputWithBtn
              v-model="shopUrl"
              :buttonLabel="$t('$shop_list_6')"
              @click="showAddNoticeShopDialog"
              @keyup.enter="showAddNoticeShopDialog"
              style="width: 248px"
              :placeholder="$t('$shop_list_7')"
            ></NInputWithBtn>
          </div>
          <NButton
            colorType="green"
            class="btn-margin-right"
            style="width: 149px"
            v-if="
              !getAllAuthPro(searchAuth[condition.market]) &&
              activeTab === 'shop'
            "
          >
            <a @click="gotoShopSearch('shop')">
              <q-icon name="fas fa-search"></q-icon>
              {{ $t('$shop_list_8') }}
            </a>
          </NButton>
          <div class="b-flex">
            <template v-if="activeTab === 'shop'">
              <NButton
                class="btn-margin-left"
                v-if="condition.market !== 'amazon'"
              >
                <a @click="goToTrack('price')">{{ $t('$shop_list_9') }}</a>
              </NButton>
              <NButton
                class="btn-margin-left"
                v-if="condition.market !== 'amazon'"
              >
                <a @click="goToTrack('title')">{{ $t('$shop_list_10') }}</a>
              </NButton>
            </template>

            <template v-else>
              <NButton
                colorType="green"
                class="btn-margin-right"
                style="width: 149px"
                v-if="
                  !getAllAuthPro(marketingSearchAuth[condition.market]) &&
                  condition.market !== 'amazon'
                "
              >
                <a @click="gotoShopSearch('marketing')">
                  <q-icon name="fas fa-search"></q-icon>
                  {{ $t('$shop_list_11') }}
                </a>
              </NButton>
            </template>
          </div>
        </div>
      </ConditionFrame>
      <ResultFrame>
        <div class="b-flex">
          <a
            :href="url.url6"
            :class="['stat-tab', activeTab === 'shop' ? 'stat-tab-active' : '']"
            @click.prevent="switchTab('shop')"
          >
            <span>
              <font-awesome-icon :icon="['fas', 'shop']" class="b-mr-5" />
              {{ $t('$shop_list_12') }}
            </span>
          </a>
          <a
            :href="url.url7"
            :class="[
              'stat-tab',
              activeTab === 'marketing' ? 'stat-tab-active' : ''
            ]"
            v-if="
              condition.market !== 'amazon' &&
              !getAllAuthPro(marketingInvisibleAuth[condition.market])
            "
            @click.prevent="switchTab('marketing')"
          >
            <span>
              <font-awesome-icon :icon="['fas', 'cubes']" class="b-mr-5" />
              {{ $t('$shop_list_13') }}
            </span>
          </a>
        </div>
        <NoticeShopTable
          v-if="activeTab === 'shop'"
          ref="shopTableRef"
          :condition="condition"
          @order="handleOrder"
          @delete="showDeleteShopDialog"
          @addToCompare="handleAddToCompare"
        />
        <MarkeingTable
          v-else-if="activeTab === 'marketing'"
          ref="marketingTableRef"
          :condition="condition"
          @order="handleOrder"
          @delete="showDeleteShopDialog"
          @notice="showAddNoticeShopDialog2"
        ></MarkeingTable>
      </ResultFrame>
    </div>
    <Compare
      ref="compareRef"
      @compare="goToCompare"
      v-if="activeTab === 'shop'"
    ></Compare>

    <el-dialog-v2
      @keyup.enter="addNoticeShop"
      v-model="dialogShow"
      style="width: 360px"
      :show-close="true"
      top="30vh"
      modal-class="nint-dialog"
      :modal="false"
    >
      <template #header>
        <div class="dialog-title">{{ $t('$shop_search_13') }}</div>
      </template>
      <div class="dialog-text">
        <p>
          {{ $t('$shop_search_14') }}
          <span class="add-text">{{ noticeNum }}</span>
          {{ $t('$shop_search_15') }}
        </p>
        <p>
          {{ $t('$shop_search_16') }}
          <span class="add-text">{{ noticeLimit - noticeNum }}</span>
          {{ $t('$shop_search_17') }}
        </p>
        <p style="marign-bottom: none" v-if="activeTab === 'shop'">
          {{ $t('$shop_search_48') }}
          <br />
          ( {{ $t('$shop_search_19') }}
          <span class="add-text">30</span>
          {{ $t('$shop_search_20') }})
        </p>
        <p style="marign-bottom: none" v-else>
          [{{ shopName }}]{{ $t('$shop_list_14') }}
          <br />
          ({{ $t('$shop_search_19') }}
          <span class="add-text">30</span>
          {{ $t('$shop_search_20') }})
        </p>
      </div>
      <template #footer>
        <el-button @click="cancelDialog('dialogShow')">
          {{ $t('$cancel') }}
        </el-button>
        <el-button @click="addNoticeShop" class="active">
          {{ $t('$confirm') }}
        </el-button>
      </template>
    </el-dialog-v2>
    <el-dialog-v2
      @keyup.enter="deleteNoticeShop"
      v-model="deleteDialogShow"
      modal-class="nint-dialog"
      :modal="false"
      style="width: 360px"
      :show-close="true"
      top="30vh"
    >
      <template #header>
        <div class="dialog-title">{{ $t('$shop_search_13') }}</div>
      </template>
      <div class="dialog-text">
        <p>{{ $t('$shop_list_15') }}</p>
      </div>
      <template #footer>
        <el-button @click="cancelDialog('deleteDialogShow')">
          {{ $t('$cancel') }}
        </el-button>
        <el-button @click="deleteNoticeShop" class="warning">
          {{ $t('$confirm') }}
        </el-button>
      </template>
    </el-dialog-v2>

    <el-dialog-v2
      @keyup.enter="apiDialogBtnFunc"
      v-model="apiDialogShow"
      style="width: 360px"
      :show-close="true"
      top="30vh"
      modal-class="nint-dialog"
      :modal="false"
    >
      <template #header>
        <div class="dialog-title">{{ apiDialogHeader }}</div>
      </template>
      <div class="dialog-text" v-if="Array.isArray(apiDialogMsg)">
        <p v-for="item in apiDialogMsg" :key="item">{{ item }}</p>
      </div>
      <div class="dialog-text" v-else>{{ apiDialogMsg }}</div>
      <template #footer>
        <el-button @click="apiDialogBtnFunc" class="active">
          {{ $t('$confirm') }}
        </el-button>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
import { reactive, toRefs, computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import {
  orderShop as marketingOrderShop,
  deleteNoticeShop as marketingDeleteNoticeShopApi,
  addNoticeShop as marketingAddNoticeShopApi
} from 'src/api/marketing.js'
import { getShopTitle } from 'src/api/shop'
import {
  orderShop,
  deleteNoticeShop as deleteNoticeShopApi,
  addNoticeShop as addNoticeShopApi
} from 'src/api/shop.js'
import { $t } from 'src/boot/i18n'
import router from 'src/router/index.js'
import store from 'src/store/index.js'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import NInputWithBtn from 'src/components/NInputWithBtn'
import ResultFrame from 'src/components/ResultFrame'

import MarkeingTable from './MarketingTable'
import NoticeShopTable from './NoticeShopTable'
import Compare from './compare/Compare.vue'

export default {
  name: 'Index',
  components: {
    ConditionFrame,
    NInputWithBtn,
    NButton,
    ResultFrame,
    Compare,
    NoticeShopTable,
    MarkeingTable
  },
  setup() {
    const route = useRoute()
    const searchAuth = {
      rakuten: 'NoShopSearch',
      yahoo: 'NoYahooShopSearch',
      amazon: 'NoAmazonShopSearch'
    }
    const marketingSearchAuth = {
      rakuten: 'NoMarketingSearch',
      yahoo: 'NoYahooMarketingSearch'
    }
    const marketingInvisibleAuth = {
      rakuten: 'MarketingInvisible',
      yahoo: 'YahooMarketingInvisible',
      amazon: 'AmazonMarketingInvisible'
    }

    const state = reactive({
      shopUrl: '',
      condition: {
        market: route.query?.Cpage || 'rakuten',
        shop_title: '',
        platform_shop_code: route.query?.platform_shop_code
          ? decodeURIComponent(route.query?.platform_shop_code)
          : ''
      },
      shopTableRef: null,
      compareRef: null,
      marketingTableRef: null,
      activeTab: route.path.indexOf('shop') > -1 ? 'shop' : 'marketing',
      deletePlatformShopCodes: [],
      needDeleteLocal: false,
      shopCodes: [],
      shopName: '',
      breadCrumb: []
    })
    const dialogState = reactive({
      dialogShow: false,
      apiDialogShow: false,
      deleteDialogShow: false
    })

    const apiDialogState = reactive({
      apiDialogHeader: '',
      apiDialogMsg: '',
      apiDialogBtnFunc: null
    })

    function switchBreadCrumb(type) {
      const breadCrumb1 = [
        {
          label:
            route.query?.Cpage?.replace(
              route.query?.Cpage?.[0],
              route.query?.Cpage?.[0].toUpperCase()
            ) || 'Rakuten'
        },
        { label: $t('$shop_search_21') },
        { label: $t('$shop_search_22') }
      ]
      const breadCrumb2 = [
        {
          label:
            route.query?.Cpage?.replace(
              route.query?.Cpage?.[0],
              route.query?.Cpage?.[0].toUpperCase()
            ) || 'Rakuten'
        },
        { label: $t('$shop_search_21') },
        { label: $t('$shop_search_22'), name: 'marketingList' }
      ]
      if (state.activeTab === 'shop') {
        breadCrumb2[2].name = 'shopList'
      }
      if (type === 1) {
        state.breadCrumb = breadCrumb1
      } else {
        getShopTitle({
          market: state.condition.market,
          platform_shop_code: state.condition.platform_shop_code
        }).then((res) => {
          if (res.data.code === 20000) {
            state.breadCrumb = breadCrumb2
            state.breadCrumb.push({ label: res.data.data.shop_title })
          }
        })
      }
    }

    if (state.condition.platform_shop_code) {
      switchBreadCrumb(2)
    } else {
      switchBreadCrumb(1)
    }

    function handlefilterNoticeShop() {
      switchBreadCrumb(1)
      let ref = state.shopTableRef
      if (state.activeTab === 'shop') {
        ref = state.shopTableRef
      } else {
        ref = state.marketingTableRef
      }
      state.condition.platform_shop_code = ''
      ref.setMixParams(state.condition)
      ref.queryData(1, true)
    }

    function showAddNoticeShopDialog() {
      if (state.shopUrl === '') {
        apiDialogState.apiDialogHeader = $t('$shop_search_38')
        apiDialogState.apiDialogMsg = $t('$shop_list_16')
        apiDialogState.apiDialogBtnFunc = () => {
          cancelDialog('apiDialogShow')
        }
        dialogState.apiDialogShow = true
      } else {
        dialogState.dialogShow = true
      }
    }

    function showAddNoticeShopDialog2(row) {
      state.shopCodes = [row.platform_shop_code]
      state.shopName = row.shop_title
      dialogState.dialogShow = true
    }

    function addNoticeShop() {
      const queryParams = {
        market: state.condition.market
      }
      if (state.shopCodes.length > 0) {
        queryParams.platform_shop_codes = state.shopCodes
      } else {
        queryParams.shop_url = state.shopUrl
      }

      let addNoticeShopAPI = null
      if (state.activeTab === 'shop') {
        addNoticeShopAPI = addNoticeShopApi
      } else {
        addNoticeShopAPI = marketingAddNoticeShopApi
      }
      addNoticeShopAPI(queryParams)
        .then((res) => {
          let ref = state.shopTableRef
          if (state.activeTab === 'shop') {
            ref = state.shopTableRef
          } else {
            ref = state.marketingTableRef
          }
          apiDialogState.apiDialogBtnFunc = () => {
            ref.queryData(1, true)
            cancelDialog('apiDialogShow')
          }
          if (!res.data.data.success) {
            apiDialogState.apiDialogHeader = $t('$shop_search_38')
            apiDialogState.apiDialogMsg = res.data.data.msg
            dialogState.apiDialogShow = true
          } else {
            ElMessage.success($t('$shop_search_40'))
            ref.queryData(1, true)
          }
        })
        .finally(() => {
          if (state.shopCodes.length > 0) {
            state.shopCodes = []
            state.shopName = ''
          }
        })
      cancelDialog('dialogShow')
    }

    function cancelDialog(dialog) {
      dialogState[dialog] = false
    }

    const url = {
      url1: `${process.env.BASEURL}/shop?type=1`,
      url2: `${process.env.BASEURL}/marketing?type=2`,
      url3: `${process.env.BASEURL}/shop/search`,
      url4: `${process.env.BASEURL}/shop/itemListTrack?type=price`,
      url5: `${process.env.BASEURL}/shop/itemListTrack?type=title`,
      url6: state.condition.platform_shop_code
        ? `${process.env.BASEURL}/v/shop/list?Cpage=${
            state.condition.market
          }&platform_shop_code=${encodeURIComponent(
            state.condition.platform_shop_code
          )}`
        : `${process.env.BASEURL}/v/shop/list?Cpage=${state.condition.market}`,
      url7: state.condition.platform_shop_code
        ? `${process.env.BASEURL}/v/marketing/list?Cpage=${
            state.condition.market
          }&platform_shop_code=${encodeURIComponent(
            state.condition.platform_shop_code
          )}`
        : `${process.env.BASEURL}/v/marketing/list?Cpage=${state.condition.market}`
    }

    function handleOrder(params) {
      const queryParams = {
        market: state.condition.market,
        platform_shop_code: params.platform_shop_code,
        action_type: params.action_type
      }
      let orderShopAPI = null
      if (state.activeTab === 'shop') {
        orderShopAPI = orderShop
      } else {
        orderShopAPI = marketingOrderShop
      }
      orderShopAPI(queryParams).then((res) => {
        if (res.data.code === 20000) {
          let ref = state.shopTableRef
          if (state.activeTab === 'shop') {
            ref = state.shopTableRef
          } else {
            ref = state.marketingTableRef
          }
          ref.queryData(params.curPage, true)
        }
      })
    }

    function showDeleteShopDialog(params, type) {
      if (params.length === 0) {
        // apiDialogState.apiDialogHeader = $t('$shop_search_38')
        // apiDialogState.apiDialogMsg = $t('$shop_list_17')
        // apiDialogState.apiDialogBtnFunc = () => {
        //   cancelDialog('apiDialogShow')
        // }
        // dialogState.apiDialogShow = true
        ElMessage.warning($t('$shop_list_17'))
      } else {
        if (type === 'shop') {
          state.needDeleteLocal = true
        } else {
          state.needDeleteLocal = false
        }
        state.deletePlatformShopCodes = params
        dialogState.deleteDialogShow = true
      }
    }

    function deleteNoticeShop() {
      const queryParams = {
        market: state.condition.market,
        platform_shop_codes: state.deletePlatformShopCodes
      }

      let deleteNoticeShopAPI = null
      if (state.activeTab === 'shop') {
        deleteNoticeShopAPI = deleteNoticeShopApi
      } else {
        deleteNoticeShopAPI = marketingDeleteNoticeShopApi
      }
      deleteNoticeShopAPI(queryParams)
        .then((res) => {
          if (res.data.code === 20000) {
            if (state.needDeleteLocal) {
              state.deletePlatformShopCodes.forEach((item) => {
                state.compareRef.deleteShop(item)
              })
            } else {
              state.needDeleteLocal = false
            }

            let msg = ''
            if (res.data.data.result > 0) {
              msg += res.data.data.result + $t('$shop_list_64')
            }
            if (res.data.data.fail > 0) {
              if (msg) {
                msg += ','
              }
              msg += res.data.data.fail + $t('$shop_list_65')
            }

            ElMessage.success(msg)

            let ref = state.shopTableRef
            if (state.activeTab === 'shop') {
              ref = state.shopTableRef
            } else {
              ref = state.marketingTableRef
            }

            ref.queryData(1, true)
            cancelDialog('apiDialogShow')
          }
        })
        .then(() => {
          state.deletePlatformShopCodes = []
        })
      cancelDialog('deleteDialogShow')
    }

    function handleAddToCompare(params) {
      state.compareRef.addShop({
        platform_shop_code: params.platform_shop_code,
        shop_title: params.shop_title
      })
    }

    const noticeLimit = computed(() => {
      if (state.activeTab === 'shop') {
        return state.shopTableRef?.resData?.notice_shop_limit || 0
      } else {
        return state.marketingTableRef?.resData?.notice_shop_limit || 0
      }
    })

    const noticeNum = computed(() => {
      if (state.activeTab === 'shop') {
        return state.shopTableRef?.resData?.notice_shop_count || 0
      } else {
        return state.marketingTableRef?.resData?.notice_shop_count || 0
      }
    })
    const keyDownKey = ref(false)
    const keyDown = (e) => {
      keyDownKey.value = e.keyCode
    }
    const keyDown1 = (e) => {
      keyDownKey.value = 0
    }
    onMounted(() => {
      window.addEventListener('keydown', keyDown)
      window.addEventListener('keyup', keyDown1)
    })
    onUnmounted(() => {
      window.removeEventListener('keydown', keyDown, false)
      window.removeEventListener('keyup', keyDown1, false)
    })
    function switchTab(target) {
      const isMac = /macintosh|mac os x/i.test(navigator.userAgent)
      if (
        (keyDownKey.value === 17 && !isMac) ||
        (keyDownKey.value === 43 && isMac)
      ) {
        if (target !== 'shop') {
          window.open(url.url6)
        } else {
          window.open(url.url7)
        }
      } else {
        if (target !== 'shop') {
          router.push({
            name: 'marketingList',
            query: { Cpage: state.condition.market }
          })
        } else {
          router.push({
            name: 'shopList',
            query: { Cpage: state.condition.market }
          })
        }
      }
    }
    function goToTrack(type) {
      router.push({
        name: 'itemListTrack',
        query: { type, Cpage: state.condition.market }
      })
    }

    function gotoShopSearch(type) {
      router.push({
        name: type + 'Search',
        query: { Cpage: state.condition.market }
      })
    }

    function goToCompare() {
      router.push({ name: 'compare', query: { Cpage: state.condition.market } })
    }

    function linkTo(name) {
      router.push({ name, query: { Cpage: state.condition.market } })
    }
    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    return {
      url,
      handlefilterNoticeShop,
      showAddNoticeShopDialog,
      addNoticeShop,
      cancelDialog,
      showDeleteShopDialog,
      deleteNoticeShop,
      ...toRefs(state),
      ...toRefs(apiDialogState),
      ...toRefs(dialogState),
      handleOrder,
      handleAddToCompare,
      noticeLimit,
      noticeNum,
      switchTab,
      goToTrack,
      gotoShopSearch,
      goToCompare,
      getAllAuthPro,
      showAddNoticeShopDialog2,
      linkTo,
      searchAuth,
      marketingInvisibleAuth,
      marketingSearchAuth
    }
  }
}
</script>
<style lang="scss" scoped>
.label {
  font-weight: bold;
  margin-right: 5px;
}

.min-width {
  min-width: 470px;
}

.main-box {
  background: white;
  border: 1px solid transparent;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
  padding: 20px;
}

.index {
  :deep(.header) {
    border-radius: 3px 3px 0 0;
  }
}

.dialog-title {
  width: 100%;
}

.dialog-text {
  color: black;
  font-size: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: center;
  width: 100%;
}

.shop-title-search {
  align-items: flex-end;
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;

  div {
    margin-bottom: 2px;
    margin-top: 2px;
  }
}
</style>
