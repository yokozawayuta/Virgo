<template>
  <div class="breadCrumb">
    <template v-for="(item, index) in breadCrumb" :key="index">
      <span class="split" v-if="index !== 0">></span>
      <span>{{ item }}</span>
    </template>
  </div>
  <div class="b-flex">
    <div
      :class="[tab === 'maker' ? 'stat-tab-active' : '', 'stat-tab']"
      @click="switchTab('maker')"
    >
      <font-awesome-icon :icon="['fas', 'industry']" class="b-mr-5" />
      {{ $t('$makerGrowthLoss') }}
    </div>
    <div
      :class="[tab === 'shop' ? 'stat-tab-active' : '', 'stat-tab']"
      @click="switchTab('shop')"
      v-if="shopAnalysisVisible"
    >
      <font-awesome-icon :icon="['fas', 'shop']" class="b-mr-5" />
      {{ $t('$shopGrowthLoss') }}
    </div>
  </div>

  <div class="tab-contents" v-loading2="loading">
    <Condition
      @search="handleSearch"
      ref="conditionRef"
      :tab="tab"
      @clearResult="clearResult"
      @updateCategoryTitles="updateCategoryTitles"
      @updateLabel="updateLabel"
    ></Condition>
    <Result
      :categoryColumns="categoryColumns"
      :result="result"
      :market="condition?.market"
      @search="handleSearchNext"
      @download="handleDownload"
      @jump="handleJump"
      @chartSearch="handleChartSearchNext"
      :tab="tab"
    ></Result>
  </div>

  <!-- PDFエクスポートボタン -->
  <div class="pdf-export-container">
    <PdfExportButton
      target-selector=".tab-contents"
      :filename="`${
        (condition?.market || 'rakuten').charAt(0).toUpperCase() +
        (condition?.market || 'rakuten').slice(1)
      }_成長分析_成長分析_${new Date()
        .toISOString()
        .split('T')[0]
        .replace(/-/g, '')}`"
      :include-csv="true"
    />
  </div>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  computed,
  nextTick,
  watch,
  onMounted
} from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'

import { ElMessage } from 'element-plus'

import Condition from './Condition'
import Result from './Result'

import { CODE } from '@/api/code.js'
import { getData, MAKERGROWTH_URL } from '@/api/makerGrowth.js'
import { $t } from '@/boot/i18n.js'
import PdfExportButton from '@/components/PdfExportButton.vue'
import router from '@/router/index.js'
import store from '@/store/index.js'
import { NDownLoad } from '@/util/download'

export default defineComponent({
  name: 'Index',
  components: {
    Condition,
    Result,
    PdfExportButton
  },
  props: {},
  setup(props, { emit }) {
    const route = useRouter()
    const state = reactive({
      breadCrumb: [],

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
      tab: route.currentRoute.value.name === 'shopGrowth' ? 'shop' : 'maker',
      categoryTitles: '',
      label: ''
    })

    const updateCategoryTitles = (value) => {
      state.categoryTitles = value
    }

    function reGenMarketValue(params) {
      if (params.market === 'amazon' && params.amazontree === 1) {
        params.market = 'amazontree'
      }
      delete params.amazontree
      return params
    }

    function initBreadCrumb() {
      state.breadCrumb = [
        'Rakuten',
        $t('$growthAnalysis'),
        $t('$makerGrowthLoss')
      ]
    }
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

      getData(reGenMarketValue(condition))
        .then((res) => {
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
        })
        .finally(() => {
          state.loading = false
        })
    }

    async function handleSearchNext(cids) {
      state.loading = true
      Object.assign(state.conditionRef.condition, state.snapShot.condition)
      Object.assign(state.conditionRef.options, state.snapShot.options)
      Object.assign(
        state.conditionRef.categoryRef.state,
        state.snapShot.categoryState
      )
      let i = 1
      if (state.condition.cid_path === all0()) {
        i = 0
      }

      await state.conditionRef.categoryRef.handleClickByCid(cids[i])
      state.conditionRef.beforeDateRef.validate()
      state.conditionRef.afterDateRef.validate()
      nextTick(() => {
        state.conditionRef.emitSearch()
      })
    }

    function all0() {
      const map = {
        rakuten: '1#0@',
        yahoo: '2#0@',
        amazon: state.snapShot.condition.amazontree ? '3#0@' : 0
      }
      return map[
        state.condition.market === 'amazontree'
          ? 'amazon'
          : state.condition.market
      ]
    }
    async function handleChartSearchNext(cids) {
      state.loading = true
      Object.assign(state.conditionRef.condition, state.snapShot.condition)
      Object.assign(state.conditionRef.options, state.snapShot.options)
      Object.assign(
        state.conditionRef.categoryRef.state,
        state.snapShot.categoryState
      )
      let i = 1

      if (state.condition.cid_path === all0()) {
        i = 0
      }

      for (i; i < cids.length; i++) {
        await state.conditionRef.categoryRef.handleClickByCid(cids[i])
      }
      state.conditionRef.beforeDateRef.validate()
      state.conditionRef.afterDateRef.validate()
      nextTick(() => {
        state.conditionRef.emitSearch()
      })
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
      state.breadCrumb.push(
        condition.market.replace(/^\S/, (s) => s.toUpperCase())
      )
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

    const updateLabel = (value) => {
      state.label = value
    }

    /**
     * ファイル名を生成する関数
     * state.categoryTitles のサンプル: "家電&カメラ>カメラ>デジタルカメラ"
     * @returns {string} 安全なファイル名
     */
    // const getFileName = () => {
    //   try {
    //     // メーカー・ショップ
    //     const label = state.label ? `${String(state.label)}_` : ''
    //     // ジャンル
    //     const category = state.categoryTitles ? `${String(state.categoryTitles)}_` : ''
    //     const safeCategory = category.replace(/>/g, '-')
    //     // 日付
    //     const now = new Date()
    //     if (isNaN(now.getTime())) { throw new Error("Invalid Date detected") }
    //     const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
    //     // 結合
    //     let fileName = `${label}${safeCategory}${date}`
    //     // OSが利用できない記号を省く
    //     fileName = validateFileName(fileName)
    //     // ファイル名が長すぎる場合の制限（255文字以内）
    //     if (fileName.length > 255) {
    //       fileName = fileName.substring(0, 255)
    //     }
    //     return fileName
    //   } catch (error) {
    //     console.error("getFileName() Error:", error)
    //     return ''
    //   }
    // }

    function handleDownload(type) {
      const params = { ...state.condition, dl_type: type }
      NDownLoad(reGenMarketValue(params), MAKERGROWTH_URL.GETDATA, type) // getFilename()は一旦削除
    }

    function getCalculation(market) {
      if (market === 'amazontree') {
        market = 'amazon'
      }
      return store.state.example.calculation[market]
    }

    function handleJump(type, cid) {
      let typeMap = {
        price: 7,
        hotJan: 3,
        hotShop: 4
      }
      if (state.condition.market === 'amazon') {
        typeMap = {
          price: 7,
          hotJan: 3,
          hotShop: 5
        }

        const calMap = {
          v1: 'origin',
          v2: 'formal',
          v3: 'beta',
          v4: 'V4'
        }
        let query = `AttributeForm[cid]=${cid}&AttributeForm[startMonth]=${state.condition.after_start_month}&AttributeForm[endMonth]=${state.condition.after_end_month}&type=${typeMap[type]}`

        query += '&amazontree=0'
        query =
          query +
          '&AttributeForm[amazonCalculation]=' +
          calMap[getCalculation('amazon')]

        window.open(
          `${process.env.BASEURL}/statPro/attribute/amazonindex?${query}`
        )
      } else {
        const params = {
          cid_path: cid,
          date_start: state.condition.after_start_month,
          date_end: state.condition.after_end_month,
          type: typeMap[type],
          calculation: getCalculation(state.condition.market),
          reset: 1,
          Cpage:
            state.condition.market === 'amazontree'
              ? 'amazon'
              : state.condition.market,
          amazontree: state.condition.market === 'amazontree' ? 1 : 0
        }

        if (params.Cpage === 'rakuten' || params.Cpage === 'yahoo') {
          delete params.amazontree
        }
        const routeData = router.resolve({
          query: { ...params },
          name: 'ent'
        })
        window.open(routeData.href, '_blank')
      }
    }

    function switchTab(newTab) {
      if (newTab === 'maker') {
        router.push({ name: 'makerGrowth' })
      }
      if (newTab === 'shop') {
        router.push({ name: 'shopGrowth' })
      }
    }

    function getAllAuth(auth) {
      return store.getters['example/getAllAuth'](auth)
    }
    const shopAnalysisVisible = computed(
      () =>
        getAllAuth('RakutenStatEntController') ||
        getAllAuth('YahooStatEntController') ||
        getAllAuth('AmazonCalculationV3') ||
        getAllAuth('AmazonCalculationV4') ||
        getAllAuth('AmazonCalculationV5')
    )

    function clearResult() {
      state.result = {
        chartData: [],
        tableData: [],
        auth: {}
      }
    }

    const langStore = useStore()
    watch(
      () => langStore.state.lang.language,
      () => {
        if (state.snapShot) {
          geneCategoryColumns()
          // todo
          geneBreadCrumb()
        } else {
          initBreadCrumb()
        }
      }
    )

    onMounted(() => {
      initBreadCrumb()
    })

    return {
      ...toRefs(state),
      handleSearch,
      handleSearchNext,
      handleDownload,
      handleJump,
      handleChartSearchNext,
      switchTab,
      shopAnalysisVisible,
      clearResult,
      updateCategoryTitles,
      updateLabel
    }
  }
})
</script>
<style lang="scss" scoped>
.mainBox {
  background: white;
  border: 1px solid #ccc;
  padding: 0 20px 20px;
}

.tab {
  align-items: center;
  background: white;
  border: 1px solid #ccc;
  bottom: -1px;
  color: #777;
  cursor: pointer;
  display: flex;
  font-weight: 700;
  padding: 10px;
  position: relative;

  i {
    font-size: 16px;
  }
}

.active {
  border-bottom: 0;
  border-top: 2px solid #0f55ad;
  color: #0f55ad;

  i {
    color: #0f55ad;
  }
}

.pdf-export-container {
  position: fixed;
  top: 110px;
  right: 20px;
  z-index: 1000;
}
</style>
