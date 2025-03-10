
<script setup>
import { ref, inject, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { debounce } from 'lodash'

import { getChildrenList } from '@/api/genre.js'
import { $t } from '@/boot/i18n'
import { ConditionFrame, NButton, NInput, Tooltip } from '@/components/'
import CategoryCascade from '@/components/CategoryCascade.vue'
import { NSelect } from '@/components/form/'
import SaveLoadResetCondition from '@/components/pages/item/searchItem/partials/SaveLoadResetCondition.vue'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'
import { saveSearchItemCondition, syncSearchItemConditionLocalStorage, loadSearchItemFromLocalStorage, validateInvalidPropertiesUtil, updateSearchConditionUtil } from '@/util/'

const emit = defineEmits(['search', 'updateCalculation'])

const router = useRouter()
const route = useRoute()

const state = reactive({
  showCategory: false,
  jancode: '',
  shopName: route?.query?.shop_title || '',
  shopNameExcludeKeyword: '',
  itemIncludeKeyword: '',
  itemExcludeKeyword: '',
  price1: '',
  price2: '',
  tag: '',
  sale1: '',
  sale2: '',
  inventory: '',
  inventoryList: [
    { label: $t('$uiTextNone'), value: '' },
    { label: $t('$yes'), value: 1 },
    { label: $t('$no'), value: 0 }
  ],
  review1: '',
  review2: '',
  advertise: '',
  advertiseList: [
    { label: $t('$uiTextNone'), value: '' },
    { label: $t('$yes'), value: 1 },
    { label: $t('$no'), value: 0 }
  ],
  ruleForm: {
    price1: '',
    price2: '',
    sale1: '',
    sale2: '',
    review1: '',
    review2: ''
  },
  market: route.query?.Cpage || 'rakuten',
  injectSearchParams: inject('searchParams'),
  formSize: inject('formSize'),
  cidPath: '',
  curPage: 1,
  isSearchItem: route.path.includes('/item/search'),
  saveDatas: [],
  categoryTitles: '',
})

const formRef = ref(null)
const categoryCascadeRef = ref({})

const geneValidatePass = (type) => {
  return (rule, value, callback) => {
    const start = state.ruleForm[type + '1']
    const end = state.ruleForm[type + '2']
    if (start !== '' && end !== '') {
      if (Number(start) > Number(end)) {
        callback(new Error($t('$shop_search_24')))
      }
    }
    callback()
  }
}

const rules = computed(() => ({
  sales: [{ validator: geneValidatePass('sale'), trigger: 'blur' }],
  price: [{ validator: geneValidatePass('price'), trigger: 'blur' }],
  review: [{ validator: geneValidatePass('review'), trigger: 'blur' }]
}))

const params = computed(() => {
  return {
    market: state.market,
    cid_path: state.cidPath,
    shop_keyword_like: state.shopName, // only Rakuten & Yahoo
    shop_keyword_cut: state.shopNameExcludeKeyword, // only Rakuten & Yahoo
    item_keyword_like: state.itemIncludeKeyword,
    item_keyword_cut: state.itemExcludeKeyword,
    price_start: state.price1,
    price_end: state.price2,
    last_30_sales_start: state.sale1 ? state.sale1 * 1000 : '',
    last_30_sales_end: state.sale2 ? state.sale2 * 1000 : '',
    review_num_start: state.review1,
    review_num_end: state.review2,
    tag_keyword_like: state.tag,
    has_inventory: state.inventory !== '' ? Number(state.inventory) : '', // [0,1] or null // only Rakuten & Yahoo
    has_ads: state.advertise !== '' ? Number(state.advertise) : '', // [0,1] or null // only Rakuten & Yahoo
    jan: state.jancode,
    sort_type: 'last_30_sales', // only Rakuten & Yahoo
    curPage: state.curPage,
    order_type: 'desc', // only Rakuten & Yahoo
    dl_type: '' // ["xls", "csv"]
  }
})

// stat(Old) or statSimple(New) 旧版ユーザーかどうかを判定しています。
const statSimple = computed(() =>
  store.getters['example/getAllAuth']('StatSimple')
)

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

// ローカルストレージに保存される名前
const localStorageKey = state.market + 'ItemSearchCondition'

// 検索条件をリセット
function reset() {
  Object.assign(state, {
    showCategory: false,
    cidPath: '',
    shopName: '',
    shopNameExcludeKeyword: '',
    itemIncludeKeyword: '',
    itemExcludeKeyword: '',
    price1: '',
    price2: '',
    sale1: '',
    sale2: '',
    review1: '',
    review2: '',
    tag: '',
    inventory: '',
    advertise: '',
    jancode: ''
  })

  localStorage.removeItem(localStorageKey)
  nextTick(() => {
    state.showCategory = true
  })
}

// カテゴリをstateに保存する
const getCategory = (category, flag) => {
  state.cidPath = category
}

// 二重送信防止を仕込んだsubmit
const submitForm = async (Page) => {
  params.value.curPage = Page
  if (formRef.value) {
    try {
      await formRef.value.validate()
      localStorage.setItem(localStorageKey, JSON.stringify(params.value))
      state.injectSearchParams = params.value
      emit('search')
    } catch (error) {
      console.error("フォームバリデーションエラー:", error)
    }
  }
}
const debouncedSubmitForm = debounce(submitForm, 500)

// 正しい カテゴリID かどうか確認する
const checkCidPath = async (params, cidPath) => {
  try {
    if (!cidPath || cidPath === '') {
      return true;
    }
    const res = await getChildrenList(params)
    if (res.data.code === 20000) {
      const result = res.data.data.children.filter((item) =>
        item.status.type === 0 && cidPath.indexOf(item.cid_path) > -1
      )
      return result.length > 0
    } else {
      return false
    }
  } catch (error) {
    console.error('カテゴリ取得エラー:', error)
    return false
  }
}

// 非数値文字を削除し、数値のみの文字列に変換します。
const formatterNum = (key) => {
  state[key] = (state[key] + '').replace(/\D/g, '')
}

// 初期データのセットアップと cidPath チェック
async function checkAndSetInitialData() {
  try {
    const paramsForCheck = {
      product_type: 'all',
      cid_path: '',
      market: state.market
    }

    if (route?.query?.cid_path) {
      const cidPath = decodeURIComponent(route.query.cid_path)
      const res = await checkCidPath(paramsForCheck, cidPath)

      if (res) {
        setupStateWithRouteQuery(cidPath)
      } else {
        reset()
      }

      router.push({ name: 'searchItem', query: { Cpage: state.market } })
    } else {
      await initializeWithLocalStorage(paramsForCheck)
    }

    state.showCategory = true
    debouncedSubmitForm(state.curPage)
  }catch (error) {
    console.error('初期データチェックエラー:', error)
  }
}

// ルートクエリからのデータで state を設定
function setupStateWithRouteQuery(cidPath) {
  state.cidPath = cidPath;
  state.itemIncludeKeyword = decodeURIComponent(route?.query?.item_keyword_like || '')
  state.shopName = decodeURIComponent(route?.query?.shop_title || '')

  const params = {
    item_keyword_like: state.itemIncludeKeyword,
    cid_path: state.cidPath,
    shop_keyword_like: state.shopName,
    curPage: 1
  }
  localStorage.setItem(localStorageKey, JSON.stringify(params))
  state.showCategory = true
}

// ローカルストレージから初期化する
async function initializeWithLocalStorage(paramsForCheck) {
  try {
    const obj = getLocal(localStorageKey)
    if (obj) {
      const res = await checkCidPath(paramsForCheck, obj.cid_path)
      if (res) {
        initializeStateData(obj);
      } else {
        state.cidPath = ''
        state.curPage = 1
      }
    }
  } catch (error) {
    console.error('ローカルストレージからの状態初期化時のエラー:', error)
  }
}

// ローカルストレージのデータで state を初期化
function initializeStateData(obj) {
  state.cidPath = obj.cid_path
  state.shopName = obj.shop_keyword_like
  state.shopNameExcludeKeyword = obj.shop_keyword_cut
  state.itemIncludeKeyword = obj.item_keyword_like
  state.itemExcludeKeyword = obj.item_keyword_cut
  state.price1 = obj.price_start || ''
  state.price2 = obj.price_end || ''
  state.sale1 = obj.last_30_sales_start ? parseInt(obj.last_30_sales_start / 1000) + '' : ''
  state.sale2 = obj.last_30_sales_end ? parseInt(obj.last_30_sales_end / 1000) + '' : ''
  state.review1 = obj.review_num_start || ''
  state.review2 = obj.review_num_end || ''
  state.inventory = obj.has_inventory || ''
  state.advertise = obj.has_ads || ''
  state.jancode = obj.jan
  state.tag = obj.tag_keyword_like
  state.curPage = obj.curPage
}

const getCategoryTitles = (string) => {
  state.categoryTitles = string
}

// index.vue または loadSaveData からも参照されている emit
const updateCondition = async (saveData) => {
  try{
    if (!saveData) {
      console.warn('updateCondition: saveData が未定義です。処理をスキップします。')
      return
    }

    const searchCondition = await updateSearchConditionUtil(params.value, saveData)
    if (searchCondition.cid_path) {
      await categoryCascadeRef.value.initFormsByLocalStorage(searchCondition.cid_path)
    } else {
      state.cidPath =''
      await categoryCascadeRef.value.init(true)
    }
    state.cidPath = saveData.cid_path || ''
    state.shopName = saveData.shop_keyword_like || ''
    state.shopNameExcludeKeyword = saveData.shop_keyword_cut || ''
    state.itemIncludeKeyword = saveData.item_keyword_like || ''
    state.itemExcludeKeyword = saveData.item_keyword_cut || ''
    state.price1 = saveData.price_start || ''
    state.price2 = saveData.price_end || ''
    state.sale1 = (saveData.last_30_sales_start === '')
      ? ''
      : (saveData.last_30_sales_start !== undefined)
        ? (saveData.last_30_sales_start / 1000)
        : ''
    state.sale2 = (saveData.last_30_sales_end / 1000) || ''
    state.review1 = saveData.review_num_start || ''
    state.review2 = saveData.review_num_end || ''
    state.tag = saveData.tag_keyword_like || ''
    state.inventory = saveData.has_inventory !== undefined ? saveData.has_inventory : ''
    state.advertise = saveData.has_ads !== undefined ? saveData.has_ads : ''
    state.jancode = saveData.jan || ''
  } catch (error) {
    console.error('updateCondition エラー:', error)
  }
}

// SaveLoadResetCondition からの emit
const saveCondition =  async (name, description, categoryName) => {
  try {
    const saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
    const storeCalculation = store.state.example.calculation[state.market] || ''

    state.saveDatas = await saveSearchItemCondition(
      name,
      description,
      params.value,
      saveDatas,
      storeCalculation,
      categoryName
    )
    await syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
  } catch (error) {
    console.error('saveCondition エラー:', error)
  }
}

// SaveLoadResetCondition からの emit
const updateSaveData = (newData) => {
  state.saveDatas = newData
  syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
}

// SaveLoadResetCondition からの emit
const deleteSaveData = async (index) => {
  try {
    if (index === null) {
      return
    }
    state.saveDatas.splice(index, 1)
    await syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
  } catch (error) {
    console.error('deleteSaveData エラー:', error)
  }
}

// SaveLoadResetCondition からの emit
const loadSaveData = async (index) => {
  try {
    if (!state.saveDatas[index]) {
      console.warn('loadSaveData: 無効な index が指定されました:', index)
      return
    }

    const checkedData = await validateInvalidPropertiesUtil(state.saveDatas[index].saveData)
    updateCondition(checkedData)
    const calculation = state.saveDatas[index].saveData.storeCalculation
    emit('updateCalculation', calculation)
  } catch (error) {
    console.error('loadSaveData エラー:', error)
  }
}

// life cycle
onMounted(async () => {
  await checkAndSetInitialData()
  state.saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
  state.breadCrumb = [
    {title: $t('$searchItem')}
  ]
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
        :model="state.ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-row :gutter="0">
          <el-col :span="14">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                v-if="state.showCategory"
                :cidPath="state.cidPath"
                type="all"
                @callback="getCategory"
                @getCategoryTitles="getCategoryTitles"
                ref="categoryCascadeRef"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="hasJANController">
            <el-form-item :label="$t('$jancode')">
              <NInput
                v-model="state.jancode"
                name="jancode"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$shopName')">
              <el-input
                v-model="state.shopName"
                name="shopName"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$shopNameExcludeKeyword')">
              <el-input
                v-model="state.shopNameExcludeKeyword"
                name="shopNameExcludeKeyword"
              ></el-input>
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

        <el-row :gutter="0" class="q-mb-sm">
          <!-- 左列 -->
          <el-col :span="14">
            <el-form-item :label="$t('$priceRange')" prop="price">
              <NInput
                v-model="state.price1"
                @input="formatterNum('price1')"
                name="price1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.price2"
                @input="formatterNum('price2')"
                name="price2"
              ></NInput>
            </el-form-item>
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="state.sale1"
                @input="formatterNum('sale1')"
                name="sale1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.sale2"
                @input="formatterNum('sale2')"
                name="sale2"
              />
            </el-form-item>

            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="state.review1"
                @input="formatterNum('review1')"
                name="review1"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.review2"
                @input="formatterNum('review2')"
                name="review2"
              />
            </el-form-item>
          </el-col>
          <!-- 右列 -->
          <el-col :span="10">
            <el-form-item v-if="market === 'rakuten'">
              <template #label>
                {{ $t('$tag') }}
                <Tooltip :msg="$t('$tagDescription')" />
              </template>
              <NInput
                v-model="state.tag"
                name="tag"
              />
            </el-form-item>

            <el-form-item v-if="statSimple">
              <template #label>
                {{ $t('$inventory') }}
                <Tooltip :msg="$t('$itemTooltipRakuten2')" />
              </template>
              <NSelect
                v-model="state.inventory"
                :dataList="state.inventoryList"
                class="small"
                name="inventory"
              />
            </el-form-item>

            <el-form-item :label="$t('$advertise')">
              <NSelect
                v-model="state.advertise"
                :dataList="state.advertiseList"
                name="advertise"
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
                id="rakuten_yahoo"
                type="default"
                class="row justify-center"
                colorType="green"
                @click.stop="(debouncedSubmitForm(1))"
              >
                <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
                {{ $t('$searchItem') }}
              </NButton>
            </div>
          </el-col>
          <el-col :span="10"></el-col>
        </el-row>
      </el-form>
    </div>
    <template #extra-button>
      <SaveLoadResetCondition
        v-if="state.isSearchItem"
        :saveDatas="state.saveDatas"
        :categoryTitles="state.categoryTitles"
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
  margin-bottom: 15px;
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
