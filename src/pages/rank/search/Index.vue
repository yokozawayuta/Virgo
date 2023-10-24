<template>
  <div class="b-flex">
    <div class="left">
      <Category
        ref="conditionRef"
        :market="market"
        type="rank"
        v-model="condition"
        @search="changeBreadcrumbAndSearch"
        @changeBreadcrumb="changeBreadcrumb"
        @loadFinish="handleLoadFinish"
      ></Category>
    </div>

    <div class="right">
      <div class="index-search">
        <el-form label-width="300px" label-position="left">
          <el-form-item label="検索範囲">
            <el-radio-group v-model="condition.key_word_type" class="ml-4">
              <el-radio label="item" size="large">商品名</el-radio>
              <el-radio label="shop" size="large">ショップ名</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="$t('$stat_search_key')">
            <el-input
              v-model="condition.key_word"
              :placeholder="placeholderValue"
              size="middle"
              style="width: 300px; height: 30px"
            ></el-input>
            <el-button @click="showDialog" class="detail-keyword-btn">
              検索オプション
            </el-button>
          </el-form-item>

          <el-form-item label="集計期間">
            <span>デイリー</span>
          </el-form-item>
        </el-form>

        <el-row class="b-justify-center">
          <div class="b-flex b-align-center" style="margin-left: 40px">
            <el-button @click="search">
              <font-awesome-icon :icon="['fas', 'fa-search']" />
              <span style="color: white">ランキング検索</span>
            </el-button>
            <div class="q-ml-lg b-pointer b-hover-underline" @click="reset">
              <font-awesome-icon :icon="['fas', 'fa-undo']" />
              検索をクリア
            </div>
          </div>
        </el-row>
      </div>

      <el-row class="breadCrumbs-container">
        <font-awesome-icon :icon="['fas', 'fa-location-dot']" />

        <div class="stat-breadCrumb">
          <template v-for="(item, index) in breadCrumb" :key="index">
            <span class="split" v-if="index !== 0">></span>
            <span
              :class="index < breadCrumb.length - 1 ? 'active' : ''"
              @click="index < breadCrumb.length - 1 ? changeCid(item) : ''"
            >
              {{ item.title }}
            </span>
          </template>
        </div>
      </el-row>

      <List
        :condition="condition"
        :api="getKeywordData"
        type="search"
        ref="listRef"
      ></List>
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
import { ref, reactive, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { trim } from 'lodash'

import { getKeywordData } from 'src/api/rank.js'

import Category from '../components/Category.vue'
import List from '../components/List'
export default {
  name: 'Index',
  components: { Category, List },
  props: {},
  setup() {
    const route = useRoute()
    const state = reactive({
      conditionRef: null,
      listRef: null,
      conditionFinish: false,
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
      market: route.query?.Cpage || 'rakuten'
    })
    const condition = ref({
      key_word_type: 'item',
      key_word: '',
      cid: route.query.cid_path,
      market: route.query?.Cpage || 'rakuten'
    })
    const breadCrumb = ref([])
    function changeBreadcrumb(value) {
      breadCrumb.value = value
    }

    function changeCid(param, flag = true) {
      if (!param.unique_key) {
        state.conditionRef.clickAll()
      } else {
        state.conditionRef.expandAndNodeClick(
          state.conditionRef.getCurrentNode(param.unique_key).data,
          state.conditionRef.getCurrentNode(param.unique_key)
        )
      }
    }

    function handleLoadFinish() {
      state.conditionFinish = true
    }

    function search() {
      setKeyWordToLocal()
      state.listRef.queryData(1, true)
    }
    function changeBreadcrumbAndSearch(value) {
      changeBreadcrumb(value)
      search()
    }

    const disabledDate = (time) => {
      const last2day = new Date().getTime() - 3600 * 48 * 1000
      const last1year = new Date()
      last1year.setFullYear(last1year.getFullYear() - 1)
      if (time.getTime() <= last1year.getTime() || time.getTime() > last2day) {
        return true
      }
      return false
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
      showKey.value = true
    }
    const hideDialog = function () {
      showKey.value = false
    }

    function reset() {
      condition.value.key_word_type = 'item'
      condition.value.key_word = ''
      condition.value.cid_path = ''

      state.conditionRef.setCurrentKey(null)
      Object.keys(state.conditionRef.treeRef.store.nodesMap).forEach((key) => {
        state.conditionRef.treeRef.store.nodesMap[key].expanded = false
      })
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
    return {
      ...toRefs(state),
      ...toRefs(dialogObj),
      condition,
      breadCrumb,
      changeBreadcrumb,
      changeCid,
      handleLoadFinish,
      search,
      disabledDate,
      changeBreadcrumbAndSearch,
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
  padding: 20px;
  font-size: 16px;
  box-shadow: inset 0 0 4px #00000014;
  margin-bottom: 10px;
  border: 1px solid #eee;
  border-radius: 4px;
  .index-search-item {
    background: white;
    display: flex;
    align-items: center;
    font-size: 16px;
    height: 100%;
    border-radius: 16px;
    // padding: 0px 12px;
    svg {
      font-size: 14px !important;
      color: rgb(119, 119, 119);
    }
  }
  :deep(.el-input) {
    height: 100%;
  }
  :deep(.el-input__wrapper) {
    border: unset;
    .el-icon {
      font-size: 14px !important;
      color: rgb(119, 119, 119);
    }
  }
}
.el-button {
  background-color: #08a0e3bd;
  padding: 6px 12px;
  border: 1px solid #ccc;
  svg {
    color: white;
  }
  &:hover {
    cursor: pointer;
    background-color: #0993d0;
  }
}

.breadCrumbs-container {
  margin: 10px 0px;
  padding: 7px 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  box-shadow: 0px 0px 2px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  svg {
    font-size: 16px !important;
    color: rgb(119, 119, 119);
  }
}
.left {
  width: 300px;
}
.right {
  flex: 1;
  margin: 0 30px;
}
.title {
  margin-right: 20px;
  font-size: 14px;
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
  color: black;
  background: white;
  margin-left: 20px;
  height: 30px !important;
  &:hover {
    color: black;
    background: #eee;
  }
}
</style>
