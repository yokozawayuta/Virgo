<template>
  <p
    class="condition"
    v-for="(item, index) in categoryList"
    :key="index"
    :ref="'ref' + index"
    style="display: block"
  >
    <template v-if="showLastLevel || index !== categoryList.length - 1">
      <span class="condition-title b-paddingLeft10">
        {{ categoryNameList[index] }}
      </span>
      <el-select
        v-model="item.cidPath"
        class="condition-select"
        @change="changeCategory(item.cidPath, item.list, item.level)"
      >
        <el-option
          v-for="items in item.list"
          :key="items.cid_path"
          :label="items.title"
          :value="items.cid_path"
        ></el-option>
      </el-select>
    </template>
  </p>
</template>
<script>
import { reactive, toRefs, watch } from 'vue'

import { getChildrenList, getAllList } from 'src/api/genre.js'
import { $t } from 'src/boot/i18n'
import { close, open } from 'src/util/loading'
export default {
  props: {
    cidPath: {},
    market: {},
    showLastLevel: {
      default: true
    }
  },
  setup(prop, { emit }) {
    const state = reactive({
      monthOption: [],
      categoryList: [],
      categoryNameList: [
        $t('$shop_detail_48'),
        $t('$shop_detail_49'),
        $t('$shop_detail_50'),
        $t('$shop_detail_51'),
        $t('$shop_detail_52')
      ]
    })

    watch(
      () => prop.market,
      (newVal, oldval) => {
        init('')
      }
    )
    async function init(cidPath = prop.cidPath) {
      open({ noMark: true })
      state.categoryList = []
      if (cidPath === '') {
        // 取一级类目
        const obj = {
          cidPath: '',
          list: [],
          level: 1
        }
        const params = {
          product_type: 'pro',
          cid_path: '',
          market: prop.market
        }
        obj.list = await getData(params)
        if (obj.list.length === 0) {
          obj.list.push({ cid_path: '', title: '未追加' })
          obj.cidPath = obj.list[0].cid_path
          state.categoryList.push(obj)
          emit('callback', '')
        } else {
          obj.cidPath = obj.list[0].cid_path
          state.categoryList.push(obj)
          changeCategory(obj.cidPath, obj.list, 1)
        }
      } else {
        state.categoryList = []
        const params = {
          product_type: 'pro',
          cid_path: cidPath,
          market: prop.market
        }
        let list
        try {
          list = await getAllData(params)
          getAllChildren(list, 1)

          if (
            state.categoryList.length < 5 &&
            state.categoryList[state.categoryList.length - 1].cidPath !== ''
          ) {
            const obj = {
              cidPath: '',
              list: [],
              level: state.categoryList.length + 1
            }
            obj.list.push({ cid_path: '', title: 'All' })
            state.categoryList.push(obj)
          }
          emit('callback', cidPath)
        } catch {
          init('')
        }
      }
      close()
    }
    init()

    async function changeCategory(cidPath, list, level) {
      open({ noMark: true })
      let cid = ''
      state.categoryList.splice(level, state.categoryList.length)
      if (state.categoryList.length === 5) {
        if (cidPath === '') {
          cid = state.categoryList[level - 2].cidPath
        } else {
          cid = cidPath
        }
        close()
        emit('callback', cid)
        return
      }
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
            product_type: 'pro',
            cid_path: cidPath,
            market: prop.market
          }
          obj.list = await getData(params)
          obj.list.unshift({ cid_path: '', title: 'All' })
          state.categoryList.push(obj)
        }
      } else {
        if (cidPath !== '') {
          const obj = {
            cidPath: '',
            list: [{ cid_path: '', title: 'All' }],
            level: level + 1
          }
          state.categoryList.push(obj)
        }
      }
      if (cidPath === '') {
        if (level > 1) {
          cid = state.categoryList[level - 2].cidPath
        } else {
          cid = ''
        }
      } else {
        cid = cidPath
      }
      close()
      emit('callback', cid)
    }
    function getAllChildren(arr, level) {
      const obj = {
        cidPath: '',
        list: [],
        level
      }
      arr.forEach((item) => {
        item.title = geneTreeLabel(item.title, item.status)
        obj.list.push(item)
      })
      if (obj.level > 1) {
        obj.list.unshift({ cid_path: '', title: 'All' })
      }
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
            item.title = geneTreeLabel(item.title, item.status)
            arr.push(item)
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
    function geneTreeLabel(label, status) {
      if (status.type === 0) {
        return label
      } else if (status.type === 1) {
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition26') + ')'
      } else if (status.type === 2) {
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition27') + ')'
      }
    }

    return {
      ...toRefs(state),
      changeCategory,
      init
    }
  }
}
</script>
