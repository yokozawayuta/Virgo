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
            @change="onChangeLv1Selector"
          ></NSelect>
          <NSelect
            v-if="isShowLv2"
            v-model="categoryLv2"
            :dataList="categoryListLv2"
            @change="onChangeLv2Selector"
          ></NSelect>
          <NSelect
            v-if="isShowLv3"
            v-model="categoryLv3"
            :dataList="categoryListLv3"
            @change="onChangeLv3Selector"
          ></NSelect>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-sm items-center">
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
          <NInput
            v-model="itemIncludeKeyword"
            class="userInput"
            @focus="handleValidate(itemIncludeKeyword)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
        </el-col>
        <el-col :span="4">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="itemExcludeKeyword"
            class="userInput"
            @focus="handleValidate(itemExcludeKeyword)"
            :style="`width:${formSize * 1}px`"
          ></NInput>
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="price2"
            class="userInput"
            @focus="handleValidate(price2)"
            :style="`width:${formSize * 1}px`"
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="sale2"
            class="userInput"
            @focus="handleValidate(sale2)"
            :style="`width:${formSize * 1}px`"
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="review2"
            class="userInput"
            @focus="handleValidate(review2)"
            :style="`width:${formSize * 1}px`"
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="reviewRate2"
            class="userInput"
            @focus="handleValidate(reviewRate2)"
            :style="`width:${formSize * 1}px`"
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="shopCount2"
            class="userInput"
            @focus="handleValidate(shopCount2)"
            :style="`width:${formSize * 1}px`"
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="shopFbaCount2"
            class="userInput"
            @focus="handleValidate(shopFbaCount2)"
            :style="`width:${formSize * 1}px`"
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
            ></NSelect>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="10" class="q-mb-sm items-center">
        <el-col :span="24">
          <NButton
            id="amazon"
            type="default"
            class="row justify-center"
            colorType="green"
            @click.stop="search"
          >
            {{ $t('$searchItem') }}
          </NButton>
        </el-col>
      </el-row>
    </div>
  </ConditionFrame>
</template>

<script>
import { defineComponent, inject, reactive, toRefs, computed } from 'vue'
import { getChildrenList } from 'src/api/genre.js'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { $t } from 'boot/i18n.js'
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
  injects: ['showDialog', 'checkedName', 'formSize', 'searchParams'],
  setup(_, { emit }) {
    const router = useRouter()
    const state = reactive({
      categoryLv1: '',
      categoryListLv1: [{ label: 'ALL', value: '' }],
      categoryLv2: '',
      categoryListLv2: [{ label: 'ALL', value: '' }],
      categoryLv3: '',
      categoryListLv3: [{ label: 'ALL', value: '' }],
      selectedCategory: '',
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
      market: router.currentRoute.value.query?.Cpage || 'rakuten',
      injectSearchParams: inject('searchParams'),
      isShowLv2: false,
      isShowLv3: false,
      defaultSelectorValue: { label: 'ALL', value: '' },
      formSize: inject('formSize')
    })

    const params = computed(() => {
      return {
        market: state.market,
        cid_path: state.selectedCategory,
        jan: state.jancode,
        asin: state.asin,
        tag_keyword_like: state.brand,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: minNumber(state.price1),
        price_end: maxNumber(state.price2),
        last_30_sales_start: minNumber(state.sale1 * 1000),
        last_30_sales_end: maxNumber(state.sale2 * 1000),
        review_num_start: minNumber(state.review1),
        review_num_end: maxNumber(state.review2),
        review_rate_start: minNumber(state.reviewRate1 * 100),
        review_rate_end: maxNumber(state.reviewRate2 * 100),
        shop_count_start: minNumber(state.shopCount1),
        shop_count_end: maxNumber(state.shopCount2),
        shop_fba_count_start: minNumber(state.shopFbaCount1),
        shop_fba_count_end: maxNumber(state.shopFbaCount2),
        // FIXME: checkbox is not work
        amazon_self:
          state.excludeAmazonRetail === '' ? null : state.excludeAmazonRetail,
        dl_type: '' // ["xls", "csv"]
      }
    })

    const search = () => {
      state.injectSearchParams = params.value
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

    function handleValidate($event) {
      // console.log($event)
    }
    const AMAZONTREE = 'amazontree'
    const getGenre = (market, cid, level) => {
      const genreParams = {
        market: AMAZONTREE,
        product_type: 'pro',
        cid_path: ''
      }
      genreParams.cid_path = cid
      getChildrenList(genreParams)
        .then((res) => {
          const children = res.data.data.children
          const selectorArray = [{ label: 'ALL', value: '' }]
          Object.keys(children).forEach((key) => {
            selectorArray.push({
              label: children[key].title,
              value: children[key].cid_path
            })
          })
          if (level === 'lv1') {
            state.categoryListLv1 = selectorArray
          } else if (level === 'lv2') {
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
              return a.label.length - b.label.length
            })
            state.categoryListLv2 = selectorArray
          } else {
            state.categoryListLv3 = selectorArray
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

    const onChangeLv1Selector = () => {
      if (state.categoryLv1 === '') {
        state.isShowLv2 = false
      } else {
        state.isShowLv2 = true
        getGenre(AMAZONTREE, state.categoryLv1, 'lv2')
      }
      state.isShowLv3 = false
      state.categoryLv2 = state.defaultSelectorValue
      state.categoryLv3 = state.defaultSelectorValue
      state.selectedCategory = state.categoryLv1
    }
    const onChangeLv2Selector = () => {
      if (state.categoryLv2 === '') {
        state.isShowLv3 = false
        state.selectedCategory = state.categoryLv1
      } else {
        state.isShowLv3 = true
        getGenre(AMAZONTREE, state.categoryLv2, 'lv3')
        state.selectedCategory = state.categoryLv2
      }
      state.categoryLv3 = state.defaultSelectorValue
    }
    const onChangeLv3Selector = () => {
      if (state.categoryLv3 === '') {
        state.selectedCategory = state.categoryLv2
      } else {
        state.selectedCategory = state.categoryLv3
      }
    }

    return {
      params,
      search,
      onChangeLv1Selector,
      onChangeLv2Selector,
      onChangeLv3Selector,
      handleValidate,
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
