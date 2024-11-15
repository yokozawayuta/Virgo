<template>
  <p class="condition" v-for="(item, index) in categoryList" :key="index">
    <span class="condition-title">{{ categoryNameList[index] }}</span>
    <el-select
      v-model="item.cidPath"
      @change="changeCategory(item.cidPath, item.list, item.level)"
      style="font-weight: 500"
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
import { reactive, toRefs, watch } from 'vue'

import { cloneDeep } from 'lodash'

import { getShopCrossCategory } from '@/api/dashboard.js'
import { $t } from '@/boot/i18n'
import { close, open } from '@/util/loading'
export default {
  props: [
    'cidPath',
    'platform_shop_codes',
    'dateStart',
    'dateEnd',
    'market',
    'date_range'
  ],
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
    watch(
      // 改变日期
      () => prop.date_range,
      (newVal, oldVal) => {
        init()
      },
      {
        deep: true
      }
    )
    watch(
      // 改变市场
      () => prop.market,
      (newVal, oldval) => {
        init(true)
      },
      {
        deep: true
      }
    )
    async function init(flag) {
      // flag 判断是否重置类目 重置flag 为true
      let cidPath = ''
      if (flag) {
        cidPath = ''
      } else {
        cidPath = cloneDeep(prop.cidPath)
      }
      state.categoryList = []
      if (prop.platform_shop_codes.length === 0) {
        // 未选择店铺 直接返回条件搜索不到
        const obj = {
          cidPath: '',
          list: [],
          level: 1
        }
        obj.list.push({
          cid_path: '',
          cid_path_title: $t('$dashboard_grow_title17')
        })
        obj.cidPath = obj.list[0].cid_path
        state.categoryList.push(obj)
        emit('callback', '')
      } else {
        // 开始调用接口
        open({ noMark: true })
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
        if (state.lastData.has_auth * 1 < 1) {
          close()
          if (params.cid_path === '') {
            const obj = {
              cidPath: '',
              list: [],
              level: 1
            }
            obj.list.push({
              cid_path: '',
              cid_path_title: $t('$dashboard_shopCategory_16')
            })
            obj.cidPath = obj.list[0].cid_path
            state.categoryList.push(obj)
            emit('callback', '')
            return
          } else {
            init(true)
            return
          }
        }
        if (
          !state.lastData?.cid_paths ||
          (!cidPath && state.lastData.list.length === 0)
        ) {
          // 传入的cid_path 没有权限，或者与店铺不相关了 或者初始化时接口返回类目为空
          const obj = {
            cidPath: '',
            list: [],
            level: 1
          }
          obj.list.push({
            cid_path: '',
            cid_path_title: $t('$dashboard_grow_title17 ')
          })
          obj.cidPath = obj.list[0].cid_path
          state.categoryList.push(obj)
          close()
          emit('callback', '')
          return
        }
        // 能返回cid_paths 表示传入的cid_path 与 shops 没问题 cid_paths指传入的cid_path的父类目以及本身
        const obj = {
          cidPath: '',
          list: [],
          level: state.lastData?.cid_paths?.length
        }
        if (cidPath === '') {
          // 初始化类目 且接口返回类目不为空 默认选择一级类目的第一个，并主动获取该类目的子类目
          obj.list = cloneDeep(state.lastData.list)
          obj.cidPath = obj.list[0].cid_path
          state.categoryList.push(obj)
          changeCategory(obj.list[0].cid_path, obj.list, 1) // 获取默认类目的子类目
        } else {
          // 不是初始化 有默认选择的类目
          // 储蓄该类目子类目

          const params = {
            market: prop.market,
            platform_shop_codes: prop.platform_shop_codes,
            date_start: prop.dateStart,
            date_end: prop.dateEnd,
            cid_path: ''
          }

          if (state.lastData.cid_paths.length < 6) {
            // 则之前取得是第五级或者五级以上的类目 则主动保存  主要是为了省一次接口调用
            state.lastData.cid_paths.pop() // 删除最后一个
          } else {
            state.lastData.cid_paths = state.lastData.cid_paths.slice(0, 5)
          }
          // 父类不可能存在取空
          for (let i = 0; i < state.lastData.cid_paths.length; i++) {
            params.cid_path = state.lastData.cid_paths[i]
            const data = await getData(params)
            if (data.has_auth * 1 < 1) {
              close()
              init(true)
              return
            }
            const obj = {
              cidPath:
                i === state.lastData.cid_paths.length - 1
                  ? cidPath
                  : state.lastData.cid_paths[i + 1],
              list: [],
              level: i + 1
            }
            obj.list = data.list
            if (obj.level > 1) {
              obj.list.unshift({
                cid_path: '',
                cid_path_title: 'ALL'
              })
            }
            state.categoryList.push(obj)
          }
          if (state.categoryList.length < 5) {
            if (state.lastData.list?.length > 0) {
              obj.list = cloneDeep(state.lastData.list)
              obj.list.unshift({
                cid_path: '',
                cid_path_title: 'All'
              })
              obj.cidPath = ''
            } else {
              obj.list.unshift({
                cid_path: '',
                cid_path_title: $t('$dashboard_grow_title17 ')
              })
            }
            state.categoryList.push(obj)
          }
        }
        close()
      }
    }
    function getData(params) {
      return getShopCrossCategory(params)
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
        .catch(() => {
          close()
        })
    }
    async function changeCategory(cidPath, list, level) {
      open({ noMark: true })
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
                cid_path_title: $t('$dashboard_grow_title17 ')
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
    return {
      ...toRefs(state),
      changeCategory,
      init
    }
  }
}
</script>
