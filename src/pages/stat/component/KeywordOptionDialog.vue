<template>
  <el-dialog-v2
    v-model="showDialog"
    width="600px"
    :show-close="true"
    align-center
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
        <span class="keyword-btn b-pointer" @click="handleConfirm">
          {{ $t('$stat_sure') }}
        </span>
        <div class="key-content">
          <span
            v-for="(item, index) in keywordList"
            :key="index"
            class="keyList"
          >
            <span @click="handleClickKeyword(item)">
              {{ item.key }}
            </span>
            <i
              class="fas fa-times"
              @click="handleDeleteKeywordHistory(index)"
            ></i>
          </span>
        </div>
      </div>
    </div>
  </el-dialog-v2>
</template>
<script>
import { defineComponent, reactive, toRefs, computed } from 'vue'

import { cloneDeep, trim } from 'lodash'

export default defineComponent({
  name: 'KeywordOptionDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    keyword: {
      type: Object
    },
    keywordList: {
      type: Array,
      default: () => []
    }
  },
  emits: ['update:modelValue', 'onChangeKeyword', 'onDeleteKeywordHistory'],
  setup(props, { emit }) {
    const state = reactive({
      keywordLike: props.keyword?.value.have || '',
      keywordOr: props.keyword?.value.or || '',
      keywordAll: props.keyword?.value.all || '',
      keywordNot: props.keyword?.value.not || ''
    })

    const showDialog = computed({
      get: () => props.modelValue,
      set: (val) => emit('update:modelValue', val)
    })

    function handleConfirm() {
      const obj = {
        key: '',
        value: {
          have: '',
          all: '',
          or: '',
          not: ''
        }
      }
      if (state.keywordLike !== '') {
        obj.key += trim(state.keywordLike)
        obj.value.have = trim(state.keywordLike)
      }
      if (state.keywordAll !== '') {
        if (obj.key) {
          obj.key += `&&"${state.keywordAll}"`
        } else {
          obj.key += `"${state.keywordAll}"`
        }

        obj.value.all = trim(state.keywordAll)
      }
      if (state.keywordOr !== '') {
        state.keywordOr = state.keywordOr.replace(/\s/gi, ' ')
        const arr = state.keywordOr.split(' ')
        obj.value.or = trim(state.keywordOr)
        arr.forEach((item, index) => {
          if (item !== '') {
            if (obj.key) {
              if (index === 0) {
                obj.key += `&&${item}`
              } else {
                obj.key += `||${item}`
              }
            } else {
              obj.key += item
            }
          }
        })
      }
      if (state.keywordNot !== '') {
        state.keywordNot = state.keywordNot.replace(/\s/gi, ' ')
        obj.value.not = trim(state.keywordNot)
        const arr = state.keywordNot.split(' ')
        arr.forEach((item, index) => {
          if (item !== '') {
            if (index === 0 && obj.key) {
              obj.key += `&& -${item}`
            } else {
              obj.key += `-${item}`
            }
          }
        })
      }

      emit('onChangeKeyword', obj)
      showDialog.value = false
    }

    function handleClickKeyword(item) {
      state.keywordLike = item.value.have
      state.keywordOr = item.value.or
      state.keywordAll = item.value.all
      state.keywordNot = item.value.not
    }

    function handleDeleteKeywordHistory(index) {
      const keywordList = cloneDeep(props.keywordList)
      keywordList.splice(index, 1)
      keywordList.forEach((item, index) => {
        if (item === '') {
          keywordList.splice(index, 1)
        }
      })
      localStorage.setItem('keyWordList', JSON.stringify(keywordList))
      emit('onDeleteKeywordHistory', keywordList)
    }

    return {
      ...toRefs(state),
      showDialog,
      handleConfirm,
      handleClickKeyword,
      handleDeleteKeywordHistory
    }
  }
})
</script>
<style lang="scss" scoped>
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

.keyWord {
  align-items: center;
  display: flex;
  flex-flow: row;
  height: 34px;
  justify-content: flex-start;
  margin-top: 20px;
  width: 100%;

  .el-input {
    min-width: 285px;
    width: 100%;
  }

  :deep(.el-input__wrapper) {
    border-radius: 6px;
    height: 40px;
  }
}
</style>
