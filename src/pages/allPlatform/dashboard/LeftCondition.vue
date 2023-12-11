<template>
  <div class="condition">
    <div class="q-mt-md">
      <p>
        <q-icon name="fas fa-th"></q-icon>
        {{ $t('$condition4') }}
      </p>
      <div class="b-flex b-space-between">
        <NButton colorType="white" class="btn" @click="showCategoryDialog">
          {{ $t('$category_add') }}
        </NButton>
        <NButton colorType="white" class="btn" @click="delNoticeCategoryFunc">
          {{ $t('$category_del') }}
        </NButton>
      </div>

      <div v-for="market in MARKETARR" :key="market" class="q-mt-md">
        <div v-if="noticeCategory[market]?.length > 0">
          <p>
            {{ market.replace(market[0], market[0].toUpperCase()) }}({{
              noticeCategory[market].length
            }})
          </p>
          <div class="category-bg">
            <div>
              <el-checkbox-group v-model="deleteCategory">
                <el-checkbox
                  v-for="detail in noticeCategory[market]"
                  :key="detail.cid_path"
                  :label="detail.cid_path"
                >
                  {{ detail.cid_name }}
                  <InfoTooltip
                    :msg="geneCategoryLabel(detail.category_all)"
                  ></InfoTooltip>
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!--  算法权限，后端返回 选项值？ -->
    <div class="q-mt-md" v-for="cal in calculationOptions" :key="cal.market">
      <p>
        {{ cal.market.replace(cal.market[0], cal.market[0].toUpperCase())
        }}{{ $t('$condition25') }}
      </p>
      <el-radio-group
        v-model="condition[cal.market.slice(0, 1) + '_calculation']"
      >
        <el-radio
          :label="item.value"
          v-for="item in cal.list"
          :key="item.value"
        >
          {{ item.label }}
        </el-radio>
      </el-radio-group>
      <p>{{ cal.tooltip }}</p>
    </div>
  </div>

  <CategoryDialog
    v-model="showDialog"
    @saveFinish="saveFinish"
    :oriCheckedItem="oriCheckedItem"
  ></CategoryDialog>
</template>
<script>
import { toRefs, reactive, computed, onMounted } from 'vue'

import { getNoticeCategory, setNoticeCategory } from 'src/api/statAll.js'
import store from 'src/store/index.js'

import NButton from 'src/components/NButton'

import CategoryDialog from '../CategoryDialog'
import InfoTooltip from '../InfoTooltip'
import { useCalculation } from '../useCalculation'

export default {
  name: 'LeftCondition',
  components: {
    CategoryDialog,
    NButton,
    InfoTooltip
  },

  props: {
    modelValue: {}
  },

  setup(props, { emit }) {
    const state = reactive({
      conditionFinish: false,
      showDialog: false,
      oriCheckedItem: [],
      noticeCategory: [],
      deleteCategory: []
    })
    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })

    const MARKETARR = ['rakuten', 'yahoo', 'amazon']

    function getAllAuthEnt(auth) {
      return store.getters['example/getAllAuthEnt'](auth)
    }

    const { calculationOptions } = useCalculation(condition)

    function showCategoryDialog() {
      state.showDialog = true
    }

    function getNoticeCategoryFunc() {
      getNoticeCategory().then((res) => {
        if (res.data.code === 20000) {
          state.noticeCategory = res.data.data.list
          state.oriCheckedItem = []
          MARKETARR.forEach((market) => {
            state.noticeCategory[market]?.forEach((cid) => {
              state.oriCheckedItem.push(cid.cid_path)
            })
          })
        }
      })
    }

    function saveFinish() {
      getNoticeCategoryFunc()
      emit('search')
    }

    function delNoticeCategoryFunc() {
      if (state.deleteCategory.length === 0) {
        return
      }
      setNoticeCategory({
        del_category: state.deleteCategory
      }).then((res) => {
        state.deleteCategory = []
        getNoticeCategoryFunc()
        emit('search')
      })
    }

    function geneCategoryLabel(arr) {
      let result = ''
      arr.forEach((cate, index) => {
        if (index > 0) {
          result += ' > '
        }
        result += cate.cid_name
      })
      return result
    }

    onMounted(async () => {
      getNoticeCategoryFunc()

      emit('initFinish')
    })

    return {
      ...toRefs(state),
      condition,
      calculationOptions,
      getAllAuthEnt,
      showCategoryDialog,
      getNoticeCategoryFunc,
      MARKETARR,
      delNoticeCategoryFunc,
      geneCategoryLabel,
      saveFinish
    }
  }
}
</script>
<style lang="scss" scoped>
.condition {
  background: white;
  border: 0 solid transparent;
  border-radius: 4px;
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  box-shadow: 0 4px 8px rgb(0 0 0 / 20%);
  margin-bottom: 20px;
  padding: 15px;
  width: 100%;

  div p {
    align-items: center;
    display: flex;
  }

  p {
    color: #333;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 0;
  }

  :deep(.el-select) {
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    border-radius: 4px;
  }
}

.errorMsg {
  text-align: center;
}
.category-bg {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.08) inset;
  margin: 0 10px;
  padding: 5px;
}

:deep(.category-bg .el-checkbox__label) {
  line-height: 22px;
}
:deep(.category-bg .el-checkbox) {
  white-space: normal;
  height: unset;
}
</style>
