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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="price2"
            class="userInput"
            @focus="handleValidate(price2)"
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="sale2"
            class="userInput"
            @focus="handleValidate(sale2)"
          ></NInput>
        </el-col>
        <el-col :span="4" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$inventory') }}
            <ToolTip :msg="$t('$itemTooltipRakuten2')"></ToolTip>
          </span>
        </el-col>
        <el-col :span="5">
          <NSelect v-model="inventory" :dataList="inventoryList"></NSelect>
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
          ></NInput>
          <span class="q-ml-xs q-mr-xs">~</span>
          <NInput
            v-model="review2"
            class="userInput"
            @focus="handleValidate(review2)"
          ></NInput>
        </el-col>
        <el-col :span="4" class="text-right">
          <span class="text-weight-bold q-mr-md">
            {{ $t('$advertise') }}
          </span>
        </el-col>
        <el-col :span="5">
          <NSelect v-model="advertise" :dataList="advertiseList"></NSelect>
        </el-col>
      </el-row>
      <el-row :gutter="10" class="q-mb-sm items-center">
        <el-col :span="24" class="">
          <NButton
            id=""
            type="default"
            class="row justify-center"
            colorType="green"
            @click="update"
          >
            データ更新
          </NButton>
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
      categoryLv1: { label: 'ALL', value: '' },
      categoryListLv1: [
        { label: 'ALL', value: '' },
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      categoryLv2: '',
      categoryListLv2: [{ label: 'ALL', value: '' }],
      categoryLv3: '',
      categoryListLv3: [
        { label: 'ALL', value: '' },
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      selectedCategory: '',
      jancode: '',
      shopName: '',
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
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
      ],
      review1: '',
      review2: '',
      advertise: '',
      advertiseList: [
        { label: 'aaa', value: 'a' },
        { label: 'abc', value: '1' }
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
        price_start: state.price1,
        price_end: state.price2,
        last_30_sales_start: state.sale1,
        last_30_sales_end: state.sale2,
        review_num_start: state.review1,
        review_num_end: state.review2,
        tag_keyword_like: state.tag,
        has_inventory: state.inventory, // [0,1]
        has_ads: state.advertise, // [0,1]
        jan: state.jancode,
        sort_type: 'last_30_sales',
        order_type: 'desc', // asc
        // page: 1,
        // page_size: 20,
        dl_type: '' // ["xls", "csv"]
      }
    })

    const search = () => {
      state.refresh = true
    }

    const update = () => {
      console.log('UPDATE')
      state.injectSearchParams = params.value
    }

    function handleValidate($event) {
      // console.log($event)
    }

    const getGenre = (market, cid, level) => {
      console.log('getGenre is started....')
      const genreParams = {
        market: 'rakuten',
        product_type: 'pro',
        cid_path: ''
      }
      genreParams.market = market
      genreParams.cid_path = cid
      console.log('genreParams is ......' + cid + market)
      console.log(genreParams)
      console.log('getChildrenList is started....')
      getChildrenList(genreParams).then((res) => {
        console.log(res)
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
          console.log('LV2 is changed.')
        } else {
          state.categoryListLv3 = selectorArray
        }
      })
    }
    // init
    getGenre(state.market, '', 'lv1')
    // getGenre(state.market, '1#0@1#100000@', 'lv2')

    const onChangeLv1Selector = () => {
      // console.log(state.categoryLv1)
      if (state.categoryLv1 === '') {
        // ALL に戻した場合
        state.isShowLv2 = false
        state.isShowLv3 = false
        state.categoryLv2 = state.defaultSelectorValue
        state.categoryLv3 = state.defaultSelectorValue
        // state.selectedCategory = ''
      } else {
        // 新しいジャンルを選んだ場合
        state.isShowLv2 = true
        state.isShowLv3 = false
        getGenre(state.market, state.categoryLv1, 'lv2')
        state.categoryLv2 = state.defaultSelectorValue
        state.categoryLv3 = state.defaultSelectorValue
        // console.log('LV2 getGenre')
      }
      state.selectedCategory = state.categoryLv1
    }
    const onChangeLv2Selector = () => {
      if (state.categoryLv2 === '') {
        state.isShowLv3 = false
        state.categoryLv3 = state.defaultSelectorValue
        //
        state.selectedCategory = state.categoryLv1
      } else {
        state.isShowLv3 = true
        getGenre(state.market, state.categoryLv2, 'lv3')
        //
        state.selectedCategory = state.categoryLv2
      }
    }
    const onChangeLv3Selector = () => {
      // console.log(state.isShowLv3)
      if (state.categoryLv3 === '') {
        state.selectedCategory = state.categoryLv2
      } else {
        state.selectedCategory = state.categoryLv3
      }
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
  min-width: 180px;
}
:deep(.el-input) {
  width: 180px;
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
