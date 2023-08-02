<template>
  <div class="conditon-header">
    <el-row>
      <el-col :span="3" style="min-width: 150px">
        <NStatSelect
          :title="$t('$stat_show_unit')"
          size="2"
          v-model="showType"
          :dataList="showList"
          Id="showListId"
        ></NStatSelect>
      </el-col>
      <el-col :span="3" class="stat-rank" style="min-width: 150px">
        <NStatSelect
          :title="$t('$stat_rank')"
          size="3"
          v-model="sortType"
          :dataList="sortList"
          Id="showSortId"
        ></NStatSelect>
      </el-col>
      <el-col :span="11">
        <div class="search-condition">
          <span class="title">{{ $t('$stat_search_key') }}</span>
          <div class="keyWord">
            <el-input
              v-model="keyword.key"
              :placeholder="placeholder"
              @input="changeValue"
            ></el-input>
          </div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="search-condition">
          <span class="title">&nbsp;</span>
          <span class="search-key" @click="openDialog">
            {{ $t('$stat_search_btn') }}
          </span>
        </div>
      </el-col>
    </el-row>
    <div class="btn">
      <span @click="search">{{ $t('$stat_search') }}</span>
    </div>
  </div>
  <n-dialog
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
        <span class="keyword-btn" @click="getKeyWord">
          {{ $t('$stat_sure') }}
        </span>
        <div class="key-content">
          <span
            v-for="(item, index) in keywordList"
            :key="index"
            class="keyList"
          >
            <span @click="setKeyWord(item)">{{ item.key }}</span>
            <i class="fas fa-times" @click="deleteKey(index)"></i>
          </span>
        </div>
      </div>
    </div>
  </n-dialog>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { trim } from 'lodash'

import { $t } from 'src/boot/i18n'

import NDialog from 'src/components/NDialog.vue'
import NStatSelect from 'src/components/NStatSelect'
export default {
  components: { NStatSelect, NDialog },
  name: 'ItemCondition',
  props: ['placeholder'],
  setup(prop, { emit }) {
    const state = reactive({
      showType: 'sales',
      showList: [
        { value: 'sales', label: $t('$stat_sale') },
        { value: 'num', label: $t('$stat_sale_num') }
      ],
      sortType: 'total',
      sortList: [
        { value: 'first_month', label: $t('$stat_first_month') },
        { value: 'last_month', label: $t('$stat_last_month') },
        { value: 'total', label: $t('$stat_total') }
      ],
      keyword: {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      },
      keywordList: '',
      showKey: false
    })
    const dialogObj = reactive({
      keywordLike: '',
      keywordOr: '',
      keywordAll: '',
      keywordNot: ''
    })
    state.keywordList = JSON.parse(localStorage.getItem('keyWordList'))
    function changeValue() {
      state.keyword.value.have = state.keyword.key
    }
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
        obj.key += '&&' + '"' + dialogObj.keywordAll + '"'
        obj.value.all = trim(dialogObj.keywordAll)
      }
      if (dialogObj.keywordOr !== '') {
        const arr = dialogObj.keywordOr.split(' ')
        obj.value.or = trim(dialogObj.keywordOr)
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0) {
              obj.key += '&& ' + item
            } else {
              obj.key += '||' + item
            }
          }
        })
      }
      if (dialogObj.keywordNot !== '') {
        obj.value.not = trim(dialogObj.keywordNot)
        const arr = dialogObj.keywordNot.split(' ')
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0) {
              obj.key += '&& -' + item
            } else {
              obj.key += '-' + item
            }
          }
        })
      }
      state.keyword = obj
      state.showKey = false
    }
    function setKeyWord(param) {
      dialogObj.keywordAll = trim(param.value.all)
      dialogObj.keywordOr = trim(param.value.or)
      dialogObj.keywordLike = trim(param.value.have)
      dialogObj.keywordNot = trim(param.value.not)
    }
    function search() {
      emit('callback', state)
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
    function openDialog() {
      state.showKey = true
      state.keywordList = JSON.parse(localStorage.getItem('keyWordList'))
      state.keywordList.forEach((item, index) => {
        if (item === '') {
          state.keywordList.splice(index, 1)
        }
      })
    }
    return {
      ...toRefs(state),
      ...toRefs(dialogObj),
      getKeyWord,
      setKeyWord,
      search,
      openDialog,
      deleteKey,
      changeValue
    }
  }
}
</script>
<style scoped lang="scss">
.conditon-header {
  padding: 45px 15px 15px;

  .el-col {
    padding: 0 15px;
  }
}

.search-key {
  width: 120px;
  background: #f0f0f0;
  background-image: none;
  margin-top: 20px;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  display: inline-block;
  font-size: 14px;
  font-weight: normal;
  line-height: 1.4286;
  padding: 6px 12px 7px;
  padding: 6px 12px;
  text-align: center;
  touch-action: manipulation;
  vertical-align: middle;
  white-space: nowrap;
}

.search-condition {
  display: flex;
  flex-flow: column;
  height: 150px;
  justify-content: flex-start;

  .title {
    color: rgb(0 0 0 / 40%);
    display: inline-block;
    font-size: 12px;
    font-weight: 700;
    margin: 4px 0;
    text-align: center;
    width: 100%;
  }

  .keyWord {
    align-items: center;
    display: flex;
    flex-flow: row;
    justify-content: flex-start;
    margin-top: 20px;
    width: 100%;
    height: 34px;

    .el-input {
      min-width: 285px;
      width: 100%;
    }
    :deep(.el-input__wrapper) {
      height: 40px;
      border-radius: 6px;
    }
  }

  .select {
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #555;
    font-size: 14px;
    height: auto;
    margin-bottom: 10px;
    overflow-y: scroll;
    width: 100%;

    option {
      color: #666;
      padding: 4px 10px;
      text-shadow: none;
    }
  }

  .select:focus {
    border-color: #66afe9;
    outline: none;
  }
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

.btn {
  align-items: center;
  display: flex;
  flex-flow: row nowrap;
  justify-content: center;

  span {
    background: #46b8da;
    border: 1px solid #46b8da;
    border-radius: 6px;
    color: #fff;
    cursor: pointer;
    display: inline-block;
    font-size: 18px;
    height: 45px;
    margin-right: 20px;
    padding: 9px 16px;
  }
}
</style>
