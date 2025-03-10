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
import SaveLoadResetCondition from '@/components/pages/item/searchItem/partials/SaveLoadResetCondition.vue'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'
import { saveSearchItemCondition, syncSearchItemConditionLocalStorage, loadSearchItemFromLocalStorage, validateInvalidPropertiesAmazonUtil, updateSearchConditionAmazonUtil } from '@/util/'

const emit = defineEmits( ['searchAmazon', 'updateCalculation'])

const route = useRoute()
const router = useRouter()

const formData = reactive({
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
  cidPath: route.query.cid_path ? decodeURIComponent(route.query.cid_path) : '' // 検索条件の一部
})

const uiState = reactive({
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

const params = computed(() => ({
  market: formData.market,
  cid_path: formData.cidPath,
  jan: formData.jancode,
  asin: formData.asin,
  brand: formData.brand,
  item_keyword_like: formData.itemIncludeKeyword,
  item_keyword_cut: formData.itemExcludeKeyword,
  price_start: formData.price1,
  price_end: formData.price2,
  last_30_sales_start: formData.sale1 ? formData.sale1 * 1000 : '',
  last_30_sales_end: formData.sale2 ? formData.sale2 * 1000 : '',
  review_num_start: formData.review1,
  review_num_end: formData.review2,
  review_rate_start: formData.reviewRate1,
  review_rate_end: formData.reviewRate2,
  shop_count_start: formData.shopCount1,
  shop_count_end: formData.shopCount2,
  shop_fba_count_start: formData.shopFbaCount1,
  shop_fba_count_end: formData.shopFbaCount2,
  amazon_self: formData.excludeAmazonRetail,
  curPage: uiState.curPage,
  dl_type: ''
}))

watchEffect(() => {
  uiState.injectSearchParams = params.value;
})

const geneValidatePass = (type) => {
  const validatePass = (rule, value, callback) => {
    if (
      ![undefined, ''].includes(formData[type + '1']) &&
      ![undefined, ''].includes(formData[type + '2'])
    ) {
      if (formData[type + '1'] * 1 > formData[type + '2'] * 1) {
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

const rules = computed(() => ({
  sales: [{ validator: geneValidatePass('sale'), trigger: 'blur' }],
  price: [{ validator: geneValidatePass('price'), trigger: 'blur' }],
  review: [{ validator: geneValidatePass('review'), trigger: 'blur' }],
  reviewRate: [{ validator: geneValidatePass('reviewRate'), trigger: 'blur' }],
  shopCount: [{ validator: geneValidatePass('shopCount'), trigger: 'blur' }],
  shopFbaCount: [{ validator: geneValidatePass('shopFbaCount'), trigger: 'blur' }]
}))

// 二重送信を防止したsubmit
const submitForm = async (Page) => {
  uiState.curPage = Page
  if (formRef.value) {
    try {
      await formRef.value.validate()
      uiState.injectSearchParams = params.value
      localStorage.setItem(
        `${formData.market}itemSearchCondition`,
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
  formData.cidPath = category
}

// 検索条件をリセット
function reset() {
  uiState.showCategory = false
  Object.assign(formData, {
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

  localStorage.removeItem(`${formData.market}itemSearchCondition`)
  nextTick(() => {
    uiState.showCategory = true
  })
}

// JanCodeオプションが利用可能かを判定する
const hasJANController = computed(() => {
  let result
  if (formData.market === 'rakuten') {
    result = store.getters['example/getAllAuth']('JanOptionRakuten')
  } else if (formData.market === 'yahoo') {
    result = store.getters['example/getAllAuth']('JanOptionYahoo')
  } else {
    result = store.getters['example/getAllAuth']('JanOptionAmazon')
  }
  return result
})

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

// 別のコンポーネントから、カテゴリ名を保存
const getCategoryTitles = (string) => {
  uiState.categoryTitles = string
}

// index.vue または loadSaveData からも参照されている emit
const updateCondition = async (saveData) => {
  try{
    if (!saveData) {
      console.warn('updateCondition: saveData が未定義です。処理をスキップします。')
      return
    }

    const searchCondition = await updateSearchConditionAmazonUtil(params.value, saveData)
    if (searchCondition.cid_path) {
      await categoryCascadeRef.value.initFormsByLocalStorage(searchCondition.cid_path)
    } else {
      formData.cidPath =''
      await categoryCascadeRef.value.init(true)
    }
    formData.jancode = saveData.jan || ''
    formData.asin = saveData.asin || ''
    formData.brand = saveData.brand ||''
    formData.itemIncludeKeyword = saveData.item_keyword_like || ''
    formData.itemExcludeKeyword = saveData.item_keyword_cut || ''
    formData.price1 = saveData.price_start || ''
    formData.price2 = saveData.price_end || ''
    formData.sale1 = (saveData.last_30_sales_start === '')
      ? ''
      : (saveData.last_30_sales_start !== undefined)
        ? (saveData.last_30_sales_start / 1000)
        : ''
    formData.sale2 = (saveData.last_30_sales_end / 1000) || ''
    formData.review1 = saveData.review_num_start || ''
    formData.review2 = saveData.review_num_end || ''
    formData.reviewRate1 = saveData.review_rate_start || ''
    formData.reviewRate2 = saveData.review_rate_end || ''
    formData.shopCount1 = saveData.shop_count_start || ''
    formData.shopCount2 = saveData.shop_count_end || ''
    formData.shopFbaCount1 = saveData.shop_fba_count_start || ''
    formData.shopFbaCount2 = saveData.shop_fba_count_end || ''
    formData.excludeAmazonRetail = saveData.amazon_self !== undefined ? saveData.amazon_self : ''
  } catch (error) {
    console.error('updateCondition エラー:', error)
  }
}

// SaveLoadResetCondition からの emit
const saveCondition = async (name, description, categoryName) => {
  try {
    const saveDatas = loadSearchItemFromLocalStorage(formData.market) ?? []
    const storeCalculation = store.state.example.calculation[formData.market] || ''

    uiState.saveDatas = await saveSearchItemCondition(
      name,
      description,
      params.value,
      saveDatas,
      storeCalculation,
      categoryName
    )
    syncSearchItemConditionLocalStorage(uiState.saveDatas, formData.market)
  } catch (error) {
    console.error('saveCondition エラー:', error)
  }
}

// SaveLoadResetCondition からの emit
const updateSaveData = (newData) => {
  uiState.saveDatas = newData
  syncSearchItemConditionLocalStorage(uiState.saveDatas, formData.market)
}

// SaveLoadResetCondition からの emit
const deleteSaveData = async (index) => {
  try {
    if (index === null) {
      return
    }
    uiState.saveDatas.splice(index, 1)
    await syncSearchItemConditionLocalStorage(uiState.saveDatas, formData.market)
  } catch (error) {
    console.error('deleteSaveData エラー:', error)
  }
}

// SaveLoadResetCondition からの emit
const loadSaveData = async (index) => {
  try {
    if (!uiState.saveDatas[index]) {
      console.warn('loadSaveData: 無効な index が指定されました:', index)
      return
    }
    const checkedData = await validateInvalidPropertiesAmazonUtil(uiState.saveDatas[index].saveData)
    updateCondition(checkedData)
    const calculation = uiState.saveDatas[index].saveData.storeCalculation
    emit('updateCalculation', calculation)
  } catch (error) {
    console.error('loadSaveData エラー:', error)
  }
}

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
    uiState.showCategory = true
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
      formData.cidPath = cidPath;
      formData.itemIncludeKeyword = decodeURIComponent(route?.query?.item_keyword_like || '')
      formData.shopName = decodeURIComponent(route?.query?.shop_title || '')
      const obj = {
        item_keyword_like: formData.itemIncludeKeyword,
        cid_path: formData.cidPath,
        shop_keyword_like: formData.shopName,
        curPage: 1
      }
      localStorage.setItem(formData.market + 'itemSearchCondition', JSON.stringify(obj))
      router.push({ name: 'searchItem', query: { Cpage: formData.market } })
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
    if (getLocal(formData.market + 'itemSearchCondition')) {
      const obj = getLocal(formData.market + 'itemSearchCondition')
      if (obj.cid_path !== ''){
        const res = await checkCidPath(params, obj.cid_path)
        if (res) {
          Object.assign(formData, {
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
          formData.cidPath = ''
          uiState.curPage = 1
        }
      } else {
        formData.cidPath = ''
        uiState.curPage = 1
      }
    }
    debouncedSubmitForm(uiState.curPage)
  } catch (error) {
    console.error('ローカルストレージからの状態初期化時のエラー:', error)
  }
}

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
    uiState.saveDatas = loadSearchItemFromLocalStorage(formData.market) ?? []
    uiState.breadCrumb = [{ title: $t('$searchItem') }]
  })
})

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
        :model="uiState.ruleForm"
        :rules="rules"
        ref="formRef"
        v-loading2="uiState.conditionLoading"
      >
        <el-row :gutter="0">
          <el-col :span="24">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                v-if="uiState.showCategory"
                :cidPath="formData.cidPath"
                type="all"
                @callback="getCategory"
                @getCategoryTitles="getCategoryTitles"
                ref="categoryCascadeRef"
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
                v-model="formData.jancode"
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
                v-model="formData.asin"
                class="userInput"
                name="asin"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$brand')">
              <NInput
                v-model="formData.brand"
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
                v-model="formData.itemIncludeKeyword"
                name="itemIncludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$itemExcludeKeyword')">
              <el-input
                v-model="formData.itemExcludeKeyword"
                name="itemExcludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$priceRange')" prop="price">
              <NInput
                v-model="formData.price1"
                class="userInput"
                @input="formData.price1 = formatterNum(formData.price1)"
                name="price1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="formData.price2"
                class="userInput"
                @input="formData.price2 = formatterNum(formData.price2)"
                name="price2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="formData.sale1"
                class="userInput"
                @input="formData.sale1 = formatterNum(formData.sale1)"
                name="sale1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="formData.sale2"
                class="userInput"
                @input="formData.sale2 = formatterNum(formData.sale2)"
                name="sale2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="formData.review1"
                class="userInput"
                @input="formData.review1 = formatterNum(formData.review1)"
                name="review1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="formData.review2"
                class="userInput"
                @input="formData.review2 = formatterNum(formData.review2)"
                name="review2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$evaluation')" prop="reviewRate">
              <NInput
                v-model="formData.reviewRate1"
                @change="formData.reviewRate1 = formatterRate(formData.reviewRate1)"
                class="userInput"
                name="reviewRate1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="formData.reviewRate2"
                @change="formData.reviewRate2 = formatterRate(formData.reviewRate2)"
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
                v-model="formData.shopCount1"
                class="userInput"
                @input="formData.shopCount1 = formatterNum(formData.shopCount1)"
                name="shopCount1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="formData.shopCount2"
                class="userInput"
                @input="formData.shopCount2 = formatterNum(formData.shopCount2)"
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
                v-model="formData.shopFbaCount1"
                class="userInput"
                @input="formData.shopFbaCount1 = formatterNum(formData.shopFbaCount1)"
                name="shopFbaCount1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="formData.shopFbaCount2"
                class="userInput"
                @input="formData.shopFbaCount2 = formatterNum(formData.shopFbaCount2)"
                name="shopFbaCount2"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="24">
            <el-form-item :label="$t('$excludeAmazonRetail')">
              <NSelect
                v-model="formData.excludeAmazonRetail"
                :dataList="uiState.excludeAmazonRetailList"
                name="excludeAmazonRetail"
              />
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
    <template #extra-button>
      <SaveLoadResetCondition
        v-if="uiState.isSearchItem"
        :saveDatas="uiState.saveDatas"
        :categoryTitles="uiState.categoryTitles"
        :params="params"
        @saveCondition="saveCondition"
        @loadSaveData="loadSaveData"
        @updateCondition="updateCondition"
        @updateSaveData="updateSaveData"
        @deleteSaveData="deleteSaveData"
      />
    </template>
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
