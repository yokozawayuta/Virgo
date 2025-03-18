<template>
  <div>
    <el-row v-for="(option, index) in categoryOptions" :key="index">
      <el-select
        :style="{ width: '100%' }"
        v-model="category[index]"
        value-key="value"
      >
        <el-option
          v-for="item in option"
          :key="index + '' + item.value"
          :label="item.label"
          :value="item"
          :disabled="item.disabled"
          @click="
            throttleHandleClick(item.disabled, item.value, index, item.isParent)
          "
        />
      </el-select>
      <div
        class="b-flex b-align-center"
        v-if="loading && index === categoryOptions.length - 1"
      >
        <div class="loaderWrapper-inline">
          <div class="loader-inline"></div>
        </div>
      </div>
    </el-row>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { debounce } from 'quasar'
export default {
  name: 'Category',
  props: {
    amazontree: {},
    market: {},
    getCategoryApi: {}
  },
  emits: ['update:modelValue', 'updateCategoryTitles'],
  setup(props, { emit }) {
    const state = reactive({
      category: [],
      categoryOptions: [],
      loading: false
    })

    function updateCategoryLabel() {
      const titles = state.category.map(c => c.label).join('>')
      const reFormattedString = titles.replace('>すべてのジャンル', '')
      emit('updateCategoryTitles', reFormattedString)
    }

    function init() {
      emit('update:modelValue', {})
      state.category = []
      state.categoryOptions = []
      return props
        .getCategoryApi({
          market: props.market,
          amazontree: props.amazontree
        })
        .then((res) => {
          if (res.data?.code === 20000) {
            geneOption(res.data.data.category)
            emit('update:modelValue', formatCategoryResult())
            updateCategoryLabel()
          }
        })
    }

    const throttleHandleClick = debounce(handleClick, 500)

    function handleClick(disabled, pid, index) {
      if (disabled) {
        return
      }
      const length = state.categoryOptions.length
      const deleteNum = length - 1 - index
      state.categoryOptions.splice(index + 1, deleteNum)
      state.category.splice(index + 1, deleteNum)
      emit('update:modelValue', formatCategoryResult())
      function all0() {
        const map = {
          rakuten: '1#0@',
          yahoo: '2#0@',
          amazon: props.amazontree ? '3#0@' : 0
        }
        return map[props.market]
      }

      if (pid !== all0()) {
        if (
          state.category.length >= 2 &&
          pid === state.category[state.category.length - 2].value
        ) {
          return
        }
        state.loading = true
        return props
          .getCategoryApi({
            market: props.market,
            cid_path: pid,
            amazontree: props.amazontree
          })
          .then((res) => {
            if (res.data?.code === 20000) {
              geneOption(res.data.data.category)
              state.loading = false
              updateCategoryLabel()
            }
          })
      }
    }

    async function handleClickByCid(cid) {
      for (
        let i = 0;
        i < state.categoryOptions[state.categoryOptions.length - 1].length;
        i++
      ) {
        const item = state.categoryOptions[state.categoryOptions.length - 1][i]
        if (item.value === cid) {
          state.category[state.category.length - 1] = item
          await handleClick(
            item.disabled,
            item.value,
            state.category.length - 1
          )
          break
        }
      }
    }
    function formatCategoryResult() {
      const len = state.category.length
      if (len === 1) {
        return { ...state.category[len - 1], level: len }
      } else {
        if (state.category[len - 1].value === state.category[len - 2].value) {
          return { ...state.category[len - 2], level: len - 1 }
        } else {
          return { ...state.category[len - 1], level: len }
        }
      }
    }

    function geneOption(option) {
      const formatOption = []
      let exitDefault = false
      option.forEach((item1) => {
        if (item1.selected === 1) {
          state.category.push({
            label: item1.cid_name,
            value: item1.cid_path,
            isParent: item1.is_parent,
            disabled: item1.flag === 3
          })
          exitDefault = true
        }
        const obj = {
          label: item1.cid_name,
          value: item1.cid_path,
          isParent: item1.is_parent,
          disabled: item1.flag === 3
        }
        formatOption.push(obj)
      })
      if (formatOption.length > 0) {
        if (!exitDefault) {
          state.category.push({
            ...formatOption[0]
          })
        }
        state.categoryOptions.push(formatOption)
      }
    }

    return {
      state,
      ...toRefs(state),
      handleClick,
      throttleHandleClick,
      init,
      handleClickByCid,
      updateCategoryLabel
    }
  }
}
</script>
<style scoped lang="scss">
.splitLine {
  border-bottom: 1px dashed black;
  height: 2px;
  margin: 0 auto;
  width: 100%;
}

.bold {
  align-items: center;
  color: #000;
  display: flex;
  font-size: 12px;
  font-weight: 700;
}

.orange {
  color: #f47459;
  font-size: 12px;
  font-weight: 700;
}

:deep(.el-row) {
  margin-bottom: 8px;
}
</style>
