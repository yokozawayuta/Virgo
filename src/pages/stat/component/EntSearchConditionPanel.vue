<template>
  <SearchConditonFrame
    @onSearch="handleSearch"
    @onReset="handleReset"
    :showSaveLoadButtons="true"
  >
    <EntSearchConditionFilter
      :condition="condition"
      :authVisibleMap="authVisibleMap"
      :market="market"
      @onChangeFilterState="handleChangeFilterState"
    />
  </SearchConditonFrame>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { cloneDeep } from 'lodash'

import EntSearchConditionFilter from '../component/EntSearchConditionFilter.vue'
import SearchConditonFrame from '../component/SearchConditonFrame.vue'

export default {
  name: 'EntSearchConditionPanel',
  components: {
    SearchConditonFrame,
    EntSearchConditionFilter
  },
  props: {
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
        market: props.market,

        maker_title: cloneDeep(props.condition.maker_title),
        shop_title: cloneDeep(props.condition.shop_title),
        unique_shop_code: cloneDeep(props.condition.unique_shop_code),
        brand_title: cloneDeep(props.condition.brand_title),
        brand_id: cloneDeep(props.condition.brand_id),
        price_start: cloneDeep(props.condition.price_start),
        price_end: cloneDeep(props.condition.price_end),
        gender: cloneDeep(props.condition.gender)
      }
    }

    const state = reactive(getInitialState(props))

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

    return {
      ...toRefs(state),
      handleChangeFilterState
    }
  }
}
</script>

<style scoped>
.grid-container-3column {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.grid-item {
  text-align: center;
}
.grid-item-flex {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  align-items: center;
}

.grid-item-flex label {
  white-space: nowrap; /* テキストの折り返しを防止 */
}

.grid-item-column-1-vertical {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
