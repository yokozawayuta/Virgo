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
      <el-col :span="10">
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
      <el-col :span="6">
        <div class="search-brand">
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
        obj.key += dialogObj.keywordLike
        obj.value.have = dialogObj.keywordLike
      }
      if (dialogObj.keywordAll !== '') {
        obj.key += '&&' + '"' + dialogObj.keywordAll + '"'
        obj.value.all = dialogObj.keywordAll
      }
      if (dialogObj.keywordOr !== '') {
        const arr = dialogObj.keywordOr.split(' ')
        obj.value.or = dialogObj.keywordOr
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
        obj.value.not = dialogObj.keywordNot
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
      dialogObj.keywordAll = param.value.all
      dialogObj.keywordOr = param.value.or
      dialogObj.keywordLike = param.value.have
      dialogObj.keywordNot = param.value.not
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
  padding: 45px 15px 15px 15px;
  .el-col {
    padding: 0 15px;
  }
}
.search-brand {
  height: 100%;
  display: flex;
  align-items: center;
}
.search-key {
  display: inline-block;
  padding: 6px 12px 7px 12px;
  font-weight: normal;
  text-align: center;
  vertical-align: middle;
  touch-action: manipulation;
  cursor: pointer;
  background-image: none;
  border: 1px solid transparent;
  white-space: nowrap;
  padding: 6px 12px;
  font-size: 14px;
  line-height: 1.42857;
  border-radius: 4px;
  background: #f0f0f0;
}
.search-condition {
  display: flex;
  flex-flow: column;
  align-items: flex-start;
  justify-content: flex-start;
  .title {
    margin: 4px 0;
    display: inline-block;
    width: 100%;
    text-align: center;
    color: rgba(0, 0, 0, 0.4);
    font-size: 12px;
    font-weight: 700;
  }
  .keyWord {
    height: 34px;
    margin-top: 20px;
    display: flex;
    flex-flow: row;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    .el-input {
      min-width: 285px;
      margin-right: 30px;
    }
  }
  .select {
    width: 100%;
    height: auto;
    margin-bottom: 10px;
    border: 1px solid #ccc;
    border-radius: 4px;
    color: #555;
    font-size: 14px;
    overflow-y: scroll;
    option {
      padding: 4px 10px;
      color: #666;
      text-shadow: none;
    }
  }
  .select:focus {
    outline: none;
    border-color: #66afe9;
  }
}
.key-dialog {
  display: flex;
  flex-flow: column;
  align-items: flex-end;
  justify-content: flex-start;
  .key-input {
    display: flex;
    flex-flow: row nowrap;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    margin-bottom: 20px;
    span {
      display: inline-block;
      height: 34px;
      line-height: 34px;
      width: 205px;
      font-size: 14px;
      font-weight: normal;
      color: #555;
      text-align: center;
      background-color: #eee;
      border: 1px solid #ccc;
      border-radius: 4px 0 0 4px;
    }
    .search-select {
      width: calc(100% - 205px);
      margin-left: -2px;
      border-radius: 0px 4 4 0px;
    }
  }
  .keyword-btn {
    display: block;
    width: 54px;
    font-size: 14px;
    float: right;
    display: inline-block;
    padding: 6px 12px 7px 12px;
    color: #fff;
    font-weight: bold;
    background-color: #337ab7;
    border-color: #2e6da4;
    border-radius: 4px;
    margin-bottom: 20px;
  }
}
.key-content {
  width: 100%;
  display: flex;
  flex-flow: row wrap;
  align-items: center;
  justify-content: flex-start;
}
.keyList {
  display: block;
  margin-bottom: 6px;
  background: #e6e6e6;
  margin-right: 6px;
  border-radius: 6px;
  padding: 0 10px 0 15px;
  cursor: pointer;
  min-height: 26px;
  line-height: 26px;
  i {
    font-size: 12px;
    margin-left: 15px;
  }
}
.btn {
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: center;
  span {
    display: inline-block;
    height: 45px;
    padding: 9px 16px;
    cursor: pointer;
    font-size: 18px;
    color: #ffffff;
    background: #46b8da;
    border-radius: 6px;
    border: 1px solid #46b8da;
    margin-right: 20px;
  }
}
</style>
