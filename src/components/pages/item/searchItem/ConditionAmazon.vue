<script setup>
import {
  ref,
  inject,
  reactive,
  computed,
  onMounted,
  watchEffect,
  nextTick
} from 'vue'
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

const emit = defineEmits(['searchAmazon'])

const route = useRoute()
const router = useRouter()

const state = reactive({
  jancode: '',
  asin: route?.query?.asin || '',
  brand: '',
  itemIncludeKeyword: '',
  itemExcludeKeyword: '',
  price_start: '',
  price_end: '',
  last_30_sales_start: '',
  last_30_sales_end: '',
  review_start: '',
  review_end: '',
  reviewRate_start: '',
  reviewRate_end: '',
  shopCount_start: '',
  shopCount_end: '',
  shopFbaCount_start: '',
  shopFbaCount_end: '',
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
    { label: $t('$notAmazonRetail'), value: 0 }
  ],
  ruleForm: {
    price_start: '',
    price_end: '',
    last_30_sales_start: '',
    last_30_sales_end: '',
    review_start: '',
    review_end: '',
    reviewRate_start: '',
    reviewRate_end: '',
    shopCount_start: '',
    shopCount_end: ''
  }
})

const formRef = ref(null)
const categoryCascadeRef = ref({})

const params = computed(() => ({
  market: state.market,
  cid_path: state.cidPath,
  jan: state.jancode,
  asin: state.asin,
  tag_keyword_like: state.brand,
  item_keyword_like: state.itemIncludeKeyword,
  item_keyword_cut: state.itemExcludeKeyword,
  price_start: state.price_start,
  price_end: state.price_end,
  last_30_sales_start: state.last_30_sales_start
    ? state.last_30_sales_start * 1000
    : '',
  last_30_sales_end: state.last_30_sales_end
    ? state.last_30_sales_end * 1000
    : '',
  review_num_start: state.review_start,
  review_num_end: state.review_end,
  review_rate_start: state.reviewRate_start,
  review_rate_end: state.reviewRate_end,
  shop_count_start: state.shopCount_start,
  shop_count_end: state.shopCount_end,
  shop_fba_count_start: state.shopFbaCount_start,
  shop_fba_count_end: state.shopFbaCount_end,
  amazon_self: state.excludeAmazonRetail,
  curPage: state.curPage,
  dl_type: ''
}))

watchEffect(() => {
  state.injectSearchParams = params.value
})

const geneValidatePass = (type) => {
  return (rule, value, callback) => {
    const start = state[`${type}_start`]
    const end = state[`${type}_end`]
    if (start !== '' && end !== '') {
      if (Number(start) > Number(end)) {
        callback(new Error($t('$shop_search_24')))
      }
    }
    callback()
  }
}

const rules = computed(() => ({
  sales: [{ validator: geneValidatePass('last_30_sales'), trigger: 'blur' }],
  price: [{ validator: geneValidatePass('price'), trigger: 'blur' }],
  review: [{ validator: geneValidatePass('review'), trigger: 'blur' }],
  reviewRate: [{ validator: geneValidatePass('reviewRate'), trigger: 'blur' }],
  shopCount: [{ validator: geneValidatePass('shopCount'), trigger: 'blur' }],
  shopFbaCount: [
    { validator: geneValidatePass('shopFbaCount'), trigger: 'blur' }
  ]
}))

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

// 検索条件をリセット
function reset() {
  state.showCategory = false
  Object.assign(state, {
    jancode: '',
    asin: '',
    brand: '',
    itemIncludeKeyword: '',
    itemExcludeKeyword: '',
    price_start: '',
    price_end: '',
    last_30_sales_start: '',
    last_30_sales_end: '',
    review_start: '',
    review_end: '',
    reviewRate_start: '',
    reviewRate_end: '',
    shopCount_start: '',
    shopCount_end: '',
    shopFbaCount_start: '',
    shopFbaCount_end: '',
    excludeAmazonRetail: '',
    cidPath: ''
  })

  localStorage.removeItem(`${state.market}itemSearchCondition`)
  nextTick(() => {
    state.showCategory = true
  })
}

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

// cidPathが正しいかどうか判定する
async function checkCidPath(params, cidPath) {
  try {
    const res = await getChildrenList(params)
    if (res.data.code === 20000) {
      const result = res.data.data.children.filter((item) => {
        return item.status.type === 0 && cidPath.indexOf(item.cid_path) > -1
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

// 数字のみ
const formatterNum = (value) => (value ? value.replace(/\D/g, '') : '')

// 小数点を含む
const formatterRate = (value) => {
  if (value === '') return ''
  const parsed = parseFloat(value)
  return !isNaN(parsed) && parsed >= 0.0 && parsed <= 5.0
    ? parsed.toFixed(1)
    : ''
}

const getCategoryTitles = (string) => {
  state.categoryTitles = string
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
  try {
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
  } catch (error) {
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
      state.cidPath = cidPath
      state.itemIncludeKeyword = decodeURIComponent(
        route?.query?.item_keyword_like || ''
      )
      state.shopName = decodeURIComponent(route?.query?.shop_title || '')
      const obj = {
        item_keyword_like: state.itemIncludeKeyword,
        cid_path: state.cidPath,
        shop_keyword_like: state.shopName,
        curPage: 1
      }
      localStorage.setItem(
        state.market + 'itemSearchCondition',
        JSON.stringify(obj)
      )
      router.push({ name: 'searchItem', query: { Cpage: state.market } })
    } else {
      reset()
    }
  } catch (error) {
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
      if (obj.cid_path !== '') {
        const res = await checkCidPath(params, obj.cid_path)
        if (res) {
          Object.assign(state, {
            cidPath: obj.cid_path || '',
            brand: obj.tag_keyword_like || '',
            itemIncludeKeyword: obj.item_keyword_like || '',
            itemExcludeKeyword: obj.item_keyword_cut || '',
            price_start: obj.price_start || '',
            price_end: obj.price_end || '',
            last_30_sales_start: obj.last_30_sales_start
              ? (obj.last_30_sales_start / 1000).toString()
              : '',
            last_30_sales_end: obj.last_30_sales_end
              ? (obj.last_30_sales_end / 1000).toString()
              : '',
            review_start: obj.review_num_start || '',
            review_end: obj.review_num_end || '',
            inventory: obj.has_inventory || '',
            advertise: obj.has_ads || '',
            jancode: obj.jan || '',
            asin: obj.asin || '',
            curPage: obj.curPage || 1,
            reviewRate_start: obj.review_rate_start || '',
            reviewRate_end: obj.review_rate_end || '',
            shopCount_start: obj.shop_count_start || '',
            shopCount_end: obj.shop_count_end || '',
            shopFbaCount_start: obj.shop_fba_count_start || '',
            shopFbaCount_end: obj.shop_fba_count_end || '',
            excludeAmazonRetail: obj.amazon_self || ''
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
                v-if="state.showCategory"
                :cidPath="state.cidPath"
                type="all"
                @callback="getCategory"
                ref="categoryCascadeRef"
                @getCategoryTitles="getCategoryTitles"
              />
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
              <NInput v-model="state.asin" class="userInput" name="asin" />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$brand')">
              <NInput v-model="state.brand" class="userInput" name="brand" />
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
                v-model="state.price_start"
                class="userInput"
                @input="state.price_start = formatterNum(state.price_start)"
                name="price_start"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.price_end"
                class="userInput"
                @input="state.price_end = formatterNum(state.price_end)"
                name="price_end"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="state.last_30_sales_start"
                class="userInput"
                @input="
                  state.last_30_sales_start = formatterNum(
                    state.last_30_sales_start
                  )
                "
                name="last_30_sales_start"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.last_30_sales_end"
                class="userInput"
                @input="
                  state.last_30_sales_end = formatterNum(
                    state.last_30_sales_end
                  )
                "
                name="last_30_sales_end"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="state.review_start"
                class="userInput"
                @input="state.review_start = formatterNum(state.review_start)"
                name="review_start"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.review_end"
                class="userInput"
                @input="state.review_end = formatterNum(state.review_end)"
                name="review_end"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$evaluation')" prop="reviewRate">
              <NInput
                v-model="state.reviewRate_start"
                @change="
                  state.reviewRate_start = formatterRate(state.reviewRate_start)
                "
                class="userInput"
                name="reviewRate_start"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.reviewRate_end"
                @change="
                  state.reviewRate_end = formatterRate(state.reviewRate_end)
                "
                class="userInput"
                name="reviewRate_end"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$visitors')" prop="shopCount">
              <NInput
                v-model="state.shopCount_start"
                class="userInput"
                @input="
                  state.shopCount_start = formatterNum(state.shopCount_start)
                "
                name="shopCount_start"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.shopCount_end"
                class="userInput"
                @input="state.shopCount_end = formatterNum(state.shopCount_end)"
                name="shopCount_end"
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
                v-model="state.shopFbaCount_start"
                class="userInput"
                @input="
                  state.shopFbaCount_start = formatterNum(
                    state.shopFbaCount_start
                  )
                "
                name="shopFbaCount_start"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.shopFbaCount_end"
                class="userInput"
                @input="
                  state.shopFbaCount_end = formatterNum(state.shopFbaCount_end)
                "
                name="shopFbaCount_end"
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
