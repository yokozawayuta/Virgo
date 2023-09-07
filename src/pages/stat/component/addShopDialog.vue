<template>
  <!-- <NormalBtn
    class="btn"
    :label="label"
    :iconLeft="iconLeft"
    @click.stop="addDialog"
  ></NormalBtn> -->
  <span
    :class="disabled || !isAuth ? 'add-btn disabled-btn' : 'add-btn'"
    @click="!disabled && isAuth ? addDialog() : ''"
  >
    <i :class="iconLeft" style="margin-right: 2px"></i>
    {{ label }}
  </span>
  <el-dialog-v2
    v-model="showDialog"
    modal-class="nint-dialog"
    @keyup.enter="addShop"
    :title="$t('$caution')"
    width="350px"
    :show-close="true"
    :append-to-body="true"
  >
    <p>{{ $t('$stat_add_shop_title') }}</p>
    <p class="b-ml-20">
      {{ $t('$stat_add_shop_title1') }}
      <span class="red">{{ noticeNum }}</span>
      {{ $t('$stat_add_shop_title4') }}
    </p>
    <p>{{ $t('$stat_add_shop_title2') }}</p>
    <p class="b-ml-20">
      {{ $t('$stat_add_shop_title1') }}
      <span class="red">{{ totalNum - noticeNum }}</span>
      {{ $t('$stat_add_shop_title4') }}
    </p>
    <p>
      {{ $t('$stat_add_shop_title3') }}
      <span class="red">{{ shopNum }}</span>
      {{ $t('$stat_add_shop_title17') }}
    </p>
    <p>{{ $t('$stat_sure_add') }}</p>
    <template #footer>
      <el-button @click="showDialog = false">
        {{ $t('$cancel') }}
      </el-button>
      <el-button @click="addShop" class="active">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
  <el-dialog-v2
    v-model="successDialog"
    width="350px"
    :title="$t('$warning')"
    :show-close="true"
    :append-to-body="true"
    modal-class="nint-dialog"
    @keyup.enter="callback"
  >
    <p>{{ errText }}</p>
    <template #footer>
      <el-button @click="callback">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
  <el-dialog-v2
    v-model="errorDialog"
    :title="$t('$warning')"
    width="350px"
    :show-close="true"
    :append-to-body="true"
    modal-class="nint-dialog"
    @keyup.enter="errorDialog = false"
  >
    <p>{{ $t('$stat_add_item_title6') }}</p>
    <template #footer>
      <el-button @click="errorDialog = false" class="active">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
</template>
<script>
import { defineComponent, reactive, toRefs, watch } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { addNoticeShop, getNoticeInfo } from 'src/api/shop'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

// import NormalBtn from 'src/components/NormalBtn'
export default defineComponent({
  // components: { NormalBtn },
  props: ['label', 'iconLeft', 'market', 'checked', 'disabled'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      showDialog: false,
      market: prop.market
        ? prop.market
        : route.query.Cpage
        ? route.query.Cpage
        : 'rakuten',
      successDialog: false,
      errorDialog: false,
      errText: '',
      noticeNum: 0,
      totalNum: 0,
      shopList: [],
      shopNum: 0,
      isAuth: false
    })
    watch(
      () => prop.checked,
      (newVal, oldVal) => {
        state.shopList = []
        prop.checked.forEach((item) => {
          if (state.shopList.indexOf(item.platform_shop_code) < 0) {
            state.shopList.push(item.platform_shop_code)
          }
        })
        state.shopNum = state.shopList.length
      },
      {
        deep: true,
        immediate: true
      }
    )
    function getAllAuthPro(auth) {
      return store.getters['example/getAllAuthPro'](auth)
    }
    state.isAuth =
      getAllAuthPro('ShopController') &&
      (state.market === 'rakuten'
        ? !getAllAuthPro('ShopInvisible')
        : state.market === 'yahoo'
        ? !getAllAuthPro('YahooShopInvisible')
        : !getAllAuthPro('AmazonShopInvisible'))
    function addShop() {
      const params = {
        market: state.market,
        platform_shop_codes: state.shopList
      }
      if (
        params.platform_shop_codes?.length >
        state.totalNum - state.noticeNum
      ) {
        state.showDialog = false
        state.successDialog = true
        state.errText = $t('$stat_add_item_title7')
        return false
      }
      addNoticeShop(params).then((res) => {
        if (res.data?.code === 20000 && res.data?.data?.success) {
          state.showDialog = false

          ElMessage.success($t('$stat_add_item_title5'))
          emit('addSuccess', state.shopList)

          getNotice()
        } else {
          let message = res.data.data.msg
          if (Array.isArray(message)) {
            message = res.data.data.msg.join('<br/>')
          }
          ElMessage({
            message,
            dangerouslyUseHTMLString: true,
            type: 'error'
          })
        }
      })
    }
    function getNotice() {
      getNoticeInfo({
        market: state.market
      }).then((res) => {
        if (res.data.code === 20000) {
          state.noticeNum = res.data.data.notice_shop_count
          state.totalNum = res.data.data.notice_shop_limit
        }
      })
    }
    function addDialog() {
      if (prop.checked.length > 0) {
        getNotice()
        state.showDialog = true
      } else {
        ElMessage.warning($t('$shop_search_39'))
        // state.errorDialog = true
      }
    }
    function callback() {
      state.successDialog = false
    }
    return {
      ...toRefs(state),
      addShop,
      addDialog,
      callback
    }
  }
})
</script>
<style lang="scss" scoped>
.btn {
  .q-btn .q-icon {
    font-size: 14px;
  }
}
</style>
