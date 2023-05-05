<template>
  <div>
    <el-select v-for="(item, index) in categoryList" :key="index" v-model="item.cidPath" @change="changeCategoey(item.cidPath, item.list, item.level)">
      <el-option v-for="items in item.list" :key="items.cid_path" :label="items.title" :value="items.cid_path" ></el-option>
    </el-select>
  </div>
</template>
<script>
import { getChildrenList } from 'src/api/genre.js'
import { reactive, toRefs } from 'vue'
import { useRouter } from 'vue-router'
import { cloneDeep } from 'lodash'
export default {
  name: 'CategoryCascade',
  props: ['cidPath', 'type'],
  setup(prop, { emit }) {
    const route = useRouter()
    const state = reactive({
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      categoryList: []
    })
    console.log(prop.cidPath, 466)
    const arr = prop.cidPath?.length > 0 ? cloneDeep(prop.cidPath).split('@') : []
    async function init() {
      if (prop.cidPath === '') { // 取一级类目
        const obj = {
          cidPath: '',
          list: [],
          level: 1
        }
        const params = {
          product_type: prop.type,
          cid_path: '',
          market: state.market
        }
        obj.list = await getData(params)
        obj.list.unshift({ cid_path: '', title: 'All' })
        state.categoryList.push(obj)
        console.log(state.categoryList)
      } else {
        state.categoryList = []
        arr.forEach(async (item, index) => {
          if (item !== '') {
            const obj = {
              cidPath: item + '@',
              list: [],
              level: index + 1
            }
            const params = {
              product_type: prop.type,
              cid_path: obj.cidPath,
              market: state.market
            }
            obj.list = await getData(params)
            obj.list.unshift({ cid_path: '', title: 'All' })
            state.categoryList.push(obj)
          }
        })
      }
    }
    init()
    function getData(cid) {
      const params = {
        product_type: prop.type,
        cid_path: cid,
        market: state.market
      }
      return getChildrenList(params).then(res => {
        if (res.data.code === 20000) {
          return res.data.data.children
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
      if (isParent) {
        if (cidPath !== '') {
          const obj = {
            cidPath: '',
            list: [],
            level: level + 1
          }
          const params = {
            product_type: prop.type,
            cid_path: '',
            market: state.market
          }
          obj.list = await getData(params)
          obj.list.unshift({ cid_path: '', title: 'All' })
          state.categoryList.push(obj)
        }
      }
      emit('callback', cidPath)
    }
    return {
      ...toRefs(state),
      changeCategoey
    }
  }
}
</script>
