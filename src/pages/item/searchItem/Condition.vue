<template>
  <ConditionFrame>
    <div>
      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$category') }}
          </span>
        </el-col>
        <el-col :span="10" class="row justify-start">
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
        <el-col :span="4" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$jancode') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="jancode"
            class="userInput"
            @focus="handleValidate(jancode)"
            @keyup="update"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopName') }}
          </span>
        </el-col>
        <el-col :span="8">
          <NInput
            v-model="shopName"
            class="userInput"
            @focus="handleValidate(shopName)"
            @keyup="update"
          ></NInput>
        </el-col>
        <el-col :span="6" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$shopNameExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="shopNameExcludeKeyword"
            class="userInput"
            @focus="handleValidate(shopNameExcludeKeyword)"
            @keyup="update"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemIncludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="8">
          <NInput
            v-model="itemIncludeKeyword"
            class="userInput"
            @focus="handleValidate(itemIncludeKeyword)"
            @keyup="update"
          ></NInput>
        </el-col>
        <el-col :span="6" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$itemExcludeKeyword') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="itemExcludeKeyword"
            class="userInput"
            @focus="handleValidate(itemExcludeKeyword)"
            @keyup="update"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$priceRange') }}
          </span>
        </el-col>
        <el-col :span="10" class="row items-center">
          <NInput
            v-model="price1"
            class="userInput"
            @focus="handleValidate(price1)"
            @keyup="update"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="price2"
            class="userInput"
            @focus="handleValidate(price2)"
            @keyup="update"
          ></NInput>
        </el-col>
        <el-col :span="4" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$tag') }}
            <ToolTip :msg="$t('$itemTooltipRakuten1')"></ToolTip>
          </span>
        </el-col>
        <el-col :span="5">
          <NInput
            v-model="tag"
            class="userInput"
            @focus="handleValidate(tag)"
            @keyup="update"
          ></NInput>
        </el-col>
      </el-row>

      <el-row :gutter="0" class="q-mb-sm items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$lastSaleAll30') }}
          </span>
        </el-col>
        <el-col :span="10" class="row items-center">
          <NInput
            v-model="sale1"
            class="userInput"
            @focus="handleValidate(sale1)"
            @keyup="update"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="sale2"
            class="userInput"
            @focus="handleValidate(sale2)"
            @keyup="update"
          ></NInput>
        </el-col>
        <el-col :span="4" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$inventory') }}
            <ToolTip :msg="$t('$itemTooltipRakuten2')"></ToolTip>
          </span>
        </el-col>
        <el-col :span="5">
          <NSelect
            v-model="inventory"
            :dataList="inventoryList"
            class="small"
            @change="update"
          ></NSelect>
        </el-col>
      </el-row>
      <el-row :gutter="0" class="q-mb-md items-center">
        <el-col :span="5" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$reviewNum2') }}
          </span>
        </el-col>
        <el-col :span="10" class="row items-center">
          <NInput
            v-model="review1"
            class="userInput"
            @focus="handleValidate(review1)"
            @keyup="update"
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="review2"
            class="userInput"
            @focus="handleValidate(review2)"
            @keyup="update(review2)"
          ></NInput>
        </el-col>
        <el-col :span="4" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$advertise') }}
          </span>
        </el-col>
        <el-col :span="5">
          <div class="small">
            <NSelect
              v-model="advertise"
              :dataList="advertiseList"
              @change="update"
            ></NSelect>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="10" class="q-mb-sm items-center">
        <el-col :span="24" class="">
          <NButton
            id=""
            type="default"
            class="row justify-center"
            colorType="green"
            @click="search"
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
// import { numFormat } from 'src/util/numFormat'
import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton'
import NInput from 'src/components/NInput'
import NSelect from 'src/components/form/NSelect.vue'
import ToolTip from 'src/components/Tooltip'

export default defineComponent({
  name: 'FolderCondition',
  components: {
    ConditionFrame,
    NButton,
    NInput,
    NSelect,
    ToolTip
  },
  props: {
    //
  },
  // emits: ['setParams'],
  injects: ['refresh'],
  setup(_, { emit }) {
    // const route = useRouter()
    const state = reactive({
      categoryLv1: '',
      categoryListLv1: [{ label: 'ALL', value: '' }],
      categoryLv2: '',
      categoryListLv2: [{ label: 'ALL', value: '' }],
      categoryLv3: '',
      categoryListLv3: [{ label: 'ALL', value: '' }],
      selectedCategory: '',
      jancode: '',
      shopName: '',
      shopNameExcludeKeyword: '',
      itemIncludeKeyword: '',
      itemExcludeKeyword: '',
      price1: null,
      price2: null,
      tag: '',
      sale1: null,
      sale2: null,
      inventory: '',
      inventoryList: [
        { label: '指定なし', value: '' },
        { label: '有り', value: 0 },
        { label: '無し', value: 1 }
      ],
      review1: null,
      review2: null,
      advertise: '',
      advertiseList: [
        { label: '指定なし', value: '' },
        { label: '有り', value: 1 },
        { label: '無し', value: 0 }
      ],
      //
      market: 'rakuten',
      injectSearchParams: inject('searchParams'),
      refresh: inject('refresh'),
      isShowLv2: false,
      isShowLv3: false,
      defaultSelectorValue: { label: 'ALL', value: '' }
    })

    const params = computed(() => {
      return {
        market: 'rakuten',
        cid_path: state.selectedCategory,
        shop_keyword_like: state.shopName,
        shop_keyword_cut: state.shopNameExcludeKeyword,
        item_keyword_like: state.itemIncludeKeyword,
        item_keyword_cut: state.itemExcludeKeyword,
        price_start: minNumber(state.price1),
        price_end: maxNumber(state.price2),
        // FIXME: Filter is not work
        last_30_sales_start: minNumber(state.sale1),
        last_30_sales_end: maxNumber(state.sale2),
        // FIXME: Filter is not work
        review_num_start: minNumber(state.review1),
        review_num_end: maxNumber(state.review2),
        tag_keyword_like: state.tag,
        // FIXME: Filter "0" is not work
        has_inventory: state.inventory !== '' ? Number(state.inventory) : null, // [0,1] or null
        // FIXME: Filter "0" is not work
        has_ads: state.advertise !== '' ? Number(state.advertise) : null, // [0,1] or null
        jan: state.jancode,
        sort_type: 'last_30_sales',
        order_type: 'desc', // asc
        // page: 1,
        // page_size: 20,
        dl_type: '' // ["xls", "csv"]
      }
    })
    // FIXME: request failed then stop
    const search = () => {
      state.refresh = true
    }

    const update = () => {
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

    const getGenre = (market, cid, level) => {
      const genreParams = {
        market: 'rakuten',
        product_type: 'pro',
        cid_path: ''
      }
      genreParams.market = market
      genreParams.cid_path = cid
      getChildrenList(genreParams).then((res) => {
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
          state.categoryListLv2 = selectorArray
        } else {
          state.categoryListLv3 = selectorArray
        }
      })
    }
    // init
    getGenre(state.market, '', 'lv1')

    const onChangeLv1Selector = () => {
      if (state.categoryLv1 === '') {
        state.isShowLv2 = false
      } else {
        state.isShowLv2 = true
        getGenre(state.market, state.categoryLv1, 'lv2')
      }
      state.isShowLv3 = false
      state.categoryLv2 = state.defaultSelectorValue
      state.categoryLv3 = state.defaultSelectorValue
      state.selectedCategory = state.categoryLv1
      update()
    }
    const onChangeLv2Selector = () => {
      if (state.categoryLv2 === '') {
        state.isShowLv3 = false
        state.selectedCategory = state.categoryLv1
      } else {
        state.isShowLv3 = true
        getGenre(state.market, state.categoryLv2, 'lv3')
        state.selectedCategory = state.categoryLv2
      }
      state.categoryLv3 = state.defaultSelectorValue
      update()
    }
    const onChangeLv3Selector = () => {
      if (state.categoryLv3 === '') {
        state.selectedCategory = state.categoryLv2
      } else {
        state.selectedCategory = state.categoryLv3
      }
      update()
    }

    return {
      search,
      update,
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
  // min-width: 180px;
}
:deep(.el-input) {
  width: 180px;
}
.small {
  width: 100px;
}
</style>

// const AmazonParams = { // market: 'rakuten', // cid_path: '', //
item_keyword_like: '', // item_keyword_cut: '', // price_start: '', //
price_end: '', // last_30_sales_start: '', // last_30_sales_end: '', //
review_num_start: '', // review_num_end: '', // review_rate_start: '', //
tag_keyword_like: '', // jan: '', // asin: '', // shop_count_start: '', //
shop_fba_count_start: '', // no_amazon_self: '', // 1 // sort_type:
'last_30_sales', // // ["last_7_sales", "last_14_sales", "last_30_sales",
"last_7_num", "last_14_num", "last_30_num", "review_num", "review_rate",
"shop_count", "shop_fba_count"], "last_30_sales"] // order_type: 'desc', // asc
// page: 1, // page_size: 20, // dl_type: 'xls' // ["xls", "csv"] // }
