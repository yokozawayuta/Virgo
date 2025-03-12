
<script setup>
import { ref, inject, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { debounce } from 'lodash'

import { getChildrenList } from '@/api/genre.js'
import { $t } from '@/boot/i18n'
import { ConditionFrame, NButton, NInput, Tooltip } from '@/components/'
import CategoryCascade from '@/components/CategoryCascade.vue'
import { NSelect } from '@/components/form/'
import { getLocal } from '@/pages/shop/list/compare/compare'
import store from '@/store/index.js'

const emit = defineEmits(['search'])

const router = useRouter()
const route = useRoute()

const state = reactive({
  showCategory: false,
  jancode: '',
  shopName: route?.query?.shop_title || '',
  shopNameExcludeKeyword: '',
  itemIncludeKeyword: '',
  itemExcludeKeyword: '',
  price_start: '',
  price_end: '',
  tag: '',
  last_30_sales_start: '',
  last_30_sales_end: '',
  inventory: '',
  inventoryList: [
    { label: $t('$uiTextNone'), value: '' },
    { label: $t('$yes'), value: 1 },
    { label: $t('$no'), value: 0 }
  ],
  review_start: '',
  review_end: '',
  advertise: '',
  advertiseList: [
    { label: $t('$uiTextNone'), value: '' },
    { label: $t('$yes'), value: 1 },
    { label: $t('$no'), value: 0 }
  ],
  ruleForm: {
    price_start: '',
    price_end: '',
    last_30_sales_start: '',
    last_30_sales_end: '',
    review_start: '',
    review_end: ''
  },
  market: route.query?.Cpage || 'rakuten',
  injectSearchParams: inject('searchParams'),
  formSize: inject('formSize'),
  cidPath: '',
  curPage: 1,
  isSearchItem: route.path.includes('/item/search'),
  saveDatas: [],
})

const formRef = ref(null)

const geneValidatePass = (type) => {
  return (rule, value, callback) => {
    const start = state.ruleForm[`${type}_start`]
    const end = state.ruleForm[`${type}_end`]
    if (start !== '' && end !== '') {
      if (Number(start) > Number(end)) {
        callback(new Error($t('$shop_search_24')))
      }
    }
    callback()
  }
}

const rules = computed(() => ({
  last_30_sales: [{ validator: geneValidatePass('last_30_sales'), trigger: 'blur' }],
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
    price_start: state.price_start,
    price_end: state.price_end,
    last_30_sales_start: state.last_30_sales_start ? state.last_30_sales_start * 1000 : '',
    last_30_sales_end: state.last_30_sales_end ? state.last_30_sales_end * 1000 : '',
    review_num_start: state.review_start,
    review_num_end: state.review_end,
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
    price_start: '',
    price_end: '',
    sales_start: '',
    sales_end: '',
    review_start: '',
    review_end: '',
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
  state.price_start = obj.price_start || ''
  state.price_end = obj.price_end || ''
  state.sale_start = obj.last_30_sales_start ? parseInt(obj.last_30_sales_start / 1000) + '' : ''
  state.sale_end = obj.last_30_sales_end ? parseInt(obj.last_30_sales_end / 1000) + '' : ''
  state.review_start = obj.review_num_start || ''
  state.review_end = obj.review_num_end || ''
  state.inventory = obj.has_inventory || ''
  state.advertise = obj.has_ads || ''
  state.jancode = obj.jan
  state.tag = obj.tag_keyword_like
  state.curPage = obj.curPage
}

// life cycle
onMounted(async () => {
  await checkAndSetInitialData()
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
                v-model="state.price_start"
                @input="formatterNum('price_start')"
                name="price_start"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.price_end"
                @input="formatterNum('price_end')"
                name="price_end"
              ></NInput>
            </el-form-item>
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="state.sales_start"
                @input="formatterNum('sales_start')"
                name="sales_start"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.sales_end"
                @input="formatterNum('sales_end')"
                name="sales_end"
              />
            </el-form-item>

            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="state.review_start"
                @input="formatterNum('review_start')"
                name="review_start"
              />
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="state.review_end"
                @input="formatterNum('review_end')"
                name="review_end"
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
