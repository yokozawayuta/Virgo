<template>
  <ConditionFrame icon="fas fa-sliders-h">
    <el-row>
      <el-col :span="24">
        <el-form label-position="left">
          <el-form-item :label="$t('$logDate')">
            <NDatePicker
              v-model="condition.startDate"
              @change="updateStartDate"
            ></NDatePicker>
            &nbsp;〜&nbsp;
            <NDatePicker
              v-model="condition.endDate"
              @change="updateEndDate"
            ></NDatePicker>
            <div class="errorMsg errorMsg1 q-ml-md" v-if="!passValidate">
              {{ $t('$errorMsg') }}
            </div>
            <NButton
              id=""
              type="default"
              class="q-ml-sm"
              colorType="blue"
              @click="getResult"
            >
              {{ $t('$search') }}
            </NButton>
          </el-form-item>
        </el-form>
      </el-col>
    </el-row>
  </ConditionFrame>
</template>

<script>
import { defineComponent, reactive, nextTick, toRefs } from 'vue'

import { debounce } from 'lodash'

import ConditionFrame from 'src/components/ConditionFrame'
import NButton from 'src/components/NButton.vue'
import NDatePicker from 'src/components/form/NDatePicker.vue'

export default defineComponent({
  name: 'AmazonCondition',
  components: {
    ConditionFrame,
    NButton,
    NDatePicker
  },
  emits: ['get-result'],
  props: {
    conditionState: {
      require: true
    }
  },
  setup(props, { emit }) {
    const condition = reactive(props.conditionState)

    const updateStartDate = (date) => {
      condition.startDate = date
      validate()
    }
    const updateEndDate = (date) => {
      condition.endDate = date
      validate()
    }
    const state = reactive({
      passValidate: true
    })
    const validate = () => {
      nextTick(() => {
        state.passValidate = true
        if (condition.startDate && condition.endDate) {
          const start = new Date(condition.startDate)
          const end = new Date(condition.endDate)
          if (Date.parse(start) > Date.parse(end)) {
            state.passValidate = false
          }
        }
      })
    }
    const getResult = debounce(() => {
      if (!state.passValidate) {
        return
      }
      emit('get-result')
    }, 500)
    return {
      condition,
      getResult,
      updateEndDate,
      updateStartDate,
      ...toRefs(state)
    }
  }
})
</script>

<style scoped>
.item-image {
  height: 150px;
}

.errorMsg {
  color: red;
}

.errorMsg1 {
  height: 44px;
  line-height: 22px;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}

:deep(.el-form-item__label) {
  color: black;
  font-weight: bold;
  height: 44px;
  line-height: 44px;
  padding: 0 0 0 10px;
  width: 70px;
}
</style>
