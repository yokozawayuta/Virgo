<template>
  <div class="index">
    <div class="breadCrumb">
      <template v-for="(item, index) in breadCrumb" :key="index">
        <span class="split" v-if="index !== 0"> > </span>
        <span>{{ item }}</span>
      </template>
    </div>

    <div class="main-box" v-loading="loading">
      <ConditionFrame icon="fas fa-sliders-h">
        <el-row>
          <el-col :span="8" class="min-width" v-if="getAllAuthPro('ServicePackAdmin') || getAllAuthPro('ServicePackSuperAdmin')">
            <span class="label">追跡中から検索</span>
            <NInputWithBtn
              v-model="condition.shop_title"
              buttonLabel="検索"
              @click="handlefilterNoticeShop"
              style="width: 248px"
              placeholder="ショップ名を入力"
            ></NInputWithBtn>
          </el-col>
          <el-col :span="8" class="min-width">
            <span class="label">ショップ追跡 </span>
            <NInputWithBtn
              v-model="shopUrl"
              buttonLabel="追加"
              @click="showAddNoticeShopDialog"
              style="width: 248px"
              placeholder="ショップURLを入力"
            ></NInputWithBtn>
          </el-col>
          <el-col :span="8" class="b-flex">
            <template v-if="activeTab === 'shop'">
              <NButton colorType="green" class="btn-margin-right" style="width: 149px" v-if="!getAllAuthPro('NoShopSearch')">
                <a @click="gotoShopSeach('shop')"> <q-icon name="fas fa-search"></q-icon>ショップ検索 </a>
              </NButton>
              <NButton class="btn-margin-left" v-if="condition.market !== 'amazon'"
                ><a @click="goToTrack('price')">価格追跡中リスト</a></NButton
              >
              <NButton class="btn-margin-left" v-if="condition.market !== 'amazon'"
                ><a @click="goToTrack('title')">改名追跡中リスト</a></NButton
              >
            </template>

            <template v-else>
              <NButton colorType="green" class="btn-margin-right" style="width: 149px" v-if="!getAllAuthPro('NoMarketingSearch')">
                <a @click="gotoShopSeach('marketing')"> <q-icon name="fas fa-search"></q-icon>上昇ショップ検索 </a>
              </NButton>
            </template>
          </el-col>
        </el-row>
      </ConditionFrame>
      <ResultFrame>
        <div class="b-flex">
          <div :class="['tab2', activeTab === 'shop' ? 'active2' : '']">
            <span @click="switchTab">
              <q-icon name="fas fa-cubes"></q-icon>
              販売サマリー
            </span>
          </div>
          <div
            :class="['tab2', 'noborderLeft', activeTab === 'marketing' ? 'active2' : '']"
            v-if="condition.market !== 'amazon' && !getAllAuthPro('MarketingInvisible')"
          >
            <span @click="switchTab">
              <q-icon name="fas fa-chart-line"></q-icon>
              広告・施策状況
            </span>
          </div>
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
    <Compare ref="compareRef" @compare="goToCompare" v-if="activeTab === 'shop'"></Compare>

    <NDialog v-model="dialogShow" style="width: 360px" :show-close="false" top="30vh">
      <template #header>
        <div class="dialog-title">要注意!</div>
      </template>
      <div class="dialog-text">
        <p>既に<span class="add-text">{{ noticeNum }}</span>店舗が登録されており、</p>
        <p>残り<span class="add-text">{{ noticeLimit - noticeNum }}</span>店舗を追加することができます。</p>
        <p style="marign-bottom: none" v-if="activeTab === 'shop'">
          ショップ分析に追加登録しますか？<br />
          (追加後<span class="add-text">30</span>日間は一覧から削除できません。)
        </p>
        <p style="marign-bottom: none" v-else>
          [{{shopName}}]を広告分析に追加登録しますか？<br />
          (追加後<span class="add-text">30</span>日間は一覧から削除できません。)
        </p>
        <div class="dialog-footer" style="margin-bottom: 1.75em">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="cancelDialog('dialogShow')"
          >
            Cancel
          </NButton>
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="addNoticeShop"
            class="q-ml-md"
          >
            OK
          </NButton>
        </div>
      </div>
    </NDialog>
    <NDialog
      v-model="deleteDialogShow"
      style="width: 360px"
      :show-close="false"
      top="30vh"
    >
      <template #header>
        <div class="dialog-title">要注意!</div>
      </template>
      <div class="dialog-text">
        <p>本当に追跡中から削除しますか？</p>
        <div class="dialog-footer" style="margin-bottom: 1.75em">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="cancelDialog('deleteDialogShow')"
          >
            Cancel
          </NButton>
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="deleteNoticeShop"
            class="q-ml-md"
          >
            OK
          </NButton>
        </div>
      </div>
    </NDialog>

    <NDialog v-model="apiDialogShow" style="width: 360px" :show-close="false" top="30vh">
      <template #header>
        <div class="dialog-title">{{ apiDialogHeader }}</div>
      </template>
      <div class="dialog-text" v-if="Array.isArray(apiDialogMsg)"><p v-for="item in apiDialogMsg" :key="item">{{item}}</p></div>
       <div class="dialog-text" v-else>{{ apiDialogMsg }}</div>
      <template #footer>
        <div class="dialog-footer">
          <NButton
            colorType="orange"
            style="width: 120px; color: black"
            @click="apiDialogBtnFunc"
          >
            OK
          </NButton>
        </div>
      </template>
    </NDialog>
  </div>
</template>
<script>
import ConditionFrame from 'src/components/ConditionFrame'
import NInputWithBtn from 'src/components/NInputWithBtn'
import NButton from 'src/components/NButton'
import ResultFrame from 'src/components/ResultFrame'
import Compare from './compare/Compare.vue'
import NDialog from 'src/components/NDialog'
import NoticeShopTable from './NoticeShopTable'
import MarkeingTable from './MarketingTable'
import router from 'src/router/index.js'
import {
  orderShop,
  deleteNoticeShop as deleteNoticeShopApi,
  addNoticeShop as addNoticeShopApi
} from 'src/api/shop.js'
import {
  orderShop as marketingOrderShop,
  deleteNoticeShop as marketingDeleteNoticeShopApi,
  addNoticeShop as marketingAddNoticeShopApi
} from 'src/api/marketing.js'
import { useRoute } from 'vue-router'
import { reactive, toRefs, computed } from 'vue'
import store from 'src/store/index.js'
export default {
  name: 'Index',
  components: {
    ConditionFrame,
    NInputWithBtn,
    NButton,
    ResultFrame,
    NDialog,
    Compare,
    NoticeShopTable,
    MarkeingTable
  },
  setup() {
    if (getAllAuthPro('MarketingInvisible')) {
      router.push({ name: 'error' })
    }
    const route = useRoute()
    const state = reactive({
      shopUrl: '',
      condition: {
        market: route.query?.Cpage || 'rakuten',
        shop_title: '',
        platform_shop_code: (route.query?.platform_shop_code) ? decodeURIComponent(route.query?.platform_shop_code) : ''
      },
      shopTableRef: null,
      compareRef: null,
      marketingTableRef: null,
      activeTab: route.path.indexOf('shop') > -1 ? 'shop' : 'marketing',
      deletePlatformShopCodes: [],
      shopCodes: [],
      shopName: ''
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

    const breadCrumb = [
      route.query?.Cpage?.replace(route.query?.Cpage?.[0], route.query?.Cpage?.[0].toUpperCase()) || 'Rakuten',
      'ショップ分析 ',
      ' ショップ一覧'
    ]

    function handlefilterNoticeShop() {
      let ref = state.shopTableRef
      if (state.activeTab === 'shop') {
        ref = state.shopTableRef
      } else {
        ref = state.marketingTableRef
      }
      ref.queryData(1, true)
    }

    function showAddNoticeShopDialog() {
      if (state.shopUrl === '') {
        apiDialogState.apiDialogHeader = '警告'
        apiDialogState.apiDialogMsg = '追跡したいショップのURLを入力して下さい'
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
      addNoticeShopAPI(queryParams).then((res) => {
        if (!res.data.data.success) {
          apiDialogState.apiDialogHeader = '警告'
          apiDialogState.apiDialogMsg = res.data.data.msg
        } else {
          apiDialogState.apiDialogMsg = '追跡に成功しました！'
          apiDialogState.apiDialogHeader = ''
        }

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
        dialogState.apiDialogShow = true
      }).finally(() => {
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
      url5: `${process.env.BASEURL}/shop/itemListTrack?type=title`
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
          ref.queryData(1, true)
        }
      })
    }

    function showDeleteShopDialog(params) {
      if (params.length === 0) {
        apiDialogState.apiDialogHeader = '警告'
        apiDialogState.apiDialogMsg = '削除には最低一件以上ショップを選択して下さい。'
        apiDialogState.apiDialogBtnFunc = () => {
          cancelDialog('apiDialogShow')
        }
        dialogState.apiDialogShow = true
      } else {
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
      deleteNoticeShopAPI(queryParams).then((res) => {
        if (res.data.code === 20000) {
          apiDialogState.apiDialogHeader = ''
          // let msg = ''
          // if (res.data.data.result > 0) {
          //   msg += res.data.data.result + '件成功しました'
          // }
          // if (res.data.data.fail > 0) {
          //   if (msg) {
          //     msg += ','
          //   }
          //   msg += res.data.data.fail + '失敗しました(一覧追加後30日間は削除ができません)'
          // }
          apiDialogState.apiDialogMsg = res.data.data.msg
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
          dialogState.apiDialogShow = true
        }
      }).then(() => {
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
        return state.shopTableRef?.resData?.total_num || 0
      } else {
        return state.marketingTableRef?.resData?.notice_shop_count || 0
      }
    })

    function switchTab() {
      if (state.activeTab === 'shop') {
        router.push({ name: 'marketingList', query: { Cpage: state.condition.market } })
      } else {
        router.push({ name: 'shopList', query: { Cpage: state.condition.market } })
      }
    }
    function goToTrack(type) {
      router.push({ name: 'itemListTrack', query: { type, Cpage: state.condition.market } })
    }

    function gotoShopSeach(type) {
      router.push({ name: type + 'Search', query: { Cpage: state.condition.market } })
    }

    function goToCompare() {
      router.push({ name: 'compare', query: { Cpage: state.condition.market } })
    }

    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    return {
      breadCrumb,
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
      gotoShopSeach,
      goToCompare,
      getAllAuthPro,
      showAddNoticeShopDialog2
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
  border: 1px solid transparent;
  padding: 20px 20px 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}

.index {
  :deep(.header) {
    border-radius: 3px 3px 0 0;
  }
}

.dialog-title {
  width: 100%;
  text-align: center;
}
.dialog-text {
  color: black;
  font-size: 12px;
}
.dialog-footer {
  width: 100%;
  display: flex;
  justify-content: center;
}
</style>
