<template>
  <div class="condition-wrapper">
    <ConditionFrame>
      <div>
        <el-form
          label-position="left"
        >
          <el-row
            v-if="currentTab !== 'search'"
            class="items-center"
            :gutter="0"
          >
            <el-col :span="14">
              <el-form-item
                class="add"
                :label="currentTab === 'search'
                  ? $t('$searchKeyword')
                  : $t('$addFromTrackingList')"
              >
                <el-input
                  v-model="keyword"
                  name="keyword"
                  :placeholder= "$t('$itemUrlPlaceholder')"
                  style="width: 60%"
                ></el-input>
                <NButton
                  class="row justify-center"
                  type="default"
                  colorType="blue"
                  @click.stop="postSeoItems"
                >
                  {{ $t('$add') }}
                </NButton>
              </el-form-item>
            </el-col>
          </el-row>
          <el-collapse v-model="isOpen">
            <el-collapse-item
              class="custom-collapse-item"
              :title="$t('$searchFilter')"
              name="1"
            >
              <el-row :gutter="0">
                <el-col :span="24">
                  <el-form-item :label="$t('$category')" class="filter">
                    <CategoryCascade
                      v-if="showCategory"
                      :cidPath="cidPath"
                      @callback="getCategory"
                    ></CategoryCascade>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row
                class="items-center"
                :gutter="0"
              >
                <el-col :span="8">
                  <el-form-item :label="$t('$itemName')" class="filter">
                    <el-input
                      v-model="itemName"
                      name="itemName"
                      :placeholder="$t('$itemNamePlaceholder')"
                      class="long"
                    ></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="8" v-if="currentTab !== 'search'">
                  <el-form-item :label="$t('$group')" class="filter">
                    <el-select
                      v-model="group"
                      name="group"
                      :placeholder="groupList.length === 0
                        ? $t('$registerGroupPlaceholder')
                        : $t('$selectGroupPlaceholder')
                      "
                      class="long"
                    >
                      <el-option
                        v-for="item in groupList"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      ></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="8" v-if="currentTab !== 'search'">
                  <el-form-item :label="$t('$rpp')">
                    <el-radio-group
                      v-model="rpp"
                      name="rpp"
                    >
                      <el-radio :label="RPP.ONLY">
                        {{ $t('$have') }}
                      </el-radio>
                      <el-radio :label="RPP.NONE">
                        {{ $t('$none') }}
                      </el-radio>
                      <el-radio :label="RPP.BOTH">
                        {{ $t('$notSpecified') }}
                      </el-radio>
                    </el-radio-group>
                  </el-form-item>
                </el-col>
                <el-col :span="16">
                  <el-form-item
                    v-if="currentTab === 'search'"
                    :label="$t('$keywordNum')"
                    prop="keywordNum"
                  >
                    <NInput
                      v-model="minKeyNum"
                      @input="formatterNum('minKeyNum')"
                      name="minKeyNum"
                      class="small"
                    ></NInput>
                    <span class="q-ml-xs q-mr-xs">〜</span>
                    <NInput
                      v-model="maxKeyNum"
                      @input="formatterNum('maxKeyNum')"
                      name="maxKeyNum"
                      class="small"
                    ></NInput>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10" class="items-center q-mt-md q-mb-sm">
                <el-col :span="0"></el-col>
                <el-col :span="24">
                  <div class="reset-btn">
                    <span @click="reset(true)">
                      <font-awesome-icon :icon="['fas', 'rotate-left']" />
                      {{$t('$reset')}}
                    </span>
                    <NButton
                      id="rakuten_yahoo"
                      type="default"
                      class="row justify-center"
                      colorType="green"
                      @click.stop="search"
                    >
                      <q-icon name="fas fa-search" class="q-mr-xs"></q-icon>
                      {{$t('$search')}}
                    </NButton>
                  </div>
                </el-col>
                <el-col :span="0"></el-col>
              </el-row>
            </el-collapse-item>
          </el-collapse>
        </el-form>
      </div>
    </ConditionFrame>
  </div>
</template>

<script>
import {
  defineComponent,
  reactive,
  toRefs,
  onMounted,
  nextTick,
  watch
} from 'vue'
import { useRoute } from 'vue-router'

import { debounce } from 'lodash'

import { ConditionFrame, NButton, NInput} from 'src/components/'
import CategoryCascade from 'src/components/CategoryCascade.vue'

import { getLocal } from 'src/pages/shop/list/compare/compare'

export default defineComponent({
  name: 'Condition',
  components: {
    ConditionFrame,
    NButton,
    NInput,
    CategoryCascade
  },
  emits: ['search' , 'updateState' , 'resetDefaultSort'],
  props: {
    currentTab: {
      type: String,
    },
    trackedItems: {
      type: Array,
    }
  },
  setup(props, { emit }) {
    const route = useRoute()
    const RPP = Object.freeze({
      BOTH: 0,
      ONLY: 1,
      NONE: 2
    })
    const market = route.query?.Cpage || 'rakuten'
    const state = reactive({
      keyword: '',
      showCategory: false,
      cidPath: '',
      itemName: '',
      group: '',
      groupList: [],
      rpp: RPP.NONE,
      isOpen: ['1'],
      minKeyNum: 1,
      maxKeyNum: ''
    })

    const getLocalStorageKey = ()=> market + 'SeoSearch'
    const getLocalStorage = ()=>getLocal(getLocalStorageKey())
    const initStateFromLocalStorage = ()=>{
      // read search info from localStorage,and set into search form
      const obj = getLocalStorage()
      if(obj){
        state.itemName = obj.itemName ?? state.itemName
        state.cidPath = obj.cidPath ?? state.cidPath
        state.rpp = obj.rpp ?? state.rpp
        state.minKeyNum = obj.minKeyNum ?? state.minKeyNum
        state.maxKeyNum = obj.maxKeyNum ?? state.maxKeyNum

        emit('updateState',getParams())
      }
    }
    const resetLocalStorage = ()=>{
      localStorage.removeItem(getLocalStorageKey())
    }
    const saveStateToLocalStorage = () => {
      localStorage.setItem(
        getLocalStorageKey(),
        JSON.stringify(state)
      )
    }

    const formatterNum = (key) => {
      state[key] = (state[key] + '').replace(/\D/g, '')
    }

    const reset = () => {
      state.showCategory = false
      state.cidPath = ''
      state.keyword = ''
      state.itemName = ''
      state.group = ''
      state.groupList = []
      state.rpp = 2
      state.minKeyNum = 0
      state.maxKeyNum = ''
      // clear local Storage
      resetLocalStorage()
      // reset sort param
      emit('resetDefaultSort')

      nextTick(() => {
        state.showCategory = true
      })
    }

    function getCategory(category, flag) {
      state.cidPath = category
    }
    const getParams = ()=>{
      return{
        cidPath: state.cidPath,
        itemName: state.itemName,
        group: state.group,
        rpp: state.rpp,
        minKeyNum: state.minKeyNum,
        maxKeyNum: state.maxKeyNum
      }
    }
    const search = debounce(async (Page) => {
      saveStateToLocalStorage()
      emit('search', getParams())
    }, 500)

    const postSeoItems = debounce(async (Page) => {
      emit('postSeoItems',state.keyword )
      state.keyword=''
    }, 500)

    watch(() => props.trackedItems, (newTrackedItems,oldTrackedItems) => {
      if (oldTrackedItems.length === 0) {
        const filteredGroup = newTrackedItems.filter(item => item.group);
        state.groupList = filteredGroup.map(item => ({
          value: item.group,
          label: item.group
        }))
      }
    });

    onMounted(async () => {
      state.showCategory = true
      initStateFromLocalStorage()
    })

    return {
      getCategory,
      search,
      RPP,
      ...toRefs(state),
      postSeoItems,
      reset,
      getLocalStorage,
      formatterNum
    }
  }
})
</script>

<style scoped lang="scss">
:deep(.main) {
  padding: 0;
}

:deep(.el-input) {
  width: 196px;

  &.long {
    width: 95%;
  }
}

:deep(.el-select.long) {
  width: 100%;

  .el-input {
    width: 95%;
  }
}

:deep(.el-form-item) {
  margin-bottom: 0;

  &.add {
    margin: 16px;
  }

  &.filter {
    margin: 0.6em 0;
  }

  .el-form-item__label {
    color: #333;
    font-weight: 900;
    min-width: 88px;
  }

  .el-form-item__content {
    .el-input {
      height: 32px;
    }

    .blue {
      .el-button{
        height: 32px!important;
        margin-left: 8px;
      }
    }
  }
}

:deep(.el-collapse-item__content) {
  padding: 12px 16px;

  .small {
    width: 50px;
  }
}

.el-form-item {
  align-items: center;
  display: flex;
}

:deep(.el-collapse-item__wrap) {
  background-color: transparent;
}

.custom-collapse-item {
  :deep(.el-collapse-item__header) {
    align-items: center;
    // FIXME: unknown color
    // background: #E6E9F4;
    background: #dcdcdc;
    display: flex;
    font-weight: 700;
    height: 2.4em;
    justify-content: flex-start;
    line-height: 2.4em;
    width: 100%;

    .el-collapse-item__arrow {
      margin: 0 8px;
      order: -1;
    }
  }
}

.reset-btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  span {
    background: white;
    border: 1px solid #46b8da;
    border-radius: 4px;
    color: #46b8da;
    cursor: pointer;
    display: inline-block;
    font-size: 14px;
    height: 36px;
    margin-right: 20px;
    padding: 5px 8px;
    text-align: center;
    width: 100px;
  }
}

.condition-wrapper{
  // FIXME: Un-common style
  :deep(.title) {
    // color: #131523;
    // font-weight: bold;
    margin-top: 0;
  }
}
</style>
