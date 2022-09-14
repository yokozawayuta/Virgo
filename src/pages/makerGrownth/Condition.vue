<template>
  <div>
    <ConditionFrame>
      <el-row>
        <el-col :span="4" :offset="2">
          <div>{{ $t('$market') }}</div>
          <el-select v-model="market">
            <el-option
              v-for="item in marketOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>

          <div>{{ $t('$maker') }}</div>
          <el-select v-model="maker">
            <el-option
              v-for="item in marketOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
            <div class="addBtn">
              <NormalBtn
                iconLeft="fas fa-plus"
                :label="$t('$addMaker')"
                class="addMaker"
                @click="addMaker"
              ></NormalBtn>
            </div>
          </el-select>
        </el-col>
        <el-col :span="4">123151515</el-col>
        <el-col :span="4">
          <div>{{ $t('$dateRange1') }}</div>
          <DateRange :vertical="true"/>
        </el-col>
        <el-col :span="4">
          <div>{{ $t('$dateRange2') }}</div>
          <DateRange :vertical="true"/>
        </el-col>
        <el-col :span="4">
          <div>{{ $t('$maxItems') }}</div>
          <el-select v-model="maxItems">
            <el-option
              v-for="item in maxItemsOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <div>{{ $t('$showLevel') }}</div>
          <el-checkbox v-model="checked1">
            {{ $t('$showLevel1') }}
          </el-checkbox>
          <el-radio-group v-model="radio1" class="ml-4">
            <el-radio label="1">{{ $t('$show2Level') }}</el-radio>
            <el-radio label="2">{{ $t('$show3Level') }}</el-radio>
          </el-radio-group>
        </el-col>
      </el-row>
    </ConditionFrame>
  </div>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NormalBtn from 'src/components/NormalBtn'
import DateRange from 'src/components/DateRange'
export default defineComponent({
  name: 'Condition',
  components: {
    ConditionFrame,
    NormalBtn,
    DateRange
  },
  setup() {
    const condition = reactive({
      market: '',
      maker: '',
      maxItems: ''
    })
    const options = reactive({
      marketOption: [
        {
          label: 'Rakuten',
          value: 'Rakuten'
        },
        {
          label: 'Yahoo',
          value: 'Yahoo'
        },
        {
          label: 'Amazon',
          value: 'Amazon'
        }
      ],
      makerOption: [
        {
          label: 'Rakuten',
          value: 'Rakuten'
        },
        {
          label: 'Yahoo',
          value: 'Yahoo'
        },
        {
          label: 'Amazon',
          value: 'Amazon'
        }
      ],
      maxItemsOption: [
        {
          label: 100,
          value: 100
        },
        {
          label: 50,
          value: 50
        },
        {
          label: 20,
          value: 20
        }
      ]
    })

    function addMaker() {
      console.log('addMaker')
    }
    return {
      ...toRefs(condition),
      ...toRefs(options),
      addMaker
    }
  }
})
</script>
<style lang="scss" scoped>
.addBtn {
  border-top: 1px solid #c0c0c0;
  height: 51px;
  margin: 0px 10px;
  padding: 8px 0px;
  .addMaker {
    background: #5bc0dd;
    color: white;
    width: 100%;
  }
}

:deep(.el-checkbox) {
  height: 20px;
}
:deep(.el-radio) {
  height: 20px;
}
</style>
