
<script setup>
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'

import { getChildrenList, getAllList } from '@/api/genre.js'

const props = defineProps(['cidPath', 'type'])
const cidPath = computed(() => props.cidPath)

const emit = defineEmits(['callback'])
const route = useRouter()
const state = reactive({
  selectedCidPath: props.cidPath,
  market:
    route.currentRoute.value.query?.Cpage === 'amazon'
      ? 'amazontree'
      : route.currentRoute.value.query?.Cpage
      ? route.currentRoute.value.query?.Cpage
      : 'rakuten',
  categoryList: []
})

async function init(flag) {
  if (cidPath.value === '' || flag) {
    state.categoryList = []
    const obj = {
      cidPath: '',
      list: [],
      level: 1
    }
    const params = {
      product_type: props.type,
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
      product_type: props.type,
      cid_path: cidPath.value,
      market: state.market,
      is_buy: 0
    }
    const list = await getAllData(params)
    getAllChildren(list, 1)
  }
}
init()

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
  state.categoryList.splice(level, Math.max(0, state.categoryList.length - level))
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
        product_type: props.type,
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
  const cid = cidPath === ''
  ? (level > 1 ? state.categoryList[level - 2]?.cidPath || '' : '')
  : cidPath
  emit('callback', cid, true)
}
</script>
<template>
  <div>
    <el-select
      v-for="(item, index) in state.categoryList"
      :key="index"
      v-model="item.selectedCidPath"
      @change="changeCategory(item.selectedCidPath, item.list, item.level)"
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