<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0"> > </span>
      <span>{{ item }}</span>
    </template>
  </div>
  <div class="b-flex">
    <div :class="[tab === 'maker' ? 'active' : '', 'tab']" @click="switchTab('maker')">
      <q-icon name="factory"></q-icon>
      {{ $t('$makerGrowthLoss') }}
    </div>
    <div
      :class="[tab === 'shop' ? 'active' : '', 'tab']"
      @click="switchTab('shop')"
      v-if="shopAnalysisVisiable"
    >
      <q-icon name="store"></q-icon>
      {{ $t('$shopGrowthLoss') }}
    </div>
  </div>

  <div class="mainBox" v-loading="loading">
    <Condition @search="handleSearch" ref="conditionRef" :tab="tab"></Condition>
    <Result
      :categoryColumns="categoryColumns"
      :result="result"
      :market="condition?.market"
      :calculation="condition?.calculation"
      @search="handleSearchNext"
      @download="handleDownload"
      @jump="handleJump"
      @chartSearch="handleChartSearchNext"
      :tab="tab"
    ></Result>
  </div>
</template>

<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'
import Condition from './Condition'
import Result from './Result'
import { getData, dlData, isSupported, dlDataByHref } from 'src/api/makerGrowth.js'
import { $t } from 'boot/i18n.js'
import store from 'src/store/index.js'
import { CODE } from 'src/api/code.js'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import router from 'src/router/index.js'
const download = require('downloadjs')
export default defineComponent({
  name: 'Index',
  components: {
    Condition,
    Result
  },
  props: {},
  setup(props, { emit }) {
    const route = useRouter()
    const state = reactive({
      breadCrumb: ['Rakuten', $t('$growthAnalysis'), $t('$makerGrowthLoss')],

      condition: null,
      result: {
        chartData: [],
        tableData: [],
        auth: {}
      },
      level: null,
      snapShot: null,
      conditionRef: null,
      categoryColumns: [],
      loading: false,
      tab: route.currentRoute.value.name === 'shopGrowth' ? 'shop' : 'maker'
    })

    function handleSearch(condition, level, snapShot) {
      state.loading = true
      state.condition = condition
      if (level) {
        state.level = level
      }
      if (snapShot) {
        state.snapShot = snapShot
      }
      geneBreadCrumb()
      geneCategoryColumns()
      getData(condition).then((res) => {
        if (res.data.code === 20000) {
          state.result = res.data.data
        } else if (
          res.data.data === CODE.DATE_NO_AUTH ||
          res.data.data === CODE.CID_NO_AUTH
        ) {
          ElMessage({
            message: res.data.message,
            type: 'error'
          })
        }
        state.loading = false
      })
    }

    async function handleSearchNext(cids) {
      Object.assign(state.conditionRef.condition, state.snapShot.condition)
      Object.assign(state.conditionRef.options, state.snapShot.options)
      Object.assign(state.conditionRef.categoryRef.state, state.snapShot.categoryState)
      let i = 1
      if (state.condition.cid * 1 === 0) {
        i = 0
      }

      await state.conditionRef.categoryRef.handleClickByCid(cids[i])

      state.conditionRef.emitSearch()
    }

    async function handleChartSearchNext(cids) {
      Object.assign(state.conditionRef.condition, state.snapShot.condition)
      Object.assign(state.conditionRef.options, state.snapShot.options)
      Object.assign(state.conditionRef.categoryRef.state, state.snapShot.categoryState)
      let i = 1
      if (state.condition.cid * 1 === 0) {
        i = 0
      }

      for (i; i < cids.length; i++) {
        await state.conditionRef.categoryRef.handleClickByCid(cids[i])
      }

      state.conditionRef.emitSearch()
    }

    function geneCategoryColumns() {
      let result = []
      if (!state.condition?.show_level) {
        result = [
          {
            label: $t('$notSet'),
            key: 'null',
            level: -1
          },
          {
            label: $t('$notSet'),
            key: 'null',
            level: -1
          }
        ]
      } else if (state.condition.show_level === 1) {
        result = [
          {
            label: $t('$clevel', { num: 1 }),
            key: 'lv1name',
            level: 1
          },
          {
            label: $t('$notSet'),
            key: 'null',
            level: -1
          }
        ]
      } else if (state.condition.show_level === 2) {
        result = [
          {
            label: $t('$clevel', { num: state.level }),
            key: `lv${state.level}name`,
            level: state.level
          },
          {
            label: $t('$clevel', { num: state.level + 1 }),
            key: `lv${state.level + 1}name`,
            level: state.level + 1
          }
        ]
      } else {
        result = [
          {
            label: $t('$clevel', { num: state.level }),
            key: `lv${state.level}name`,
            level: state.level
          },
          {
            label: $t('$clevel', { num: state.level + 1 }),
            key: `lv${state.level + 1}name`,
            level: state.level + 1
          },
          {
            label: $t('$clevel', { num: state.level + 2 }),
            key: `lv${state.level + 2}name`,
            level: state.level + 2
          }
        ]
      }
      state.categoryColumns = result
    }

    function geneBreadCrumb() {
      const condition = state.snapShot.condition
      const category = state.snapShot.categoryState.category
      state.breadCrumb = []
      state.breadCrumb.push(condition.market.replace(/^\S/, (s) => s.toUpperCase()))
      state.breadCrumb.push($t('$growthAnalysis'))

      if (state.tab === 'maker') {
        state.breadCrumb.push($t('$makerGrowthLoss'))
      } else {
        state.breadCrumb.push($t('$shopGrowthLoss'))
      }

      let lastCid = ''
      category.forEach((item) => {
        if (item.value !== lastCid) {
          lastCid = item.value
          state.breadCrumb.push(item.label)
        }
      })
    }

    function handleDownload(type) {
      const params = { ...state.condition, is_xls: type === 'xls' ? 1 : 0 }

      if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
        dlDataByHref(params)
      } else {
        dlData(params).then((resp) => {
          try {
            let data = {}
            const res = resp.data
            const enc = new TextDecoder('utf-8')
            data = JSON.parse(enc.decode(new Uint8Array(res))) || {}
            if (data?.code) {
              if (
                data.code === CODE.DATE_NO_AUTH ||
                data.code === CODE.CID_NO_AUTH ||
                data.code === CODE.PARAMSERROR
              ) {
                store.commit('example/setError', $t('$paramsInValid'))
              } else if (data.code === CODE.DL_NO_AUTH) {
                store.commit('example/setError', data.message)
              }
              return
            }
          } catch {
            const arrayBufferView = new Uint8Array(resp.data)
            if (type === 'csv') {
              download(
                new Blob([resp.data], { type: 'text/csv;charset=utf-8' }),
                new Date().getTime() + '.csv'
              )
            } else if (type === 'xls') {
              const result = new Blob([arrayBufferView], {
                type: 'application/vnd.ms-excel;charset=utf-8'
              })
              download(result, new Date().getTime() + '.xlsx')
            }
          }
        })
      }
    }

    function handleJump(type, cid) {
      const typeMap = {
        price: 7,
        hotJan: 3,
        hotShop: 5
      }
      const action = {
        rakuten: 'index',
        yahoo: 'yahooindex',
        amazon: 'amazonindex',
        amazontree: 'amazonindex'
      }

      let query = `AttributeForm[cid]=${cid}&AttributeForm[startMonth]=${state.condition.after_start_month}&AttributeForm[endMonth]=${state.condition.after_end_month}&type=${typeMap[type]}`
      if (state.condition.market === 'amazon') {
        query += '&amazontree=0'
        query = query + '&AttributeForm[calculation]=' + state.condition.calculation
      }
      if (state.condition.market === 'amazontree') {
        query += '&amazontree=1'
        query = query + '&AttributeForm[calculation]=' + state.condition.calculation
      }
      window.open(
        `${process.env.BASEURL}/statPro/attribute/${
          action[state.condition.market]
        }?${query}`
      )
    }

    function switchTab(newTab) {
      if (newTab === 'maker') {
        router.push({ name: 'makerGrowth' })
      }
      if (newTab === 'shop') {
        router.push({ name: 'shopGrowth' })
      }
    }

    const shopAnalysisVisiable = computed(() =>
      store.getters['example/getAuth']('shopAnalysisVisiable')
    )

    return {
      ...toRefs(state),
      handleSearch,
      handleSearchNext,
      handleDownload,
      handleJump,
      handleChartSearchNext,
      switchTab,
      shopAnalysisVisiable
    }
  }
})
</script>
<style lang="scss" scoped>
.mainBox {
  border: 1px solid #cccccc;
  padding: 0 20px 20px 20px;
  background: white;
}
.tab {
  padding: 10px;
  border: 1px solid #cccccc;
  font-weight: 700;
  color: #777777;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  position: relative;
  bottom: -1px;
}

.active {
  border-top: 2px solid #0f55ad;
  color: #0f55ad;
  border-bottom: 0;
}
.breadCrumb {
  padding-top: 20px;
  padding-bottom: 20px;
}
</style>
