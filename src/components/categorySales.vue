<template>
  <el-row v-for="(item, index) in categoryList" :key="index">
    <el-select
      v-model="item.cidPath"
      @change="changeCategory(item.cidPath, item.list, item.level)"
      :disabled="disabled"
    >
      <el-option
        v-for="items in item.list"
        :key="items.cid_path"
        :label="items.title"
        :value="items.cid_path"
        :class="'option' + items.shopNum"
      ></el-option>
    </el-select>
    <div v-if="disabled && index === categoryList.length - 1">
      <div class="loaderWrapper-inline">
        <div
          class="loader-inline"
          style="width: 20px; height: 20px; margin-top: 10px"
        ></div>
      </div>
    </div>
  </el-row>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import { cloneDeep } from 'lodash'

import { getShopScaleSales } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date'

import { getLocal } from 'src/pages/shop/list/compare/compare'
// import { cloneDeep } from 'lodash'
export default {
  name: 'CategoryCascadeSales',
  props: ['cidPath', 'platform_shop_codes', 'date_start', 'date_end', 'market'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      market:
        route.currentRoute.value.query?.Cpage === 'amazon'
          ? 'amazontree'
          : route.currentRoute.value.query?.Cpage
          ? route.currentRoute.value.query?.Cpage
          : 'rakuten',
      categoryList: [],
      lastData: {},
      selectCategory: [],
      disabled: false
    })
    if (prop.market) {
      state.market = cloneDeep(prop.market)
      if (state.market === 'amazon') {
        state.market = 'amazontree'
      }
    }
    const params = {
      market: state.market,
      platform_shop_codes: prop.platform_shop_codes,
      date_start: '',
      date_end: '',
      cid_path: ''
    }
    if (prop.date_start && prop.date_end) {
      params.date_start = cloneDeep(prop.date_start)
      params.date_end = cloneDeep(prop.date_end)
    } else {
      const monthRange = getLocal(
        (route.currentRoute.value.query?.Cpage || 'rakuten') + 'shop-dateRange'
      ).monthRange
      const arr = getMonthsInRange(monthRange.start, monthRange.end)
      params.date_start = arr[0]
      params.date_end = arr[arr.length - 1]
    }

    async function init() {
      state.disabled = true
      let title = ''
      state.categoryList = []
      params.cid_path = prop.cidPath
      state.lastData = await getData(params)
      const lastList = state.lastData.list
      title = state.lastData.cid_path_title
      const obj = {
        cidPath: '',
        list: [],
        level: state.lastData?.cid_paths?.length
      }
      if (prop.cidPath === '') {
        // 初始化
        if (state.lastData.list.length > 0) {
          const list = cloneDeep(state.lastData.list)
          obj.list = formatter(list)
          state.categoryList.push(obj)
        }
        state.disabled = false
        emit('callback', '', 'ALL', true)
      } else {
        for (let i = 0; i < state.lastData.cid_paths.length; i++) {
          if (i < state.lastData.cid_paths.length - 1) {
            params.cid_path = state.lastData.cid_paths[i]
            const data = await getData(params)
            title = data.cid_path_title
            if (title !== 'all') {
              state.selectCategory.push({
                cid_path_title: data.cid_path_title,
                cid_path: params.cid_path,
                level: i
              })
            }
            if (data.list.length > 0) {
              const obj = {
                cidPath:
                  i === state.lastData.cid_paths.length - 1
                    ? ''
                    : state.lastData.cid_paths[i + 1],
                list: [],
                level: i + 1
              }
              obj.list = formatter(data.list)
              state.categoryList.push(obj)
            }
          } else {
            title = state.lastData.cid_path_title
            params.cid_path = prop.cidPath
            if (title !== 'all') {
              state.selectCategory.push({
                cid_path_title: state.lastData.cid_path_title,
                cid_path: prop.cidPath,
                level: i
              })
            }

            if (lastList.length > 0) {
              const obj = {
                cidPath:
                  i === state.lastData.cid_paths.length - 1
                    ? ''
                    : state.lastData.cid_paths[i + 1],
                list: [],
                level: i + 1
              }

              obj.list = formatter(lastList)
              state.categoryList.push(obj)
            }
          }
        }
        state.disabled = false
        emit('callback', params.cid_path, title, true)
      }
    }
    function formatter(list) {
      const arr = []
      list.forEach((item) => {
        const obj = {
          cid_path: item.cid_path,
          shopNum: 0,
          is_parent: item.is_parent,
          title: item.cid_path_title
        }
        const str = []
        item.sales.forEach((items, index) => {
          if (items.sales > 0) {
            obj.shopNum++
            str.push(
              prop.platform_shop_codes.indexOf(items.platform_shop_code) + 1
            )
          }
        })
        if (prop.platform_shop_codes.length > 1) {
          obj.title = obj.title + '(' + $t('$condition11') + str.join(',') + ')'
        }
        arr.push(obj)
      })
      arr.unshift({ cid_path: '', title: 'All' })
      return arr
    }
    // 初始化
    init()
    function getData(params) {
      return getShopScaleSales(params)
        .then((res) => {
          if (res.data.code === 20000) {
            if (
              res.data.data.list.length === 1 &&
              res.data.data.list[0].cid_path === params.cid_path
            ) {
              res.data.data.list = []
            }
            return res.data.data
          } else {
            return []
          }
        })
        .catch(() => {})
    }
    async function changeCategory(cidPath, list, level) {
      state.disabled = true
      emit('callback', cidPath, '', false)
      state.categoryList.splice(level, state.categoryList.length)
      state.categoryList[state.categoryList.length - 1].cidPath = cidPath
      state.selectCategory.splice(level - 1, state.selectCategory.length)
      let isParent = true
      let title = ''
      list.forEach((item) => {
        if (item.cid_path === cidPath) {
          isParent = item.is_parent
          title = item.title
          if (level === 1 || title !== 'All') {
            state.selectCategory.push({
              cid_path_title: title,
              cid_path: cidPath,
              level
            })
          }
        }
      })
      if (isParent > 0) {
        if (cidPath !== '') {
          const obj = {
            cidPath: '',
            list: [],
            level: level + 1
          }
          params.cid_path = cidPath
          state.lastData = await getData(params)
          if (state.lastData.list.length > 0) {
            const list = cloneDeep(state.lastData.list)
            obj.list = formatter(list)
            state.categoryList.push(obj)
          }
        }
      }
      if (cidPath === '' && state.categoryList.length > 1) {
        cidPath = state.categoryList[state.categoryList.length - 2].cidPath
      }
      state.disabled = false
      const titleChart =
        state.selectCategory[state.selectCategory.length - 1].cid_path_title
      emit('callback', cidPath, titleChart, false)
    }

    async function changeCategoryByLevel(cid, level) {
      await changeCategory(cid, state.categoryList[level - 1].list, level)
    }

    return {
      ...toRefs(state),
      init,
      changeCategory,
      changeCategoryByLevel
    }
  }
}
</script>
