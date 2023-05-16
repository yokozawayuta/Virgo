<template>
  <div>
    <el-select v-for="(item, index) in categoryList" :key="index" v-model="item.cidPath" @change="changeCategoey(item.cidPath, item.list, item.level)">
      <el-option v-for="items in item.list" :key="items.cid_path" :label="items.title" :value="items.cid_path" :class="'option' + items.shopNum"></el-option>
    </el-select>
  </div>
</template>
<script>
import { getShopScaleSales } from 'src/api/shop/shop.js'
import { computed, reactive, toRefs, watch } from 'vue'
import { useRouter } from 'vue-router'
import { cloneDeep } from 'lodash'
// import { cloneDeep } from 'lodash'
export default {
  name: 'CategoryCascade',
  props: ['cidPath', 'platform_shop_codes', 'date_start', 'date_end'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      categoryList: [],
      lastData: {}
    })
    const params = {
      market: state.market,
      platform_shop_codes: prop.platform_shop_codes,
      date_start: prop.date_start,
      date_end: prop.date_end,
      cid_path: ''
    }
    // const arr = prop.cidPath?.length > 0 ? cloneDeep(prop.cidPath).split('@') : []
    async function init() {
      state.categoryList = []
      params.cid_path = prop.cidPath
      state.lastData = await getData(params)
      const obj = {
        cidPath: '',
        list: [],
        level: state.lastData?.cid_Paths?.length
      }
      if (prop.cidPath === '') {
        const list = cloneDeep(state.lastData.list)
        obj.list = formatter(list)
        state.categoryList.push(obj)
      } else {
        state.lastData.cid_Paths.forEach(async (item, index) => {
          params.cid_path = item
          const data = await getData(params)
          const obj = {
            cidPath: state.lastData.cid_Paths[index + 1] || '',
            list: [],
            level: index + 1
          }
          obj.list = formatter(data.list)
          state.categoryList.push(obj)
        })
      }
    }
    function formatter(list) {
      const arr = []
      list.forEach(item => {
        const obj = {
          cid_path: item.cid_path,
          shopNum: 0,
          is_parent: item.is_parent,
          title: item.cid_path_title + '('
        }
        let str = ''
        item.sales.forEach((items, index) => {
          if (items.sales > 0) {
            obj.shopNum++
            if (index === 0) {
              str = prop.platform_shop_codes.indexOf(items.platform_shop_code) + 1
            } else {
              str = str + ',' + (prop.platform_shop_codes.indexOf(items.platform_shop_code) + 1)
            }
          }
        })
        obj.title = obj.title + str + ')'
        arr.push(obj)
      })
      arr.unshift({ cid_path: '', title: 'All' })
      return arr
    }
    // 初始化
    init()
    function getData(params) {
      return getShopScaleSales(params).then(res => {
        if (res.data.code === 20000) {
          return res.data.data
        } else {
          return []
        }
      })
    }
    async function changeCategoey(cidPath, list, level) {
      state.categoryList.splice(level, state.categoryList.length)
      let isParent = true
      list.forEach(item => {
        if (item.cid_path === cidPath) {
          isParent = item.is_parent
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
          const list = cloneDeep(state.lastData.list)
          obj.list = formatter(list)
          state.categoryList.push(obj)
        }
      }
      emit('callback', cidPath)
    }
    const flag = computed(() => {
      return {
        startDate: prop.start_date,
        endDate: prop.date_end
      }
    })
    watch(
      () => flag,
      (newVal, oldVal) => {
        alert(1)
        init()
      },
      {
        deep: true
      }
    )
    return {
      ...toRefs(state),
      changeCategoey
    }
  }
}
</script>
