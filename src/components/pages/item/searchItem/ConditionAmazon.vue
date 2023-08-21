<template>
  <ConditionFrame>
    <div>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$category') }}
          </span>
        </el-col>
        <el-col :span="11" class="row justify-start">
          <NSelect
            v-model="categoryLv1"
            :dataList="categoryListLv1"
            @change="onChangeLv1Selector('selector')"
            name="categoryLv1"
          ></NSelect>
          <NSelect
            v-if="isShowLv2"
            v-model="categoryLv2"
            :dataList="categoryListLv2"
            @change="onChangeLv2Selector('selector')"
            name="categoryLv2"
          ></NSelect>
          <NSelect
            v-if="isShowLv3"
            v-model="categoryLv3"
            :dataList="categoryListLv3"
            @change="onChangeLv3Selector('selector')"
            name="categoryLv3"
          ></NSelect>
          <NSelect
            v-if="isShowLv4"
            v-model="categoryLv4"
            :dataList="categoryListLv4"
            @change="onChangeLv4Selector('selector')"
            name="categoryLv4"
          ></NSelect>
          <NSelect
            v-if="isShowLv5"
            v-model="categoryLv5"
            :dataList="categoryListLv5"
            @change="onChangeLv5Selector('selector')"
            name="categoryLv5"
          ></NSelect>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-sm items-center" v-if="hasJANController">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$jancode') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="jancode"
            class="userInput"
            @focus="handleValidate(jancode)"
            :style="`width:${formSize * 1}px`"
            name="jancode"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$asin') }}
          </span>
        </el-col>
        <el-col :span="11">
          <NInput
            v-model="asin"
            class="userInput"
            @focus="handleValidate(asin)"
            :style="`width:${formSize * 1}px`"
            name="asin"
          ></NInput>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$brand') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="brand"
            class="userInput"
            @focus="handleValidate(brand)"
            :style="`width:${formSize * 1}px`"
            name="brand"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemIncludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="11">
          <div class="n-input-wrapper">
            <el-input
              v-model="itemIncludeKeyword"
              name="itemIncludeKeyword"
              @focus="handleValidate(itemIncludeKeyword)"
              :style="`width:${formSize * 1}px`"
            ></el-input>
          </div>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <div class="n-input-wrapper">
            <el-input
              v-model="itemExcludeKeyword"
              name="itemExcludeKeyword"
              @focus="handleValidate(itemExcludeKeyword)"
              :style="`width:${formSize * 1}px`"
            ></el-input>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$priceRange') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="price1"
            class="userInput"
            @focus="handleValidate(price1)"
            :style="`width:${formSize * 1}px`"
            name="price1"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="price2"
            class="userInput"
            @focus="handleValidate(price2)"
            :style="`width:${formSize * 1}px`"
            name="price2"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$lastSaleAll30') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="sale1"
            class="userInput"
            @focus="handleValidate(sale1)"
            :style="`width:${formSize * 1}px`"
            name="sale1"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="sale2"
            class="userInput"
            @focus="handleValidate(sale2)"
            :style="`width:${formSize * 1}px`"
            name="sale2"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$reviewNum2') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="review1"
            class="userInput"
            @focus="handleValidate(review1)"
            :style="`width:${formSize * 1}px`"
            name="review1"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="review2"
            class="userInput"
            @focus="handleValidate(review2)"
            :style="`width:${formSize * 1}px`"
            name="review2"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$evaluation') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="reviewRate1"
            class="userInput"
            @focus="handleValidate(reviewRate1)"
            :style="`width:${formSize * 1}px`"
            name="reviewRate1"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="reviewRate2"
            class="userInput"
            @focus="handleValidate(reviewRate2)"
            :style="`width:${formSize * 1}px`"
            name="reviewRate2"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$visitors') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="shopCount1"
            class="userInput"
            @focus="handleValidate(shopCount1)"
            :style="`width:${formSize * 1}px`"
            name="shopCount1"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="shopCount2"
            class="userInput"
            @focus="handleValidate(shopCount2)"
            :style="`width:${formSize * 1}px`"
            name="shopCount2"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$fba') + $t('$visitors') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <NInput
            v-model="shopFbaCount1"
            class="userInput"
            @focus="handleValidate(shopFbaCount1)"
            :style="`width:${formSize * 1}px`"
            name="shopFbaCount1"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">〜</span>
          <NInput
            v-model="shopFbaCount2"
            class="userInput"
            @focus="handleValidate(shopFbaCount2)"
            :style="`width:${formSize * 1}px`"
            name="shopFbaCount2"
          ></NInput>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$excludeAmazonRetail') }}
          </span>
        </el-col>
        <el-col :span="11" class="row items-center">
          <div class="small">
            <NSelect
              v-model="excludeAmazonRetail"
              :dataList="excludeAmazonRetailList"
              name="excludeAmazonRetail"
            ></NSelect>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="10" class="q-mb-sm items-center">
        <el-col :span="11"></el-col>
        <el-col :span="2">
          <NButton
            id="amazon"
            type="default"
            class="row justify-center"
            colorType="green"
            @click.stop="search"
          >
            <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
            {{ $t('$searchItem') }}
          </NButton>
        </el-col>
        <el-col :span="11"></el-col>
      </el-row>
    </div>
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
import { useRoute } from 'vue-router'

import { $t } from 'boot/i18n.js'
import { ElMessage } from 'element-plus'

import {
  getChildrenList
  // , getAllList
} from 'src/api/genre.js'
import store from 'src/store/index.js'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import NInput from 'src/components/NInput'
import NSelect from 'src/components/form/NSelect.vue'
export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NSelect,
    NButton,
    NInput
  },
  emits: ['searchAmazon'],
  injects: ['showDialog', 'checkedName', 'formSize', 'searchParams'],
  setup(_, { emit }) {
    const route = useRoute()
    const state = reactive({
      categoryLv1: '',
      categoryListLv1: [{ label: 'ALL', value: '', is_parent: 0 }],
      categoryLv2: '',
      categoryListLv2: [{ label: 'ALL', value: '', is_parent: 0 }],
      categoryLv3: '',
      categoryListLv3: [{ label: 'ALL', value: '', is_parent: 0 }],
      categoryLv4: '',
      categoryListLv4: [{ label: 'ALL', value: '', is_parent: 0 }],
      categoryLv5: '',
      categoryListLv5: [{ label: 'ALL', value: '', is_parent: 0 }],
      jancode: '',
      asin: '',
      brand: '',
      itemIncludeKeyword: '',
      itemExcludeKeyword: '',
      price1: null,
      price2: null,
      sale1: null,
      sale2: null,
      review1: null,
      review2: null,
      reviewRate1: null,
      reviewRate2: null,
      shopCount1: null,
      shopCount2: null,
      shopFbaCount1: null,
      shopFbaCount2: null,
      excludeAmazonRetail: '',
      excludeAmazonRetailList: [
        { label: '指定なし', value: '' },
        { label: '直販のみ', value: 1 },
        { label: '直販以外', value: 0 }
      ],
      market: route.query?.Cpage || 'rakuten',
      injectSearchParams: inject('searchParams'),
      isShowLv2: false,
      isShowLv3: false,
      isShowLv4: false,
      isShowLv5: false,
      defaultSelectorValue: { label: 'ALL', value: '', is_parent: 0 },
      formSize: inject('formSize'),
      cidPath: route.query.cid_path
        ? decodeURIComponent(route.query.cid_path)
        : '',
      conditionLoading: false
    })

    const params = computed(() => {
      return {
        market: state.market,
        cid_path: state.cidPath,
        jan: state.jancode,
        asin: state.asin,
        tag_keyword_like: state.brand,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: minNumber(state.price1),
        price_end: maxNumber(state.price2),
        last_30_sales_start: minNumberThousand(state.sale1),
        last_30_sales_end: maxNumberThousand(state.sale2),
        review_num_start: minNumber(state.review1),
        review_num_end: maxNumber(state.review2),
        review_rate_start: minNumberHundred(state.reviewRate1),
        review_rate_end: maxNumberHundred(state.reviewRate2),
        shop_count_start: minNumber(state.shopCount1),
        shop_count_end: maxNumber(state.shopCount2),
        shop_fba_count_start: minNumber(state.shopFbaCount1),
        shop_fba_count_end: maxNumber(state.shopFbaCount2),
        amazon_self:
          state.excludeAmazonRetail === '' ? null : state.excludeAmazonRetail,
        dl_type: '' // ["xls", "csv"]
      }
    })

    const search = () => {
      state.injectSearchParams = params.value
      emit('searchAmazon')
    }

    const minNumberHundred = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val * 100)
      } else {
        return Number(0)
      }
    }

    const maxNumberHundred = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val * 100)
      } else {
        return Number(999999999)
      }
    }

    const minNumberThousand = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val * 1000)
      } else {
        return Number(0)
      }
    }

    const maxNumberThousand = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val * 1000)
      } else {
        return Number(999999999)
      }
    }

    const minNumber = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val)
      } else {
        return Number(0)
      }
    }

    const maxNumber = (val) => {
      if (val === null) {
        return null
      } else if (val !== '') {
        return Number(val)
      } else {
        return Number(999999999)
      }
    }

    const handleValidate = ($event) => {
      //
    }
    const AMAZONTREE = 'amazontree'

    const getGenre = (_, cid, level) => {
      const genreParams = {
        market: AMAZONTREE,
        product_type: 'all',
        cid_path: ''
      }
      genreParams.cid_path = cid
      getChildrenList(genreParams)
        .then((res) => {
          const children = res.data.data.children
          const selectorArray = [{ label: 'ALL', value: '', is_parent: 0 }]
          Object.keys(children).forEach((key) => {
            if (children[key]?.status?.type === 0) {
              selectorArray.push({
                label: children[key].title,
                value: children[key].cid_path,
                is_parent: children[key].is_parent
              })
            }
          })
          if (level === 'lv1') {
            state.categoryListLv1 = selectorArray
          } else if (level === 'lv2') {
            // long name on the back
            selectorArray.sort((a, b) => {
              if (a.label === 'ALL' && b.label === 'ALL') {
                return 0
              }
              if (a.label === 'ALL') {
                return -1
              }
              if (b.label === 'ALL') {
                return 1
              }
              if (a.label.length !== b.label.length) {
                return a.label.length - b.label.length // length
              } else {
                return a.label.localeCompare(b.label) // ABCD sort
              }
            })

            state.categoryListLv2 = selectorArray
          } else if (level === 'lv3') {
            state.categoryListLv3 = selectorArray
          } else if (level === 'lv4') {
            state.categoryListLv4 = selectorArray
          } else {
            state.categoryListLv5 = selectorArray
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    // init
    getGenre(AMAZONTREE, '', 'lv1')

    const reset = (from, to) => {
      for (let i = from; i <= to; i++) {
        state['isShowLv' + i] = false
        state['categoryLv' + i] = state.defaultSelectorValue
      }
    }

    const onChangeLv1Selector = (type) => {
      if (state.categoryLv1 === '') {
        state.isShowLv2 = false
        state.cidPath = state.categoryLv1
      } else {
        const findArray = state.categoryListLv1.find(
          (item) => item.value === state.categoryLv1
        )
        if (findArray?.is_parent) {
          state.isShowLv2 = true
        }
        state.cidPath = state.categoryLv1
        getGenre(AMAZONTREE, state.categoryLv1, 'lv2')
      }
      if (type === 'selector') {
        state.categoryLv2 = state.defaultSelectorValue
        reset(3, 5)
      }
    }

    const setSelector = (b) => {
      const a = b - 1
      const c = b + 1
      if (state['categoryLv' + b] === '') {
        state['isShowLv' + c] = false
        state.cidPath = state['categoryLv' + a]
      } else {
        const findArray = state['categoryListLv' + b].find(
          (item) => item.value === state['categoryLv' + b]
        )
        if (findArray?.is_parent) {
          state['isShowLv' + c] = true
        }
        state.cidPath = state['categoryLv' + b]
        getGenre(AMAZONTREE, state['categoryLv' + b], 'lv' + c)
      }
    }

    const onChangeLv2Selector = (type) => {
      setSelector(2)
      if (type === 'selector') {
        state.categoryLv3 = state.defaultSelectorValue
        reset(4, 5)
      }
    }
    const onChangeLv3Selector = (type) => {
      setSelector(3)
      if (type === 'selector') {
        state.categoryLv4 = state.defaultSelectorValue
        reset(5, 5)
      }
    }
    const onChangeLv4Selector = (type) => {
      if (type === 'selector') {
        setSelector(4)
      }
    }
    const onChangeLv5Selector = () => {
      if (state.categoryLv5 === '') {
        state.cidPath = state.categoryLv4
      } else {
        state.cidPath = state.categoryLv5
      }
    }

    const asin = route?.query?.asin
    if (asin) {
      state.asin = asin
    }

    // JANCODE
    const hasJANController = computed(() => {
      let result
      if (state.market === 'rakuten') {
        result = store.getters['example/getAllAuthPro']('DLFileHasJan')
      } else if (state.market === 'yahoo') {
        result = store.getters['example/getAllAuthPro']('YahooDLFileHasJan')
      } else {
        result = store.getters['example/getAllAuthPro']('AmazonDLFileHasJan')
      }
      return result
    })

    const showGenreForms = (num) => {
      state.isShowLv2 = num >= 3
      state.isShowLv3 = num >= 4
      state.isShowLv4 = num >= 5
      state.isShowLv5 = num >= 6
    }

    const countAtMark = (cid) => {
      const count = (cid.match(/@/g) || []).length
      return count
    }

    const checkCidFormat = (str) => {
      let countHash = 0
      let countAt = 0
      for (let i = 0; i < str.length; i++) {
        if (str[i] === '#') {
          countHash++
        } else if (str[i] === '@') {
          countAt++
        }
      }
      if (countHash === countAt && str[str.length - 1] === '@') {
        return true
      } else {
        return false
      }
    }

    const checkEncoded = (code) => {
      const regex = /[@:]/
      if (regex.test(code)) {
        return code
      } else {
        return decodeURIComponent(code)
      }
    }

    const initGenre = (cid) => {
      if (!checkCidFormat(cid)) {
        return
      }
      const count = countAtMark(cid)
      showGenreForms(count)
      nextTick(() => {
        const split = cid.split('@')
        const selectors = [
          onChangeLv1Selector,
          onChangeLv2Selector,
          onChangeLv3Selector,
          onChangeLv4Selector,
          onChangeLv5Selector
        ]
        selectors.forEach((item, index) => {
          if (count > index) {
            if (index !== count - 1) {
              state[`categoryLv${index + 1}`] =
                split.slice(0, index + 2).join('@') + '@'
            } else {
              state[`categoryLv${index + 1}`] = split
                .slice(0, index + 2)
                .join('@')
            }
            setTimeout(() => {
              item('init')
            })
          }
        })
      })
    }

    onMounted(() => {
      if (route?.query?.asin) {
        search()
      }
      if (route.query?.cid_path) {
        initGenre(checkEncoded(route.query.cid_path))
      }
    })

    return {
      params,
      search,
      onChangeLv1Selector,
      onChangeLv2Selector,
      onChangeLv3Selector,
      onChangeLv4Selector,
      onChangeLv5Selector,
      handleValidate,
      hasJANController,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
:deep(.el-select .el-input) {
  width: auto;
}

:deep(.el-input) {
  width: 180px;
}

.small {
  width: 100px;
}
</style>
