<template>
  <!-- <NormalBtn
    class="btn"
    :label="label"
    :iconLeft="iconLeft"
    :disabled="disabled"
    @click.stop="addDialog"
  ></NormalBtn> -->
  <span
    :class="disabled || !isAuth ? 'add-btn disabled-btn' : 'add-btn'"
    @click.stop="!disabled && isAuth ? addDialog() : ''"
  >
    <i :class="iconLeft" style="margin-right: 5px"></i>
    {{ label }}
  </span>
  <el-dialog-v2
    v-model="showDialog"
    :title="$t('$caution')"
    width="350px"
    :show-close="true"
    :append-to-body="true"
    modal-class="nint-dialog"
    @keyup.enter="addItem"
  >
    <p>{{ $t('$stat_select_folder') }}</p>
    <el-select v-model="categoryId" @change="setSubType">
      <el-option
        v-for="item in folderList"
        :key="item.catalog_id"
        :label="item.catalog_title"
        :value="item.catalog_id"
      />
    </el-select>
    <p>
      {{ $t('$stat_add_item_title8') }}
      <span class="red">{{ folderNum }}</span>
      {{ $t('$stat_add_item_title2') }}
    </p>
    <p>
      {{ $t('$stat_add_item_title9') }}
      <span class="red">{{ totalNum - noticeNum }}</span>
      {{ $t('$stat_add_item_title3') }}
    </p>
    <p>{{ $t('$stat_sure_add') }}</p>
    <template #footer>
      <el-button @click="showDialog = false">
        {{ $t('$cancel') }}
      </el-button>
      <el-button @click="addItem" class="active">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
  <el-dialog-v2
    v-model="errorDialog"
    :title="$t('$stat_add_item_title17')"
    width="460px"
    :show-close="true"
    :append-to-body="true"
    modal-class="nint-dialog"
    @keyup.enter="errorDialog = false"
  >
    <p>{{ $t('$stat_add_item_title10') }}</p>
    <p>{{ $t('$stat_add_item_title11') }}</p>
    <p>{{ $t('$stat_add_item_title12') }}</p>
    <p>{{ $t('$stat_add_item_title13') }}</p>
    <p>
      <a
        href="https://cs-support.nint.jp/knowledge/kb-tickets/new"
        target="_blank"
      >
        {{ $t('$stat_add_item_title14') }}
      </a>
    </p>
    <template #footer>
      <el-button @click="errorDialog = false" class="active">
        {{ $t('$confirm') }}
      </el-button>
    </template>
  </el-dialog-v2>
</template>
<script>
import { defineComponent, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { ElMessage } from 'element-plus'

import { getCatalogs, noticeItems } from 'src/api/item'
import { $t } from 'src/boot/i18n'
import store from 'src/store/index.js'

// import NormalBtn from 'src/components/NormalBtn'
export default defineComponent({
  // components: { NormalBtn },
  props: ['label', 'iconLeft', 'checked', 'disabled'],
  setup(prop, { emit }) {
    const route = useRoute()
    const state = reactive({
      showDialog: false,
      market: route.query.Cpage || 'rakuten',
      categoryId: '',
      folderList: [],
      errorDialog: false,
      noticeNum: 0,
      totalNum: 0,
      folderNum: 0
    })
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
    function addItem() {
      const params = {
        market: state.market,
        unique_item_codes: prop.checked.map((item) => {
          return item.unique_item_code
        }),
        catalog_id: state.categoryId
      }
      noticeItems(params).then((res) => {
        if (res.data.code === 20000) {
          state.showDialog = false
          state.successDialog = true
          if (res.data.data.success * 1 > 0) {
            if (res.data.data.success * 1 <= state.totalNum - state.noticeNum) {
              ElMessage.success(
                $t('$stat_add_item_analysis') + $t('$stat_add_item_title15')
              )
            } else {
              ElMessage.error(
                $t('$stat_add_item_analysis') + $t('$stat_add_item_title16')
              )
            }
          } else {
            ElMessage.warning($t('$shop_tableName32'))
          }
        } else {
          ElMessage.error(res.data.message)
        }
      })
    }
    function getData() {
      getCatalogs({
        market: route.currentRoute.value.query?.Cpage || 'rakuten',
        need_count: 1
      }).then((res) => {
        if (res.data.code === 20000) {
          state.noticeNum = res.data.data.notice_item_count
          state.totalNum = res.data.data.notice_item_limit
          state.categoryId = res.data.data.list[0].catalog_id
          state.folderList = res.data.data.list
          state.folderNum = res.data.data.list[0].item_count || 0
          state.showDialog = true
        }
      })
    }
    function addDialog() {
      getData()
    }
    function setSubType(param) {
      state.folderList.forEach((item) => {
        if (item.catalog_id === param) {
          state.folderNum = item.item_count
        }
      })
    }
    return {
      ...toRefs(state),
      addItem,
      addDialog,
      setSubType
    }
  }
})
</script>
