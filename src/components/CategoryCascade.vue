<template>
  <div>
    <el-select
      v-for="(item, index) in categoryList"
      :key="index"
      v-model="item.cidPath"
      @change="changeCategory(item.cidPath, item.list, item.level)"
    >
      <el-option
        v-for="items in item.list"
        :key="items.cid_path"
        :label="items.title"
        :value="items.cid_path"
      ></el-option>
    </el-select>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'

import { getChildrenList, getAllList } from '@/api/genre.js'

export default {
  name: 'nssb',
  props: ['cidPath', 'type'],
  emits: ['getCategoryTitles', 'callback'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      market:
        route.currentRoute.value.query?.Cpage === 'amazon'
          ? 'amazontree'
          : route.currentRoute.value.query?.Cpage
          ? route.currentRoute.value.query?.Cpage
          : 'rakuten',
      categoryList: []
    })

    const getLabels = () => {
      const keys = []
      const selectedTitles = []
      state.categoryList.forEach(category => {
        keys.push(category.cidPath)
        if (category && category.list) {
          category.list.forEach(item => {
            if (item.cid_path === category.cidPath) {
              selectedTitles.push(item.title)
            }
          })
        }
      })
      const combinedString = selectedTitles.join('>')
      const moldedString = combinedString.replace('>All','')
      emit('getCategoryTitles', moldedString)
    }

    // const arr = prop.cidPath?.length > 0 ? cloneDeep(prop.cidPath).split('@') : []
    async function init(flag) {
      if (prop.cidPath === '' || flag) {
        state.categoryList = []
        // 取一级类目
        const obj = {
          cidPath: '',
          list: [],
          level: 1
        }
        const params = {
          product_type: prop.type,
          cid_path: '',
          market:
            state.market === 'amazon'
              ? 'amazontree'
              : state.market
              ? state.market
              : 'rakuten'
        }
        obj.list = await getData(params)
        obj.list.unshift({ cid_path: '', title: 'All' })
        state.categoryList.push(obj)
      } else {
        state.categoryList = []
        const params = {
          product_type: prop.type,
          cid_path: prop.cidPath,
          market: state.market,
          is_buy: 0
        }
        const list = await getAllData(params)
        getAllChildren(list, 1)
      }
    }

    async function initFormsByLocalStorage(cidPath) {
      state.categoryList = []
      const params = {
        product_type: prop.type,
        cid_path: cidPath,
        market: state.market,
        is_buy: 0
      }
      const list = await getAllData(params)
      getAllChildren(list, 1)
    }

    function getAllChildren(arr, level) {
      const obj = {
        cidPath: '',
        list: [],
        level
      }
      arr.forEach((item) => {
        if (item.status.type === 0) {
          obj.list.push(item)
        }
      })
      // obj.list.forEach(item => {
      //   item.title = geneTreeLabel(item.title, item.status)
      // })
      obj.list.unshift({ cid_path: '', title: 'All' })
      let flag = false
      arr.forEach((item) => {
        if (item.is_checked) {
          flag = true
          obj.cidPath = item.cid_path
          state.categoryList.push(obj)
          if (item.children.length > 0) {
            getAllChildren(item.children, level + 1)
          }
        }
      })
      if (!flag) {
        state.categoryList.push(obj)
      }
    }
    init()
    function getData(params) {
      return getChildrenList(params).then((res) => {
        if (res.data.code === 20000) {
          const arr = []
          res.data.data.children.forEach((item) => {
            if (item.status.type === 0) {
              arr.push(item)
            }
          })
          return arr
        } else {
          return []
        }
      })
    }
    function getAllData(params) {
      return getAllList(params).then((res) => {
        if (res.data.code === 20000) {
          return res.data.data.list
        } else {
          return []
        }
      })
    }
    async function changeCategory(cidPath, list, level) {
      emit('callback', cidPath, false)
      state.categoryList.splice(level, state.categoryList.length)
      let isParent = true
      list.forEach((item) => {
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
          const params = {
            product_type: prop.type,
            cid_path: cidPath,
            market:
              state.market === 'amazon'
                ? 'amazontree'
                : state.market
                ? state.market
                : 'rakuten'
          }
          obj.list = await getData(params)
          if (obj.list.length > 0) {
            obj.list.unshift({ cid_path: '', title: 'All' })
            state.categoryList.push(obj)
          }
        }
      }
      let cid = ''
      if (cidPath === '') {
        if (level > 1) {
          cid = state.categoryList[level - 2].cidPath
        } else {
          cid = ''
        }
      } else {
        cid = cidPath
      }
      emit('callback', cid, true)
      getLabels()
    }

    return {
      ...toRefs(state),
      changeCategory,
      init,
      initFormsByLocalStorage,
      getLabels
    }
  }
}
</script>
