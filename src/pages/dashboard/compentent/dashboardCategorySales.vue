<template>
  <p class="condition" v-for="(item, index) in categoryList" :key="index">
    <span class="condition-title">{{ categoryNameList[index] }}</span>
    <el-select
      v-model="item.cidPath"
      @change="changeCategoey(item.cidPath, item.list, item.level)"
    >
      <el-option
        v-for="items in item.list"
        :key="items.cid_path"
        :label="items.cid_path_title"
        :value="items.cid_path"
      ></el-option>
    </el-select>
  </p>
</template>
<script>
import { computed, reactive, toRefs, watch } from 'vue'

import { cloneDeep } from 'lodash'

import { getShopScaleSales } from 'src/api/shop/shop.js'
import { $t } from 'src/boot/i18n'
import { close, open } from 'src/util/loading'
export default {
  props: ['cidPath', 'platform_shop_codes', 'dateStart', 'dateEnd', 'market'],
  setup(prop, { emit }) {
    const state = reactive({
      categoryList: [],
      categoryNameList: [
        $t('$shop_detail_48'),
        $t('$shop_detail_49'),
        $t('$shop_detail_50'),
        $t('$shop_detail_51'),
        $t('$shop_detail_52')
      ]
    })
    const condition = computed(() => {
      return {
        dateStart: prop.dateStart,
        dateEnd: prop.dateEnd,
        market: prop.market
      }
    })
    watch(
      () => condition,
      (newVal, oldval) => {
        state.categoryList = []
        init(true)
      },
      {
        deep: true
      }
    )
    async function init(flag) {
      let cidPath = ''
      if (flag) {
        cidPath = ''
      } else {
        cidPath = cloneDeep(prop.cidPath)
      }
      open('.main')
      state.categoryList = []
      if (prop.platform_shop_codes.length === 0) {
        const obj = {
          cidPath: '',
          list: [],
          level: 1
        }
        obj.list.push({
          cid_path: '',
          cid_path_title: '条件に一致するカテゴリがありません。'
        })
        obj.cidPath = obj.list[0].cid_path
        state.categoryList.push(obj)
      } else {
        state.categoryList = []
        const params = {
          market: prop.market,
          platform_shop_codes: prop.platform_shop_codes,
          date_start: prop.dateStart,
          date_end: prop.dateEnd,
          cid_path: ''
        }
        params.cid_path = cidPath
        state.lastData = await getData(params)
        if (!state.lastData?.cid_paths) {
          const obj = {
            cidPath: '',
            list: [],
            level: 1
          }
          obj.list.push({
            cid_path: '',
            cid_path_title: '条件に一致するカテゴリがありません。'
          })
          obj.cidPath = obj.list[0].cid_path
          state.categoryList.push(obj)
          close()
          return
        }
        const obj = {
          cidPath: '',
          list: [],
          level: state.lastData?.cid_paths?.length
        }
        if (cidPath === '') {
          if (state.lastData.list.length > 0) {
            obj.list = cloneDeep(state.lastData.list)
            obj.cidPath = obj.list[0].cid_path
            state.categoryList.push(obj)
            changeCategoey(obj.list[0].cid_path, obj.list, 1)
          } else {
            const obj = {
              cidPath: '',
              list: [],
              level: 1
            }
            obj.list.push({
              cid_path: '',
              cid_path_title: '条件に一致するカテゴリがありません。'
            })
            obj.cidPath = obj.list[0].cid_path
            state.categoryList.push(obj)
          }
        } else {
          const params = {
            market: prop.market,
            platform_shop_codes: prop.platform_shop_codes,
            date_start: prop.dateStart,
            date_end: prop.dateEnd,
            cid_path: ''
          }
          for (let i = 0; i < state.lastData.cid_paths.length; i++) {
            params.cid_path = state.lastData.cid_paths[i]
            const data = await getData(params)
            if (data.list?.length > 0) {
              const obj = {
                cidPath:
                  i === state.lastData.cid_paths.length - 1
                    ? ''
                    : state.lastData.cid_paths[i + 1],
                list: [],
                level: i + 1
              }
              obj.list = data.list
              if (obj.level > 1) {
                obj.list.unshift({
                  cid_path: '',
                  cid_path_title: 'all'
                })
              }
              state.categoryList.push(obj)
            } else {
              if (state.categoryList.length < 5) {
                const obj = {
                  cidPath: '',
                  list: [],
                  level: i + 1
                }
                obj.list.unshift({
                  cid_path: '',
                  cid_path_title: '条件に一致するカテゴリがありません。'
                })
                state.categoryList.push(obj)
              }
            }
          }
        }
      }
      close()
    }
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
            res.data.data.list = formatter(res.data.data.list)
            return res.data.data
          } else {
            return []
          }
        })
        .catch(() => {
          close()
        })
    }
    async function changeCategoey(cidPath, list, level) {
      open('.main')
      let cid = ''
      state.categoryList?.splice(level, state.categoryList.length)
      if (state.categoryList?.length === 5) {
        // 超出五层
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
        // 是父级节点
        if (cidPath !== '') {
          const obj = {
            cidPath: '',
            list: [],
            level: level + 1
          }
          const params = {
            market: prop.market,
            platform_shop_codes: prop.platform_shop_codes,
            date_start: prop.dateStart,
            date_end: prop.dateEnd,
            cid_path: ''
          }
          params.cid_path = cidPath
          state.lastData = await getData(params)
          obj.list = cloneDeep(state.lastData.list)
          if (obj.list.length > 0) {
            obj.list.unshift({ cid_path: '', cid_path_title: 'All' })
          } else {
            obj.list.unshift({
              cid_path: '',
              cid_path_title: '条件に一致するカテゴリがありません。'
            })
          }
          state.categoryList.push(obj)
        }
      } else {
        // 叶子节点
        if (cidPath !== '') {
          const obj = {
            cidPath: '',
            list: [
              {
                cid_path: '',
                cid_path_title: '条件に一致するカテゴリがありません。'
              }
            ],
            level: level + 1
          }
          state.categoryList.push(obj)
        }
      }
      if (cidPath === '' && state.categoryList.length > 1) {
        cidPath = state.categoryList[state.categoryList.length - 2].cidPath
      }
      close()
      emit('callback', cidPath, true)
    }
    function formatter(arr) {
      const list = []
      arr.forEach((item) => {
        if (item.sales.length === prop.platform_shop_codes.length) {
          let flag = true
          item.sales.forEach((items) => {
            if (items.sales * 1 < 1) {
              flag = false
            }
          })
          if (flag) {
            list.push(item)
          }
        }
      })
      return list
    }
    return {
      ...toRefs(state),
      changeCategoey,
      init
    }
  }
}
</script>
