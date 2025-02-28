<template>
  <ConditionFrame>
    <div>
      <el-form
        label-width="210px"
        label-position="left"
        :model="ruleForm"
        :rules="rules"
        ref="formRef"
      >
        <el-row :gutter="0">
          <el-col :span="14">
            <el-form-item :label="$t('$category')">
              <CategoryCascade
                v-if="showCategory"
                :cidPath="cidPath"
                type="all"
                @callback="getCategory"
                @getCategoryTitles="getCategoryTitles"
                ref="categoryCascade"
              />
            </el-form-item>
          </el-col>
          <el-col :span="10" v-if="hasJANController">
            <el-form-item :label="$t('$jancode')">
              <NInput v-model="jancode" name="jancode"></NInput>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$shopName')">
              <el-input v-model="shopName" name="shopName"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$shopNameExcludeKeyword')">
              <el-input
                v-model="shopNameExcludeKeyword"
                name="shopNameExcludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="0" class="q-mb-sm items-center">
          <el-col :span="14">
            <el-form-item :label="$t('$itemIncludeKeyword')">
              <el-input
                v-model="itemIncludeKeyword"
                name="itemIncludeKeyword"
              ></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="10">
            <el-form-item :label="$t('$itemExcludeKeyword')">
              <el-input
                v-model="itemExcludeKeyword"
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
                v-model="price1"
                @input="formatterNum('price1')"
                name="price1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="price2"
                @input="formatterNum('price2')"
                name="price2"
              ></NInput>
            </el-form-item>
            <el-form-item :label="$t('$lastSaleAll30')" prop="sales">
              <NInput
                v-model="sale1"
                @input="formatterNum('sale1')"
                name="sale1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="sale2"
                @input="formatterNum('sale2')"
                name="sale2"
              ></NInput>
            </el-form-item>

            <el-form-item :label="$t('$reviewNum2')" prop="review">
              <NInput
                v-model="review1"
                @input="formatterNum('review1')"
                name="review1"
              ></NInput>
              <span class="q-ml-xs q-mr-xs">〜</span>
              <NInput
                v-model="review2"
                @input="formatterNum('review2')"
                name="review2"
              ></NInput>
            </el-form-item>
          </el-col>
          <!-- 右列 -->
          <el-col :span="10">
            <el-form-item v-if="market === 'rakuten'">
              <template #label>
                {{ $t('$tag') }}
                <Tooltip :msg="$t('$tagDescription')" />
              </template>
              <NInput v-model="tag" name="tag"></NInput>
            </el-form-item>

            <el-form-item v-if="statSimple">
              <template #label>
                {{ $t('$inventory') }}
                <Tooltip :msg="$t('$itemTooltipRakuten2')" />
              </template>
              <NSelect
                v-model="inventory"
                :dataList="inventoryList"
                class="small"
                name="inventory"
              ></NSelect>
            </el-form-item>

            <el-form-item :label="$t('$advertise')">
              <NSelect
                v-model="advertise"
                :dataList="advertiseList"
                name="advertise"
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
                id="rakuten_yahoo"
                type="default"
                class="row justify-center"
                colorType="green"
                @click.stop="submitForm(1)"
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
        v-if="isSearchItem"
        :saveDatas="saveDatas"
        :categoryTitles="categoryTitles"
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

<script>
import {
  defineComponent,
  inject,
  reactive,
  toRefs,
  computed,
  onMounted,
  nextTick
} from 'vue'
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
import {
  saveSearchItemCondition,
  syncSearchItemConditionLocalStorage,
  loadSearchItemFromLocalStorage,
  validateInvalidPropertiesUtil,
  updateSearchConditionUtil,
} from '@/util/'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    NInput,
    NSelect,
    Tooltip,
    CategoryCascade,
    SaveLoadResetCondition
  },
  emits: ['search', 'updateCalculation'],
  injects: ['showDialog', 'checkedName', 'formSize'],
  setup(_, { emit }) {
    const router = useRouter()
    const route = useRoute()

    // reactive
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
      //
      market: route.query?.Cpage || 'rakuten',
      injectSearchParams: inject('searchParams'),
      formSize: inject('formSize'),
      formRef: null,
      cidPath: '',
      curPage: 1,
      //
      isSearchItem: route.path.includes('/item/search'),
      saveDatas: [],
      categoryTitles: '',
      categoryCascade: {}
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

    const rules = reactive({
      sales: [{ validator: geneValidatePass('sale', state), trigger: 'blur' }],
      price: [{ validator: geneValidatePass('price', state), trigger: 'blur' }],
      review: [{ validator: geneValidatePass('review', state), trigger: 'blur' }]
    })

    // computed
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

    // stat(Old) or statSimple(New)
    const statSimple = computed(() =>
      store.getters['example/getAllAuth']('StatSimple')
    )

    // JANCODE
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

    // variables
    const localStorageKey = state.market + 'ItemSearchCondition'

    // methods
    function reset() {
      state.showCategory = false
      state.cidPath = ''
      state.shopName = ''
      state.shopNameExcludeKeyword = ''
      state.itemIncludeKeyword = ''
      state.itemExcludeKeyword = ''
      state.price1 = ''
      state.price2 = ''
      state.sale1 = ''
      state.sale2 = ''
      state.review1 = ''
      state.review2 = ''
      state.tag = ''
      state.inventory = ''
      state.advertise = ''
      state.jancode = ''

      localStorage.removeItem(localStorageKey)
      nextTick(() => {
        state.showCategory = true
      })
    }

    const getCategory = (category, flag) => {
      state.cidPath = category
    }

    const submitForm = debounce(async (Page) => {
      params.value.curPage = Page
      if (state.formRef) {
        try {
          await state.formRef.validate()
          localStorage.setItem(localStorageKey, JSON.stringify(params.value))
          state.injectSearchParams = params.value
          emit('search')
        } catch (error) {}
      }
    }, 500)

    // 正しい カテゴリID かどうか確認する
    const checkCidPath = async (params, cidPath) => {
      if (!cidPath || cidPath === '') {
        return true;
      }
      const res = await getChildrenList(params)
      if (res.data.code === 20000) {
        const result = res.data.data.children.filter((item) =>
          item.status.type === 0 && cidPath.indexOf(item.cid_path) > -1
        )
        return result.length > 0;
      } else {
        return false;
      }
    }

    // 非数値文字を削除し、数値のみの文字列に変換します。
    const formatterNum = (key) => {
      state[key] = (state[key] + '').replace(/\D/g, '')
    }

    // 初期データのセットアップと cidPath チェック
    async function checkAndSetInitialData() {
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
      submitForm(state.curPage)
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
    const updateCondition = (saveData) => {
      const searchCondition = updateSearchConditionUtil(params.value, saveData)
      if (searchCondition.cid_path) {
        state.categoryCascade.initFormsByLocalStorage(searchCondition.cid_path)
      } else {
        state.cidPath ={}
        state.categoryCascade.init(true)
      }
      state.cidPath = saveData.cid_path || ''
      state.shopName = saveData.shop_keyword_like || ''
      state.shopNameExcludeKeyword = saveData.shop_keyword_cut || ''
      state.itemIncludeKeyword = saveData.item_keyword_like || ''
      state.itemExcludeKeyword = saveData.item_keyword_cut || ''
      state.price1 = saveData.price_start || ''
      state.price2 = saveData.price_end || ''
      state.sale1 = (saveData.last_30_sales_start / 1000) || ''
      state.sale2 = (saveData.last_30_sales_end / 1000) || ''
      state.review1 = saveData.review_num_start || ''
      state.review2 = saveData.review_num_end || ''
      state.tag = saveData.tag_keyword_like || ''
      state.inventory = saveData.has_inventory !== undefined ? saveData.has_inventory : ''
      state.advertise = saveData.has_ads !== undefined ? saveData.has_ads : ''
      state.jancode = saveData.jan || ''
    }

    // SaveLoadResetCondition からの emit
    const saveCondition = (name, description, categoryName) => {
      const saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
      const storeCalculation = store.state.example.calculation[state.market] || ''

      state.saveDatas = saveSearchItemCondition(
        name,
        description,
        params.value,
        saveDatas,
        storeCalculation,
        categoryName
      )
      syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
    }

    // SaveLoadResetCondition からの emit
    const updateSaveData = (newData) => {
      state.saveDatas = newData
      syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
    }

    // SaveLoadResetCondition からの emit
    const deleteSaveData = (index) => {
      if (index === null) {
        return
      }
      state.saveDatas.splice(index, 1)
      syncSearchItemConditionLocalStorage(state.saveDatas, state.market)
    }

    // SaveLoadResetCondition からの emit
    const loadSaveData = (index) => {
      const checkedData = validateInvalidPropertiesUtil(state.saveDatas[index].saveData)
      updateCondition(checkedData)
      const calculation = state.saveDatas[index].saveData.storeCalculation
      emit('updateCalculation', calculation)
    }

    // life cycle
    onMounted(async () => {
      await checkAndSetInitialData()
      state.saveDatas = loadSearchItemFromLocalStorage(state.market) ?? []
      state.breadCrumb = [
        {title: $t('$searchItem')}
      ]
    })

    return {
      hasJANController,
      statSimple,
      formatterNum,
      getCategory,
      ...toRefs(state),
      rules,
      submitForm,
      reset,
      saveCondition,
      updateCondition,
      updateSaveData,
      deleteSaveData,
      loadSaveData,
      params,
      getCategoryTitles
    }
  }
})
</script>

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
