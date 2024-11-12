<template>
  <div>
    <div class="index-search">
      <el-form label-width="300px" label-position="left" @submit.prevent>
        <el-form-item :label="$t('$searchRange')">
          <el-radio-group v-model="condition.key_word_type" class="ml-4">
            <el-radio label="item" size="large">{{ $t('$itemName') }}</el-radio>
            <el-radio label="shop" size="large" v-if="market !== 'amazon'">
              {{ $t('$shopName') }}
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('$stat_search_key')">
          <el-input
            v-model="condition.key_word"
            :placeholder="placeholderValue"
            size="middle"
            style="height: 30px; width: 300px"
          ></el-input>
          <el-button @click="showDialog" class="detail-keyword-btn">
            {{ $t('$stat_search_btn') }}
          </el-button>
        </el-form-item>

        <el-form-item :label="$t('$aggregationPeriod')">
          <el-radio :checked="true">{{ $t('$daily') }}</el-radio>
        </el-form-item>
      </el-form>

      <el-row class="b-justify-center">
        <div class="b-flex b-align-center" style="margin-left: 40px">
          <el-button @click="search">
            <font-awesome-icon :icon="['fas', 'fa-search']" />
            <span style="color: white">{{ $t('$rankingSearch') }}</span>
          </el-button>
          <div class="q-ml-lg b-pointer reset-btn" @click="reset">
            <span>
              <font-awesome-icon :icon="['fas', 'fa-undo']" />
              {{ $t('$clearSearchCriteria') }}
            </span>
          </div>
        </div>
      </el-row>
    </div>

    <div v-show="searched">
      <List
        :condition="condition"
        :api="getKeywordData"
        ref="listRef"
        type="search"
      ></List>
    </div>
    <div v-show="!searched" class="b-flex b-justify-center">
      {{ $t('$enterKeyword') }}
    </div>
  </div>
  <el-dialog-v2
    v-model="showKey"
    width="600px"
    :show-close="true"
    align-center
    id="notice"
  >
    <template #header>
      <div>{{ $t('$stat_search_btn') }}</div>
    </template>
    <div>
      <div class="key-dialog">
        <div class="key-input">
          <span>{{ $t('$stat_key_like') }}</span>
          <el-input
            v-model="keywordLike"
            :placeholder="$t('$stat_key_like_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_all') }}</span>
          <el-input
            v-model="keywordAll"
            :placeholder="$t('$stat_key_all_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_or') }}</span>
          <el-input
            v-model="keywordOr"
            :placeholder="$t('$stat_key_or_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <div class="key-input">
          <span>{{ $t('$stat_key_not') }}</span>
          <el-input
            v-model="keywordNot"
            :placeholder="$t('$stat_key_not_placholder')"
            class="search-select"
          ></el-input>
        </div>
        <span class="keyword-btn b-pointer" @click="getKeyWord">
          {{ $t('$stat_sure') }}
        </span>
        <div class="key-content">
          <span
            v-for="(item, index) in keywordList"
            :key="index"
            class="keyList"
          >
            <span @click="setKeyWord(item)">
              {{ item.key }}
            </span>
            <i class="fas fa-times" @click="deleteKey(index)"></i>
          </span>
        </div>
      </div>
    </div>
  </el-dialog-v2>
</template>
<script>
import { ref, reactive, toRefs, computed, nextTick } from 'vue'
import { useRoute } from 'vue-router'

import { trim } from 'lodash'

import List from '../components/List'

import { getKeywordData } from '@/api/rank.js'

export default {
  name: 'Index',
  components: { List },
  props: { modelValue: {} },
  setup(props, { emit }) {
    const route = useRoute()
    const state = reactive({
      listRef: null,
      keywordList: [],
      keyword: {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      },
      market: route.query?.Cpage || 'rakuten',
      searched: false
    })

    const condition = computed({
      get: () => props.modelValue,
      set: (newVal) => {
        emit('update:modelValue', newVal)
      }
    })
    condition.value.key_word = route.query?.keyword || ''
    condition.value.key_word_type = 'item'

    function search() {
      if (condition.value.key_word.trim() === '') {
        state.searched = false
        return
      } else {
        state.searched = true
      }
      delete condition.value.date

      setKeyWordToLocal()

      nextTick(() => {
        state.listRef.queryData(1, true)
      })
    }

    const showKey = ref(false)
    const showDialog = function () {
      state.keywordList = []
      JSON.parse(localStorage.getItem('keyWordList'))?.forEach((item) => {
        if (
          item.value.have ||
          item.value.all ||
          item.value.or ||
          item.value.not
        ) {
          state.keywordList.push(item)
        }
      })
      state.keyword = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }

      showKey.value = true
    }
    const hideDialog = function () {
      showKey.value = false
    }

    const dialogObj = reactive({
      keywordLike: '',
      keywordAll: '',
      keywordOr: '',
      keywordNot: ''
    })
    function getKeyWord() {
      const obj = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }
      if (dialogObj.keywordLike !== '') {
        obj.key += trim(dialogObj.keywordLike)
        obj.value.have = trim(dialogObj.keywordLike)
      }
      if (dialogObj.keywordAll !== '') {
        if (obj.key) {
          obj.key += '&&' + '"' + dialogObj.keywordAll + '"'
        } else {
          obj.key += '"' + dialogObj.keywordAll + '"'
        }

        obj.value.all = trim(dialogObj.keywordAll)
      }
      if (dialogObj.keywordOr !== '') {
        dialogObj.keywordOr = dialogObj.keywordOr.replace(/\s/gi, ' ')
        const arr = dialogObj.keywordOr.split(' ')
        obj.value.or = trim(dialogObj.keywordOr)
        arr.forEach((item, index) => {
          if (item !== '') {
            if (obj.key) {
              if (index === 0) {
                obj.key += '&&' + item
              } else {
                obj.key += '||' + item
              }
            } else {
              obj.key += item
            }
          }
        })
      }
      if (dialogObj.keywordNot !== '') {
        dialogObj.keywordNot = dialogObj.keywordNot.replace(/\s/gi, ' ')
        obj.value.not = trim(dialogObj.keywordNot)
        const arr = dialogObj.keywordNot.split(' ')
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0 && obj.key) {
              obj.key += '&& -' + item
            } else {
              obj.key += '-' + item
            }
          }
        })
      }
      state.keyword = obj
      condition.value.key_word = obj.key
      showKey.value = false
    }
    function setKeyWord(param) {
      dialogObj.keywordAll = trim(param.value.all)
      dialogObj.keywordOr = trim(param.value.or)
      dialogObj.keywordLike = trim(param.value.have)
      dialogObj.keywordNot = trim(param.value.not)
    }
    function deleteKey(index) {
      state.keywordList.splice(index, 1)
      state.keywordList.forEach((item, index) => {
        if (item === '') {
          state.keywordList.splice(index, 1)
        }
      })
      localStorage.setItem('keyWordList', JSON.stringify(state.keywordList))
    }

    function setKeyWordToLocal() {
      if (state.keyword.key !== '') {
        const keywordList =
          JSON.parse(localStorage.getItem('keyWordList')) || []
        if (keywordList.length < 1) {
          keywordList.unshift(state.keyword)
        } else {
          let flag = true
          keywordList.forEach((item) => {
            if (item.key === state.keyword.key) {
              flag = false
            }
          })
          if (flag) {
            keywordList.unshift(state.keyword)
          }
        }
        keywordList.forEach((item, index) => {
          if (item.key === '') {
            keywordList.splice(index, 1)
          }
        })
        localStorage.setItem('keyWordList', JSON.stringify(keywordList))
        state.keyword = {
          key: '',
          value: {
            have: '',
            all: '',
            or: '',
            not: ''
          }
        }
      }
    }

    function reset() {
      condition.value.key_word_type = 'item'
      condition.value.key_word = ''
      condition.value.cid_path = ''
      emit('reset')
    }
    return {
      ...toRefs(state),
      ...toRefs(dialogObj),
      condition,

      search,
      getKeywordData,
      showDialog,
      hideDialog,
      showKey,
      reset,
      setKeyWord,
      getKeyWord,
      deleteKey
    }
  }
}
</script>
<style lang="scss" scoped>
.index-search {
  background: #fafafa;
  border: 1px solid #eee;
  border-radius: 4px;
  box-shadow: inset 0 0 4px #00000014;
  font-size: 16px;
  margin-bottom: 10px;
  padding: 20px;

  .index-search-item {
    align-items: center;
    background: white;
    border-radius: 16px;
    display: flex;
    font-size: 16px;
    height: 100%;

    svg {
      color: rgb(119 119 119);
      font-size: 14px !important;
    }
  }

  :deep(.el-input) {
    height: 100%;
  }

  :deep(.el-input__wrapper) {
    border: unset;

    .el-icon {
      color: rgb(119 119 119);
      font-size: 14px !important;
    }
  }
}

.el-button {
  background-color: #08a0e3bd;
  border: 1px solid #ccc;
  padding: 6px 12px;

  /* stylelint-disable-next-line no-descending-specificity */
  svg {
    color: white;
  }

  &:hover {
    background-color: #0993d0;
    cursor: pointer;
  }
}

:deep(.el-form-item__label) {
  color: #333;
  font-weight: 900;
}

:deep(.el-form-item) {
  margin-bottom: 5px;
}

.key-dialog {
  align-items: flex-end;
  display: flex;
  flex-flow: column;
  justify-content: flex-start;

  .key-input {
    align-items: center;
    display: flex;
    flex-flow: row nowrap;
    justify-content: flex-start;
    margin-bottom: 20px;
    width: 100%;

    span {
      background-color: #eee;
      border: 1px solid #ccc;
      border-radius: 4px 0 0 4px;
      color: #555;
      display: inline-block;
      font-size: 14px;
      font-weight: normal;
      height: 34px;
      line-height: 34px;
      text-align: center;
      width: 205px;
    }

    .search-select {
      border-radius: 0 4 4 0;
      margin-left: -2px;
      width: calc(100% - 205px);
    }
  }

  .keyword-btn {
    background-color: #337ab7;
    border-color: #2e6da4;
    border-radius: 4px;
    color: #fff;
    display: block;
    display: inline-block;
    float: right;
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 20px;
    padding: 6px 12px 7px;
    width: 54px;
  }
}

.key-content {
  align-items: center;
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  width: 100%;
}

.keyList {
  background: #e6e6e6;
  border-radius: 6px;
  cursor: pointer;
  display: block;
  line-height: 26px;
  margin-bottom: 6px;
  margin-right: 6px;
  min-height: 26px;
  padding: 0 10px 0 15px;

  i {
    font-size: 12px;
    margin-left: 15px;
  }
}

.detail-keyword-btn {
  background: white;
  color: black;
  height: 30px !important;
  margin-left: 20px;

  &:hover {
    background: #eee;
    color: black;
  }
}

.reset-btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  /* stylelint-disable-next-line no-descending-specificity */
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
    padding: 6px 12px;
    text-align: center;
    width: 140px;
  }
}
</style>
