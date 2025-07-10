<template>
  <!-- save-to-local-type begin -->
  <el-form-item
    v-if="
      calculationMap?.get(market)?.list?.length > 1 &&
      classType === 'save-to-local-type'
    "
    :label="$t('$condition25')"
    class="save-to-local-type"
  >
    <el-radio-group
      :modelValue="defaultCalculation"
      @update:modelValue="update"
      @change="change"
    >
      <el-radio
        :label="item.value"
        v-for="(item, index) in calculationMap.get(market).list"
        :key="item.value"
      >
        {{ item.label }}
        <span
          class="toolTip"
          v-if="index === 0 && calculationMap.get(market).tooltip"
        >
          <span class="question-mark3">※</span>
          <q-tooltip class="bg-pink text-black" max-width="300px">
            {{ calculationMap.get(market).tooltip }}
          </q-tooltip>
        </span>
      </el-radio>
    </el-radio-group>
  </el-form-item>
  <!-- save-to-local-type end -->

  <!-- stat begin-->
  <div
    v-else-if="
      calculationMap?.get(market)?.list?.length > 1 && classType === 'stat'
    "
    class="q-mt-md"
  >
    <p class="stat-p">{{ $t('$condition25') }}</p>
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
  <!-- stat end -->

  <!-- growth begin -->
  <div
    v-else-if="
      calculationMap?.get(market)?.list?.length > 1 && classType === 'growth'
    "
  >
    <div class="growth-label">{{ $t('$condition25') }}</div>
    <el-select :modelValue="defaultCalculation" @update:modelValue="update">
      <el-option
        v-for="item in calculationMap.get(market).list"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </div>
  <!-- growth end -->
</template>
<script>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { useStore } from 'vuex'

import store from '@/store/index.js'
import { useCalculation } from '@/util/calculation.js'
export default {
  name: 'Calculation',
  props: {
    market: {
      default: ''
    },
    modelValue: {
      default: ''
    },
    syncLocal: {
      default: false
    },
    classType: {
      // save-to-local-type,
      default: 'dashboard'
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
        // 同步写入 localStorage
        const keyMap = {
          rakuten: 'rCalculation',
          yahoo: 'yCalculation',
          amazon: 'aCalculation',
          amazontree: 'aCalculation',
          amazonNet: 'aCalculation'
        }
        if (keyMap[props.market]) {
          localStorage.setItem(keyMap[props.market], val)
        }
      } else {
        emit('update:modelValue', val)
      }
    }

    function getDefaultCalculation() {
      let market = props.market
      if (market === 'amazonNet') {
        update(calculationMap.value.get(props.market).default)
        return
      }
      if (market === 'amazontree') {
        market = 'amazon'
      }
      if (!defaultCalculation.value) {
        if (props.syncLocal && store.state.example.calculation[market]) {
          update(store.state.example.calculation[market])
        } else {
          update(calculationMap.value.get(props.market).default)
        }
      } else {
        // 読込ボタン押下時
        update(store.state.example.calculation[market])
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
        change()
      }
    }

    const langStore = useStore()

    onMounted(() => {
      calculationMap.value = getCalculationMapList()
      getDefaultCalculation()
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

    function change() {
      emit('change')
    }
    return {
      update,
      calculationMap,
      defaultCalculation,
      change,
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
</style>
