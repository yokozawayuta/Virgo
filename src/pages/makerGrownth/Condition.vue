<template>
  <div>
    <ConditionFrame>
      <el-row justify="center">
        <el-col :span="4" class="borderRight">
          <div class="label">{{ $t('$market') }}</div>
          <el-select v-model="market">
            <el-option
              v-for="item in marketOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>

          <div class="label">{{ $t('$maker') }}</div>
          <el-select
            v-model="maker"
            :class="[makerOption.length === 0 ? 'placeholder' : '']"
            :placeholder="
              makerOption.length === 0 ? $t('$pleaseAddMaker') : $t('$pleaseChoose')
            "
          >
            <el-option
              v-for="item in makerOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
            <div class="addBtn">
              <NormalBtn
                iconLeft="fas fa-plus"
                :label="$t('$addMaker')"
                class="blueBtn"
                @click="addMaker"
              ></NormalBtn>
            </div>

            <template v-slot:empty>
              <div class="addBtn">
                <NormalBtn
                  iconLeft="fas fa-plus"
                  :label="$t('$addMaker')"
                  class="blueBtn"
                  @click="addMaker"
                ></NormalBtn>
              </div>
            </template>
          </el-select>
        </el-col>

        <el-col :span="4" class="borderRight">
          <div class="label">{{ $t('$category') }}</div>
          <Category
            :market="market"
            :amazontree="amazontree"
            :getCategoryApi="getChildCategories"
            v-model="category"
          />
          <template v-if="market === 'Amazon'">
            <div class="label">{{ $t('$amazonType') }}</div>
            <el-select v-model="calculation">
              <el-option
                v-for="item in calculationOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <div class="label">{{ $t('$amazontree') }}</div>
            <el-select v-model="amazontree">
              <el-option
                v-for="item in amazontreeOption"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </template>
        </el-col>

        <el-col :span="4">
          <div class="label">{{ $t('$dateRange1') }}</div>
          <DateRange
            :vertical="true"
            v-model="beforeDate"
            @validate="handleValidate"
            ref="beforeDateRef"
          />
        </el-col>
        <el-col :span="1" class="b-flex b-justify-center">
          <div class="linkIcon">
            <q-icon name="fas fa-link" style="transform: rotate(45deg)" />
          </div>
        </el-col>
        <el-col :span="4" class="borderRight">
          <div class="label">{{ $t('$dateRange2') }}</div>
          <DateRange
            :vertical="true"
            v-model="afterDate"
            @validate="handleValidate"
            ref="afterDateRef"
          />
        </el-col>

        <el-col :span="4">
          <div class="label">{{ $t('$maxItems') }}</div>
          <el-select v-model="maxItems">
            <el-option
              v-for="item in maxItemsOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <div class="label">{{ $t('$showLevel') }}</div>
          <div class="choiceGroup">
            <el-checkbox v-model="isShowLevel">
              {{ $t('$showLevel1') }}
            </el-checkbox>
            <el-radio-group v-model="showLevelNum" class="ml-4">
              <el-radio :label="2" :disabled="!isShowLevel">{{
                $t('$show2Level')
              }}</el-radio>
              <el-radio :label="3" :disabled="!isShowLevel">{{
                $t('$show3Level')
              }}</el-radio>
            </el-radio-group>
          </div>
        </el-col>
      </el-row>
      <el-row justify="center" class="q-mt-md">
        <div>
          <NormalBtn
            :label="$t('$search')"
            class="blueBtn searchBtn"
            @click="addMaker"
            :disabled="!validate"
          ></NormalBtn>
        </div>
      </el-row>
    </ConditionFrame>
  </div>

  <!-- 弹框部分 -->
  <AddMaker
    v-model="dialogVisible"
    :makers="marketOption"
    @updateMaker="handleUpdateMaker"
    :market="market"
  ></AddMaker>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'
import ConditionFrame from 'src/components/ConditionFrame'
import NormalBtn from 'src/components/NormalBtn'
import DateRange from 'src/components/DateRange'
import Category from 'src/components/Category'
import AddMaker from './AddMaker'
import { getChildCategories } from 'src/api/makerGrownth.js'
import { $t } from 'boot/i18n.js'
export default defineComponent({
  name: 'Condition',
  components: {
    ConditionFrame,
    NormalBtn,
    DateRange,
    Category,
    AddMaker
  },
  setup() {
    const condition = reactive({
      market: 'Rakuten',
      maker: '',
      maxItems: 100,
      isShowLevel: false,
      showLevelNum: 2,
      amazontree: 1,
      calculation: 'origin',
      category: '',
      beforeDate: {
        startMonth: '',
        endMonth: ''
      },
      afterDate: {
        startMonth: '',
        endMonth: ''
      }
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
      ],
      calculationOption: [
        {
          label: $t('$amazonCalculation1'),
          value: 'origin'
        },
        {
          label: $t('$amazonCalculation2'),
          value: 'formal'
        },
        {
          label: $t('$amazonCalculation3'),
          value: 'beta'
        }
      ],
      amazontreeOption: [
        {
          label: $t('$amazonCategoryType'),
          value: 1
        },
        {
          label: $t('$amazonCategoryType2'),
          value: 0
        }
      ]
    })

    const state = reactive({
      dialogVisible: false,
      validate: true,
      beforeDateRef: null,
      afterDateRef: null
    })
    function addMaker() {
      state.dialogVisible = true
    }

    function handleValidate() {
      state.validate = true
      console.log(state.beforeDateRef)
      if (!state.beforeDateRef.passValidate) {
        state.validate = false
      }
      if (!state.afterDateRef.passValidate) {
        state.validate = false
      }
    }

    function handleUpdateMaker(newMakerArr) {
      if (newMakerArr.length === 0) {
        return
      }

      const formatArr = []
      newMakerArr.forEach((item) => {
        formatArr.push({
          label: item.label,
          value: item.mkcd
        })
      })
      options.makerOption.push(...newMakerArr)
      if (!condition.maker) {
        condition.maker = options.makerOption[0].value
      }
    }
    return {
      ...toRefs(condition),
      ...toRefs(options),
      ...toRefs(state),
      addMaker,
      getChildCategories,
      handleValidate,
      handleUpdateMaker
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
}
.blueBtn {
  background: #5bc0dd;
  color: white;
  width: 100%;
}
:deep(.el-checkbox) {
  height: 20px;
}
:deep(.el-radio) {
  height: 20px;
  margin-right: 4px;
}

:deep(.el-col) {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.borderRight {
  border-right: 1px solid #959595;
}

.choiceGroup {
  max-width: 192px;
  min-width: 130px;
  width: 100%;
  :deep(span) {
    color: #333;
    font-weight: bold;
  }
}
.label {
  color: #777777;
  font-weight: 700;
  font-size: 12px;
  margin: 5px;
}

.searchBtn {
  font-size: 16px;
  padding: 11px;
  height: 42px;
}

.linkIcon {
  border: 1px solid #939393;
  padding: 0px 5px;
  border-radius: 3px;
  height: 25px;
}

.placeholder :deep(.el-input__inner::placeholder) {
  color: red;
}
</style>
