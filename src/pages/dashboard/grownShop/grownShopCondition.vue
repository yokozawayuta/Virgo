<template>
  <div class="report-condition">
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_type') }}</span>
      <span class="condition-title">{{ $t('$dashboard_report_2') }}</span>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_report_title') }}</span>
      <el-input
        v-model="report_title"
        @input="formatter(e)"
        class="condition-input"
        maxlength="50"
      ></el-input>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$market') }}</span>
      <el-select
        v-model="market"
        class="condition-select"
        @change="getDateRange"
      >
        <el-option label="Rakuten" value="rakuten"></el-option>
        <el-option label="Yahoo" value="yahoo"></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_month') }}</span>
      <el-select v-model="date">
        <el-option
          v-for="item in monthOption"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_month_compure') }}</span>
      <el-radio-group v-model="compare_type" class="ml-4">
        <el-radio label="yoy" size="large" class="condition-title">
          {{ $t('$dashboard_yoy') }}
        </el-radio>
        <el-radio label="mom" size="large" class="condition-title">
          {{ $t('$dashboard_mom') }}
        </el-radio>
      </el-radio-group>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$category') }}</span>
    </p>
    <p class="condition" v-for="(item, index) in categoryList" :key="index">
      <span class="condition-title">{{ categoryNameList[index] }}</span>
      <el-select
        v-model="item.cidPath"
        @change="changeCategoey(item.cidPath, item.list, item.level)"
      >
        <el-option
          v-for="items in item.list"
          :key="items.cid_path"
          :label="items.title"
          :value="items.cid_path"
        ></el-option>
      </el-select>
    </p>
    <p class="condition">
      <span class="condition-title">{{ $t('$dashboard_last_sales') }}</span>
      <el-input
        v-model="sales_rise_start"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
      ></el-input>
      <span class="b-m-30">~</span>
      <el-input
        v-model="sales_rise_end"
        onkeyup="value=value.match(/^-?[0-9]\d*$/)||value.match(/-?/)"
        class="condition-input condition-input1"
        maxlength="50"
      ></el-input>
    </p>
  </div>
</template>
<script>
import { reactive, toRefs, toRaw } from 'vue'

import { getChildrenList, getAllList } from 'src/api/genre.js'
import { getDateRange as getDateRangeApi } from 'src/api/stat.js'
import { $t } from 'src/boot/i18n'
import { getMonthsInRange } from 'src/util/date.js'
export default {
  props: ['defaultCondition'],
  setup(prop, { emit }) {
    const condition = reactive({
      market: 'rakuten',
      date: '',
      cid_path: '',
      sales_rise_start: '',
      sales_rise_end: '',
      compare_type: 'yoy',
      report_title: $t('$report_title2'),
      ...prop.defaultCondition
    })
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
    function formatter() {
      condition.report_title = condition.report_title.replace(/^\s*|\s*$/g, '')
    }
    function getDateRange() {
      getDateRangeApi({ market: condition.market || 'rakuten' }).then((res) => {
        if (res.data.code === 20000) {
          const startMonth = new Date(res.data.data.startMonth)
          const endMonth = new Date(res.data.data.endMonth)
          state.monthOption = [
            { label: $t('$dashboard_pre_month'), value: '0000-00' }
          ]
          const arr = getMonthsInRange(startMonth, endMonth)
          arr.forEach((item) => {
            state.monthOption.push({ label: item, value: item })
          })
          condition.date = $t('$dashboard_pre_month')
        }
      })
    }
    getDateRange()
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
    async function init() {
      if (condition.cid_path === '') {
        // 取一级类目
        const obj = {
          cidPath: '',
          list: [],
          level: 1
        }
        const params = {
          product_type: 'pro',
          cid_path: '',
          market: condition.market
        }
        obj.list = await getData(params)
        obj.list.unshift({ cid_path: '', title: 'All' })
        obj.cidPath = obj.list[1].cid_path
        state.categoryList.push(obj)
        changeCategoey(obj.cidPath, obj.list, 2)
      } else {
        state.categoryList = []
        const params = {
          product_type: 'pro',
          cid_path: condition.cid_path,
          market: condition.market,
          is_buy: 0
        }
        const list = await getAllData(params)
        getAllChildren(list, 1)
      }
    }
    init()
    async function changeCategoey(cidPath, list, level) {
      if (state.categoryList.length === 5) {
        condition.cid_path = cidPath
        return
      }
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
            product_type: 'pro',
            cid_path: cidPath,
            market: condition.market
          }
          obj.list = await getData(params)
          obj.list.unshift({ cid_path: '', title: 'All' })
          state.categoryList.push(obj)
        }
      }
      if (cidPath === '') {
        if (level > 1) {
          condition.cid_path = state.categoryList[level - 2].cidPath
        } else {
          condition.cid_path = ''
        }
      } else {
        condition.cid_path = cidPath
      }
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
    function getAllData(params) {
      return getAllList(params).then((res) => {
        if (res.data.code === 20000) {
          return res.data.data.list
        } else {
          return []
        }
      })
    }
    return {
      condition: toRaw(condition),
      ...toRefs(condition),
      ...toRefs(state),
      formatter,
      getDateRange,
      getData,
      changeCategoey
    }
  }
}
</script>
