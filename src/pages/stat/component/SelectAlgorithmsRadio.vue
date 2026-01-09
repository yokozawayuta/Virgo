<template>
  <!-- stat begin-->
  <div class="flex">
    <div class="label">{{ $t('$condition25') }}</div>
    <div v-if="calculationMap?.get(market)?.list?.length > 1">
      <el-radio-group
        :modelValue="defaultCalculation"
        @update:modelValue="update"
      >
        <el-radio
          :label="item.value"
          v-for="item in calculationMap.get(market).list"
          :key="item.value"
        >
          {{ item.label }}
        </el-radio>
      </el-radio-group>
      <p>{{ calculationMap.get(market).tooltip }}</p>
    </div>
  </div>
  <!-- stat end -->
</template>
<script>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { useStore } from 'vuex'

import store from '@/store/index.js'
import { useCalculation } from '@/util/calculation.js'
export default {
  name: 'SelectAlgorithmsRadio',
  props: {
    market: {
      default: ''
    },
    modelValue: {
      default: ''
    },
    syncLocal: {
      default: false
    }
  },
  emits: ['update:modelValue', 'change'],
  setup(props, { emit }) {
    const calculationMap = ref(null)
    const { getCalculationMapList } = useCalculation()

    const defaultCalculation = ref(props.modelValue)
    function update(val) {
      defaultCalculation.value = val
      if (props.syncLocal) {
        store.commit('example/setCalculation', {
          market: props.market,
          calculation: val
        })
      }
      // 无论syncLocal是否为true，都要通知父组件
      emit('update:modelValue', val)
    }

    function getDefaultCalculation(mounted = false) {
      let market = props.market
      if (market === 'amazonNet') {
        update(calculationMap.value.get(props.market).default)
        return
      }
      if (market === 'amazontree') {
        market = 'amazon'
      }

      // 如果已经有值（从props传入），直接使用
      if (defaultCalculation.value) {
        return
      }

      // 如果syncLocal为true，优先从store获取
      if (props.syncLocal && store.state.example.calculation[market]) {
        update(store.state.example.calculation[market])
      } else {
        // 否则使用默认值
        update(calculationMap.value.get(props.market).default)
      }
    }

    function storageChangeHandle(e) {
      const keyMap = {
        rakuten: 'rCalculation',
        yahoo: 'yCalculation',
        amazon: 'aCalculation',
        amazontree: 'aCalculation',
        amazonNet: 'aCalculation'
      }
      if (e.key && e.key === keyMap[props.market] && e.newValue) {
        update(e.newValue)
      }
    }

    const langStore = useStore()

    onMounted(() => {
      calculationMap.value = getCalculationMapList()
      getDefaultCalculation(true)
      // 监听缓存中指定key的值变化
      window.addEventListener('storage', storageChangeHandle)
    })
    onUnmounted(() => {
      window.removeEventListener('storage', storageChangeHandle)
    })

    watch(
      () => props.market,
      () => {
        defaultCalculation.value = props.modelValue
        getDefaultCalculation()
      }
    )
    watch(
      () => langStore.state.lang.language,
      () => {
        calculationMap.value = getCalculationMapList()
      }
    )
    watch(
      () => props.modelValue,
      () => {
        if (props.modelValue) {
          defaultCalculation.value = props.modelValue
        }
      }
    )

    return {
      update,
      calculationMap,
      defaultCalculation,
      getDefaultCalculation
    }
  }
}
</script>
<style lang="scss" scoped>
.save-to-local-type {
  background: #dcdcdc;
  margin-left: -19px;
  margin-right: -19px;
  margin-top: -14px;
  padding-left: 19px;

  :deep(.el-form-item__label) {
    color: black;
    font-weight: 700;
  }

  .toolTip {
    cursor: pointer;
    height: 22px;
    margin: 0 2px;
    vertical-align: bottom;
    width: 19px;
  }

  .question-mark3 {
    color: #fa2626;
  }

  .tolltipIcon {
    color: #0690de;
    font-size: 20px;
  }

  :deep(.mbg-pink) {
    background-color: #fee5d5;
  }
}

.stat-p {
  font-weight: 700;
  margin: 0;
}

.growth-label {
  color: #777;
  font-size: 12px;
  font-weight: 700;
  margin: 5px;
  text-align: center;
}

.flex {
  display: flex;
  gap: 30px;
}

.label {
  font-size: 12px;
  font-weight: bold;
  margin-top: 8px;
}
</style>
