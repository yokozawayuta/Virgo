<script setup>
import { ref, inject, reactive, computed, onMounted, watchEffect, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { debounce } from 'lodash'

import { getChildrenList } from '@/api/genre.js'
import { $t } from '@/boot/i18n.js'
import CategoryCascade from '@/components/CategoryCascade.vue'
import ConditionFrame from '@/components/ConditionFrame'
import NButton from '@/components/NButton'
import NInput from '@/components/NInput'
import NSelect from '@/components/form/NSelect.vue'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'
import { loadSearchItemFromLocalStorage } from '@/util/'

const emit = defineEmits( ['searchAmazon'])

const route = useRoute()
const router = useRouter()

// const state = reactive({
//   showCategory: false,
//   jancode: '',
//   asin: route?.query?.asin || '',
//   brand: '',
//   itemIncludeKeyword: '',
//   itemExcludeKeyword: '',
//   price1: '',
//   price2: '',
//   sale1: '',
//   sale2: '',
//   review1: '',
//   review2: '',
//   reviewRate1: '',
//   reviewRate2: '',
//   shopCount1: '',
//   shopCount2: '',
//   shopFbaCount1: '',
//   shopFbaCount2: '',
//   excludeAmazonRetail: '',
//   excludeAmazonRetailList: [
//     { label: '指定なし', value: '' },
//     { label: '直販のみ', value: 1 },
//     { label: '直販以外', value: 0 }
//   ],
//   ruleForm: {
//     price1: '',
//     price2: '',
//     sale1: '',
//     sale2: '',
//     review1: '',
//     review2: '',
//     reviewRate1: '',
//     reviewRate2: '',
//     shopCount1: '',
//     shopCount2: ''
//   },
//   market: route.query?.Cpage || 'rakuten',
//   injectSearchParams: inject('searchParams'),
//   formSize: inject('formSize'),
//   cidPath: route.query.cid_path
//     ? decodeURIComponent(route.query.cid_path)
//     : '',
//   conditionLoading: false,
//   curPage: 1
// })

const state = reactive({
  jancode: '',
  asin: route?.query?.asin || '',
  brand: '',
  itemIncludeKeyword: '',
  itemExcludeKeyword: '',
  price1: '',
  price2: '',
  sale1: '',
  sale2: '',
  review1: '',
  review2: '',
  reviewRate1: '',
  reviewRate2: '',
  shopCount1: '',
  shopCount2: '',
  shopFbaCount1: '',
  shopFbaCount2: '',
  excludeAmazonRetail: '',
  market: route.query?.Cpage || 'rakuten', // 検索条件の一部
  cidPath: route.query.cid_path ? decodeURIComponent(route.query.cid_path) : '',
  showCategory: false,
  curPage: 1,
  conditionLoading: false,
  categoryTitles: '',
  injectSearchParams: inject('searchParams'),
  formSize: inject('formSize'),
  isSearchItem: route.path.includes('/item/search'),
  saveDatas: [],
  excludeAmazonRetailList: [
    { label: $t('$uiTextNone'), value: '' },
    { label: $t('$onlyAmazonRetail'), value: 1 },
    { label: $t('$notAmazonRetail' ), value: 0 }
  ],
  ruleForm: {
    price1: '',
    price2: '',
    sale1: '',
    sale2: '',
    review1: '',
    review2: '',
    reviewRate1: '',
    reviewRate2: '',
    shopCount1: '',
    shopCount2: ''
  }
})

const formRef = ref(null)
const categoryCascadeRef = ref({})

// const params = computed(() => {
//   return {
//     market: state.market,
//     cid_path: state.cidPath,
//     jan: state.jancode,
//     asin: state.asin,
//     tag_keyword_like: state.brand,
//     item_keyword_like: state.itemIncludeKeyword,
//     item_keyword_cut: state.itemExcludeKeyword,
//     price_start: state.price1,
//     price_end: state.price2,
//     last_30_sales_start: state.sale1 ? state.sale1 * 1000 : '',
//     last_30_sales_end: state.sale2 ? state.sale2 * 1000 : '',
//     review_num_start: state.review1,
//     review_num_end: state.review2,
//     review_rate_start: state.reviewRate1,
//     review_rate_end: state.reviewRate2,
//     shop_count_start: state.shopCount1,
//     shop_count_end: state.shopCount2,
//     shop_fba_count_start: state.shopFbaCount1,
//     shop_fba_count_end: state.shopFbaCount2,
//     curPage: state.curPage,
//     amazon_self: state.excludeAmazonRetail,
//     dl_type: '' // ["xls", "csv"]
//   }
// })

const params = computed(() => ({
  market: state.market,
  cid_path: state.cidPath,
  jan: state.jancode,
  asin: state.asin,
  brand: state.brand,
  item_keyword_like: state.itemIncludeKeyword,
  item_keyword_cut: state.itemExcludeKeyword,
  price_start: state.price1,
  price_end: state.price2,
  last_30_sales_start: state.sale1 ? state.sale1 * 1000 : '',
  last_30_sales_end: state.sale2 ? state.sale2 * 1000 : '',
  review_num_start: state.review1,
  review_num_end: state.review2,
  review_rate_start: state.reviewRate1,
  review_rate_end: state.reviewRate2,
  shop_count_start: state.shopCount1,
  shop_count_end: state.shopCount2,
  shop_fba_count_start: state.shopFbaCount1,
  shop_fba_count_end: state.shopFbaCount2,
  amazon_self: state.excludeAmazonRetail,
  curPage: state.curPage,
  dl_type: ''
}))

watchEffect(() => {
  state.injectSearchParams = params.value;
})

const geneValidatePass = (type) => {
  const validatePass = (rule, value, callback) => {
    if (
      ![undefined, ''].includes(state[type + '1']) &&
      ![undefined, ''].includes(state[type + '2'])
    ) {
      if (state[type + '1'] * 1 > state[type + '2'] * 1) {
        callback(new Error($t('$shop_search_24')))
      } else {
        callback()
      }
    } else {
      callback()
    }
  }
  return validatePass
}

// const rules = reactive({
//   sales: [{ validator: geneValidatePass('sale'), trigger: 'blur' }],
//   price: [{ validator: geneValidatePass('price'), trigger: 'blur' }],
//   review: [{ validator: geneValidatePass('review'), trigger: 'blur' }],
//   reviewRate: [
//     { validator: geneValidatePass('reviewRate'), trigger: 'blur' }
//   ],
//   shopCount: [
//     { validator: geneValidatePass('shopCount'), trigger: 'blur' }
//   ],
//   shopFbaCount: [
//     { validator: geneValidatePass('shopFbaCount'), trigger: 'blur' }
//   ]
// })

const rules = computed(() => ({
  sales: [{ validator: geneValidatePass('sale'), trigger: 'blur' }],
  price: [{ validator: geneValidatePass('price'), trigger: 'blur' }],
  review: [{ validator: geneValidatePass('review'), trigger: 'blur' }],
  reviewRate: [{ validator: geneValidatePass('reviewRate'), trigger: 'blur' }],
  shopCount: [{ validator: geneValidatePass('shopCount'), trigger: 'blur' }],
  shopFbaCount: [{ validator: geneValidatePass('shopFbaCount'), trigger: 'blur' }]
}))

// const submitForm = debounce(async (Page) => {
//   params.value.curPage = Page
//   if (state.formRef) {
//     try {
//       await state.formRef.validate()
//       state.injectSearchParams = params.value
//       localStorage.setItem(
//         state.market + 'itemSearchCondition',
//         JSON.stringify(params.value)
//       )
//       emit('searchAmazon')
//     } catch (error) {}
//   }
// }, 500)

// 二重送信を防止したsubmit
const submitForm = async (Page) => {
  state.curPage = Page
  if (formRef.value) {
    try {
      await formRef.value.validate()
      state.injectSearchParams = params.value
      localStorage.setItem(
        `${state.market}itemSearchCondition`,
        JSON.stringify(params.value)
      )
      emit('searchAmazon')
    } catch (error) {
      console.error('フォームのバリデーションエラー:', error)
    }
  }
}
const debouncedSubmitForm = debounce(submitForm, 500)

// カテゴリを取得する
function getCategory(category, flag) {
  state.cidPath = category
}

// function reset() {
//   state.showCategory = false
//   state.cidPath = ''
//   state.brand = ''
//   state.itemIncludeKeyword = ''
//   state.itemExcludeKeyword = ''
//   state.price1 = ''
//   state.price2 = ''
//   state.sale1 = ''
//   state.sale2 = ''
//   state.review1 = ''
//   state.review2 = ''
//   state.reviewRate1 = ''
//   state.reviewRate2 = ''
//   state.shopCount1 = ''
//   state.shopCount2 = ''
//   state.shopFbaCount2 = ''
//   state.shopFbaCount1 = ''
//   state.jancode = ''
//   state.asin = ''
//   state.excludeAmazonRetail = ''

//   localStorage.removeItem(state.market + 'itemSearchCondition')
//   nextTick(() => {
//     state.showCategory = true
//   })
// }

// 検索条件をリセット
function reset() {
  state.showCategory = false
  Object.assign(state, {
    jancode: '',
    asin: '',
    brand: '',
    itemIncludeKeyword: '',
    itemExcludeKeyword: '',
    price1: '',
    price2: '',
    sale1: '',
    sale2: '',
    review1: '',
    review2: '',
    reviewRate1: '',
    reviewRate2: '',
    shopCount1: '',
    shopCount2: '',
    shopFbaCount1: '',
    shopFbaCount2: '',
    excludeAmazonRetail: '',
    cidPath: ''
  })

  localStorage.removeItem(`${state.market}itemSearchCondition`)
  nextTick(() => {
    state.showCategory = true
  })
}

// JANCODE
// const hasJANController = computed(() => {
//   let result
//   if (state.market === 'rakuten') {
//     result = store.getters['example/getAllAuth']('JanOptionRakuten')
//   } else if (state.market === 'yahoo') {
//     result = store.getters['example/getAllAuth']('JanOptionYahoo')
//   } else {
//     result = store.getters['example/getAllAuth']('JanOptionAmazon')
//   }
//   return result
// })

// JanCodeオプションが利用可能かを判定する
const hasJANController = computed(() => {
  let result
  if (state.market === 'rakuten') {
    result = store.getters['example/getAllAuth']('JanOptionRakuten')
  } else if (state.market === 'yahoo') {
    result = store.getters['example/getAllAuth']('JanOptionYahoo')
  } else {
    result = store.getters['example/getAllAuth']('JanOptionAmazon')
  }
  return result
})

// async function checkCidPath(params,cidPath)  {
//   const res = await getChildrenList(params)
//   if (res.data.code === 20000) {
//     const result = res.data.data.children.filter((item) => {
//       return (item.status.type === 0) && (cidPath.indexOf(item.cid_path) > -1)
//     })
//     return result.length > 0
//   } else {
//     return false
//   }
// }

// cidPathが正しいかどうか判定する
async function checkCidPath(params,cidPath)  {
  try {
    const res = await getChildrenList(params)
    if (res.data.code === 20000) {
      const result = res.data.data.children.filter((item) => {
        return (item.status.type === 0) && (cidPath.indexOf(item.cid_path) > -1)
      })
      return result.length > 0
    } else {
      return false
    }
  } catch (error) {
    console.error('カテゴリ取得エラー:', error)
    return false
  }
}

// 別のコンポーネントから、カテゴリ名を保存     categoryCascade.vueを変更する時に使う
// const getCategoryTitles = (string) => {
//   state.categoryTitles = string
// }

// onMounted(async () => {
//   const paramsForCheck = {
//       product_type: "all",
//       cid_path: "",
//       market: "amazontree"
//   }
//   if (route?.query?.cid_path) {
//     const cidPath = decodeURIComponent(route.query.cid_path)
//     // cidPathの権限をチェックする
//     const res = await checkCidPath(paramsForCheck,cidPath);
//     if (res) {
//       state.cidPath = cidPath
//       state.itemIncludeKeyword = decodeURIComponent(
//         route?.query?.item_keyword_like || ''
//       )
//       state.shopName = decodeURIComponent(route?.query?.shop_title || '')
//       const params = {
//         item_keyword_like: state.itemIncludeKeyword,
//         cid_path: state.cidPath,
//         shop_keyword_like: state.shopName,
//         curPage: 1
//       };
//       localStorage.setItem(
//         state.market + 'itemSearchCondition',
//         JSON.stringify(params)
//       );
//       state.showCategory = true;
//     } else {
//       reset()
//     }
//     router.push({ name: 'searchItem', query: { Cpage: state.market } })
//   } else {
//     if (getLocal(state.market + 'itemSearchCondition')) {
//       const obj = getLocal(state.market + 'itemSearchCondition')
//       if (obj.cid_path !== ''){
//         // cidPathの権限をチェックする
//         const res = await checkCidPath(paramsForCheck,obj.cid_path);
//         if (res) {
//           state.cidPath = obj.cid_path
//           state.brand = obj.tag_keyword_like
//           state.itemIncludeKeyword = obj.item_keyword_like
//           state.itemExcludeKeyword = obj.item_keyword_cut
//           state.price1 = obj.price_start ? obj.price_start * 1 : ''
//           state.price2 = obj.price_end ? obj.price_end * 1 : ''
//           state.sale1 = obj.last_30_sales_start
//             ? parseInt(obj.last_30_sales_start / 1000) + ''
//             : ''
//           state.sale2 = obj.last_30_sales_end
//             ? parseInt(obj.last_30_sales_end / 1000) + ''
//             : ''
//           state.review1 = obj.review_num_start || ''
//           state.review2 = obj.review_num_end || ''
//           state.inventory = obj.has_inventory || ''
//           state.advertise = obj.has_ads || ''
//           state.jancode = obj.jan || ''
//           state.asin = obj.asin || ''
//           state.curPage = obj.curPage || 1
//           state.reviewRate1 = obj.review_rate_start || ''
//           state.reviewRate2 = obj.review_rate_end || ''
//           state.shopCount1 = obj.shop_count_start || ''
//           state.shopCount2 = obj.shop_count_end || ''
//           state.shopFbaCount1 = obj.shop_fba_count_start || ''
//           state.shopFbaCount2 = obj.shop_fba_count_end || ''
//           state.excludeAmazonRetail = obj.amazon_self
//         } else {
//           state.cidPath = '';
//           state.curPage = 1;
//         }
//       }else{
//         state.cidPath = '';
//         state.curPage = 1;
//       }
//     }
//     state.showCategory = true;
//     submitForm(state.curPage)
//   }
// })

// function formatterNum(key) {
//   state[key] = (state[key] + '').replace(/\D/g, '')
// }

// 数字のみ
const formatterNum = (value) => (value ? value.replace(/\D/g, '') : '')

// 小数点を含む
const formatterRate = (value) => {
  const parsed = parseFloat(value);
  return (!isNaN(parsed) && parsed >= 0.0 && parsed <= 5.0) ? parsed.toFixed(1) : '';
}

// life cycle
onMounted(() => {
  checkAndSetInitialData().then(() => {
    state.saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
    state.breadCrumb = [{ title: $t('$searchItem') }]
  })
})

/**
 * 初期データをチェックして設定します。
 * この関数は、クエリパラメータまたはローカルストレージを元に状態を初期化します。
 * @async
 * @function
 * @returns {Promise<void>} なし
 */
 const checkAndSetInitialData = async () => {
  try{
    const params = {
      product_type: 'all',
      cid_path: '',
      market: 'amazontree'
    }
    if (route?.query?.cid_path) {
      await initializeStateFromQuery(params)
    } else {
      await initializeStateFromLocalStorage(params)
    }
    state.showCategory = true
  } catch (error){
    console.error('初期データのエラー:', error)
  }
}

/**
 * クエリパラメータから状態を初期化します。
 * クエリから取得したデータを使用して、状態とローカルストレージを更新します。
 * @async
 * @function
 * @param {Object} params - 初期化に使用するパラメータ
 * @param {string} params.product_type - 製品のタイプ
 * @param {string} params.cid_path - カテゴリIDのパス
 * @param {string} params.market - 現在の市場の名称
 * @returns {Promise<void>} なし
 */
 const initializeStateFromQuery = async (params) => {
  try {
    const cidPath = decodeURIComponent(route.query.cid_path)
    const res = await checkCidPath(params, cidPath)
    if (res) {
      state.cidPath = cidPath;
      state.itemIncludeKeyword = decodeURIComponent(route?.query?.item_keyword_like || '')
      state.shopName = decodeURIComponent(route?.query?.shop_title || '')
      const obj = {
        item_keyword_like: state.itemIncludeKeyword,
        cid_path: state.cidPath,
        shop_keyword_like: state.shopName,
        curPage: 1
      }
      localStorage.setItem(state.market + 'itemSearchCondition', JSON.stringify(obj))
      router.push({ name: 'searchItem', query: { Cpage: state.market } })
    } else {
      reset()
    }
  }catch (error) {
    console.error('クエリパラメータからの状態初期化時のエラー:', error)
  }
}

/**
 * ローカルストレージから状態を初期化します。ストレージ内の保存済み条件を確認して、状態を更新します。
 * @async
 * @function
 * @param {Object} params - 初期化に使用するパラメータ
 * @param {string} params.product_type - 製品のタイプ
 * @param {string} params.cid_path - カテゴリIDのパス
 * @param {string} params.market - 現在の市場の名称
 * @returns {Promise<void>} なし
 */
 const initializeStateFromLocalStorage = async (params) => {
  try {
    if (getLocal(state.market + 'itemSearchCondition')) {
      const obj = getLocal(state.market + 'itemSearchCondition')
      if (obj.cid_path !== ''){
        const res = await checkCidPath(params, obj.cid_path)
        if (res) {
          Object.assign(state, {
            cidPath: obj.cid_path,
            brand: obj.tag_keyword_like,
            itemIncludeKeyword: obj.item_keyword_like,
            itemExcludeKeyword: obj.item_keyword_cut,
            price1: obj.price_start ? obj.price_start * 1 : '',
            price2: obj.price_end ? obj.price_end * 1 : '',
            sale1: obj.last_30_sales_start ? parseInt(obj.last_30_sales_start / 1000) + '' : '',
            sale2: obj.last_30_sales_end ? parseInt(obj.last_30_sales_end / 1000) + '' : '',
            review1: obj.review_num_start || '',
            review2: obj.review_num_end || '',
            inventory: obj.has_inventory || '',
            advertise: obj.has_ads || '',
            jancode: obj.jan || '',
            asin: obj.asin || '',
            curPage: obj.curPage || 1,
            reviewRate1: obj.review_rate_start || '',
            reviewRate2: obj.review_rate_end || '',
            shopCount1: obj.shop_count_start || '',
            shopCount2: obj.shop_count_end || '',
            shopFbaCount1: obj.shop_fba_count_start || '',
            shopFbaCount2: obj.shop_fba_count_end || '',
            excludeAmazonRetail: obj.amazon_self
          })
        } else {
          state.cidPath = ''
          state.curPage = 1
        }
      } else {
        state.cidPath = ''
        state.curPage = 1
      }
    }
    debouncedSubmitForm(state.curPage)
  } catch (error) {
    console.error('ローカルストレージからの状態初期化時のエラー:', error)
  }
}

defineExpose({
  submitForm
})
</script>

<template>
  <ConditionFrame>
    <div>
      <el-form
        label-width="210px"
        label-position="left"
        :model="state.ruleForm"
        :rules="rules"
        ref="formRef"
        v-loading2="state.conditionLoading"
      >
        <el-row :gutter="0">
          <el-col :span="24">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                v-if="showCategory"
                :cidPath="cidPath"
                type="all"
                @callback="getCategory"
                ref="categoryCascadeRef"
              ></CategoryCascade>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row
          :gutter="0"
          class="q-mb-sm items-center"
          v-if="hasJANController"
        >
          <el-col :span="24">
            <el-form-item :label="$t('$jancode')">
              <NInput
                v-model="state.jancode"
                class="userInput"
                name="jancode"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$asin')">
              <NInput
                v-model="state.asin"
                class="userInput"
                name="asin"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$brand')">
              <NInput
                v-model="state.brand"
                class="userInput"
                name="brand"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$itemIncludeKeyword')">
              <el-input
                v-model="state.itemIncludeKeyword"
                name="itemIncludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$itemExcludeKeyword')">
              <el-input
                v-model="state.itemExcludeKeyword"
                name="itemExcludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$priceRange')" prop="price">
              <NInput
                v-model="state.price1"
                class="userInput"
                @input="state.price1 = formatterNum(state.price1)"
                name="price1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="price2"
                class="userInput"
                @input="state.price2 = formatterNum(state.price2)"
                name="price2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="state.sale1"
                class="userInput"
                @input="state.sale1 = formatterNum(state.sale1)"
                name="sale1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.sale2"
                class="userInput"
                @input="state.sale2 = formatterNum(state.sale2)"
                name="sale2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="state.review1"
                class="userInput"
                @input="state.review1 = formatterNum(state.review1)"
                name="review1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.review2"
                class="userInput"
                @input="state.review2 = formatterNum(state.review2)"
                name="review2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$evaluation')" prop="reviewRate">
              <NInput
                v-model="state.reviewRate1"
                @change="state.reviewRate1 = formatterRate(state.reviewRate1)"
                class="userInput"
                name="reviewRate1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.reviewRate2"
                @change="state.reviewRate2 = formatterRate(state.reviewRate2)"
                class="userInput"
                name="reviewRate2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$visitors')" prop="shopCount">
              <NInput
                v-model="state.shopCount1"
                class="userInput"
                @input="state.shopCount1 = formatterNum(state.shopCount1)"
                name="shopCount1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.shopCount2"
                class="userInput"
                @input="state.shopCount2 = formatterNum(state.shopCount2)"
                name="shopCount2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item
              :label="$t('$fba') + $t('$visitors')"
              prop="shopFbaCount"
            >
              <NInput
                v-model="state.shopFbaCount1"
                class="userInput"
                @input="state.shopFbaCount1 = formatterNum(state.shopFbaCount1)"
                name="shopFbaCount1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.shopFbaCount2"
                class="userInput"
                @input="state.shopFbaCount2 = formatterNum(state.shopFbaCount2)"
                name="shopFbaCount2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$excludeAmazonRetail')">
              <NSelect
                v-model="state.excludeAmazonRetail"
                :dataList="state.excludeAmazonRetailList"
                name="excludeAmazonRetail"
              ></NSelect>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10" class="q-mb-sm items-center">
          <el-col :span="8"></el-col>
          <el-col :span="6">
            <div class="reset-btn">
              <span @click="reset(true)">
                <font-awesome-icon :icon="['fas', 'rotate-left']" />
                {{ $t('$reset') }}
              </span>
              <NButton
                id="amazon"
                type="default"
                class="row justify-center"
                colorType="green"
                @click.stop="debouncedSubmitForm(1)"
              >
                <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
                {{ $t('$searchItem') }}
              </NButton>
            </div>
          </el-col>
          <el-col :span="11"></el-col>
        </el-row>
      </el-form>
    </div>
  </ConditionFrame>
</template>


<style scoped lang="scss">
:deep(.el-input) {
  width: 200px;
}

:deep(.el-form-item) {
  margin-bottom: 5px;
}

:deep(.el-form-item .el-form-item__label) {
  color: #333;
  font-weight: 900;
}

.reset-btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  span {
    background: white;
    border: 1px solid #46b8da;
    border-radius: 4px;
    color: #46b8da;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    height: 36px;
    margin-right: 20px;
    padding: 5px 8px;
    text-align: center;
    width: 100px;
  }
}
</style>
