<template>
  <SearchConditonFrame
    @onSearch="handleSearch"
    @onReset="handleReset"
    :showSaveLoadButtons="true"
  >
    <EntSearchConditionFilter
      :condition="condition"
      :searchPanelCondition="searchPanelCondition"
      :authVisibleMap="authVisibleMap"
      :market="market"
      @onChangeFilterState="handleChangeFilterState"
    />

    <EntSearchConditionDetail
      :market="market"
      :tab="tab"
      :condition="condition"
      :searchPanelCondition="searchPanelCondition"
      @onChangeDetailState="handleChangeDetailState"
      @onChangePriceMaxDisabled="handleChangePriceMaxDisabled"
      @onCulculatePriceEnd="handleCulculatePriceEnd"
    />
  </SearchConditonFrame>
</template>
<script>
import { reactive, computed, toRefs } from 'vue'

import { cloneDeep } from 'lodash'

import EntSearchConditionDetail from '../component/EntSearchConditionDetail.vue'
import EntSearchConditionFilter from '../component/EntSearchConditionFilter.vue'
import SearchConditonFrame from '../component/SearchConditonFrame.vue'

export default {
  name: 'EntSearchConditionPanel',
  components: {
    SearchConditonFrame,
    EntSearchConditionFilter,
    EntSearchConditionDetail
  },
  props: {
    tab: {
      type: String,
      default: () => '1'
    },
    condition: {
      type: Object,
      default: () => ({})
    },
    authVisibleMap: {
      type: Object,
      default: () => ({})
    },
    market: {
      type: String,
      default: 'rakuten'
    }
  },
  emits: ['handleChangeState'],

  setup(props, { emits }) {
    function getInitialState() {
      return {
        // ent/indexのパラメータ
        market: props.market,
        group_type: cloneDeep(props.condition.group_type) || 'maker',
        // フィルタのパラメータ
        maker_title: cloneDeep(props.condition.maker_title),
        shop_title: cloneDeep(props.condition.shop_title),
        unique_shop_code: cloneDeep(props.condition.unique_shop_code),
        brand_title: cloneDeep(props.condition.brand_title),
        brand_id: cloneDeep(props.condition.brand_id),
        price_start: cloneDeep(props.condition.price_start),
        price_end: cloneDeep(props.condition.price_end),
        gender: cloneDeep(props.condition.gender),
        priceMaxDisabled: false,

        // 詳細条件のパラメータ
        makerDisplayNum: cloneDeep(props.condition.makerDisplayNum),
        cutType: cloneDeep(props.condition.cutType),
        differ_num: cloneDeep(props.condition.differ_num),
        differ_price: cloneDeep(props.condition.differ_price),
        other_price: cloneDeep(props.condition.include_threshold_statistics),
        is_include_others: cloneDeep(props.condition.is_include_others)
      }
    }

    const state = reactive(getInitialState(props))

    const searchPanelCondition = computed(() => {
      return { ...state }
    })

    function handleChangeFilterState(val) {
      state.maker_title = val.maker_title
      state.shop_title = val.shop_title
      state.unique_shop_code = val.unique_shop_code
      state.brand_title = val.brand_title
      state.brand_id = val.brand_id
      state.price_start = val.price_start
      state.price_end = val.price_end
      state.gender = val.gender
    }

    function handleChangeDetailState(val) {
      if (props.tab === '3' || props.tab === '5') {
        state.sort_type = val.sort_type
        state.keyword = val.keyword
      }

      if (props.tab === '7') {
        state.makerDisplayNum = val.makerDisplayNum
        state.cutType = val.cutType
        state.differ_num = val.differ_num
        state.differ_price = val.differ_price
        state.other_price = val.other_price
        state.is_include_others = val.is_include_others
      }
    }

    // 詳細条件での最大価格の非表示判定をStateに反映
    function handleChangePriceMaxDisabled(val) {
      state.priceMaxDisabled = val
    }

    // 詳細条件での最大価格自動計算をStateに反映
    function handleCulculatePriceEnd(val) {
      state.price_end = val
    }

    return {
      ...toRefs(state),
      searchPanelCondition,
      handleChangeFilterState,
      handleChangeDetailState,
      handleChangePriceMaxDisabled,
      handleCulculatePriceEnd
    }
  }
}
</script>
