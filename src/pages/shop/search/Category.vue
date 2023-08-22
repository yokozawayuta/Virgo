<template>
  <div>
    <el-row
      v-for="(option, index) in categoryOptions"
      :key="index"
      style="display: inline-block"
    >
      <div class="b-flex">
        <el-select
          v-model="category[index]"
          value-key="value"
          class="autoWidth-select"
          :disabled="loading"
        >
          <template #prefix>
            {{
              (option.find((s) => s.value === category[index].value) || {})
                .label
            }}
          </template>

          <el-option
            v-for="item in option"
            :key="index + '' + item.value"
            :label="item.label"
            :value="item"
            :disabled="item.disabled"
            @click="
              throttleHandleClick(
                item.disabled,
                item.value,
                index,
                item.isParent
              )
            "
          />
        </el-select>

        <div v-if="loading && index === categoryOptions.length - 1">
          <div class="loaderWrapper-inline">
            <div class="loader-inline" style="width: 15px; height: 15px"></div>
          </div>
        </div>
      </div>
    </el-row>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { getChildrenList as getCategoryApi } from 'src/api/genre.js'
import { $t } from 'src/boot/i18n'
export default {
  name: 'NCategory',
  props: {
    market: {}
  },
  setup(props, { emit }) {
    const state = reactive({
      category: [],
      categoryOptions: [],
      loading: false
    })

    function init() {
      emit('update:modelValue', {})
      state.category = []
      state.categoryOptions = []
      return getCategoryApi({
        market: props.market === 'amazon' ? 'amazontree' : props.market,
        product_type: 'all'
      }).then((res) => {
        if (res.data?.code === 20000) {
          res.data.data.children.unshift({
            cid_path: all0(),
            title: 'All',
            is_parent: false,
            status: {
              type: 0,
              time: ''
            },
            children: []
          })
          geneOption(res.data.data.children)
          emit('update:modelValue', formatCategoryResult())
        }
      })
    }

    // function debounce(fn, delay, immediate) {
    //   let timer
    //   let result
    //   return function (...args) {
    //     if (timer) clearTimeout(timer)

    //     if (immediate) {
    //       // 如果timer存在，说明第二次调用的时候还没到delay时间，因为如果超过delay时间
    //       // timer会被赋值为null，所以这个时候我们不应该执行fn，应该重新设置一个定时器
    //       // 但如果是一次的时候，因为还没有设过定时器，所以这里timer会是undefined
    //       if (timer) {
    //         timer = setTimeout(() => (timer = null), delay)
    //       } else {
    //         result = fn.apply(this, args)
    //         return result
    //       }
    //     } else {
    //       timer = setTimeout(() => fn.apply(this, args), delay)
    //     }
    //   }
    // }
    const throttleHandleClick = function (...args) {
      state.loading = true
      handleClick(...args)
    }

    function handleClick(disabled, pid, index, isParent) {
      if (disabled) {
        state.loading = false
        return
      }
      const length = state.categoryOptions.length
      const deleteNum = length - 1 - index
      state.categoryOptions.splice(index + 1, deleteNum)
      state.category.splice(index + 1, deleteNum)
      emit('update:modelValue', formatCategoryResult())
      if (!isParent) {
        state.loading = false
        return
      }
      if (pid !== all0()) {
        if (
          state.category.length >= 2 &&
          pid === state.category[state.category.length - 2].value
        ) {
          return
        }
        state.loading = true
        return getCategoryApi({
          market: props.market === 'amazon' ? 'amazontree' : props.market,
          cid_path: pid,
          product_type: 'all'
        })
          .then((res) => {
            if (res.data?.code === 20000) {
              if (res.data.data.children.length > 0) {
                res.data.data.children.unshift({
                  cid_path: pid,
                  title: 'All',
                  is_parent: false,
                  status: {
                    type: 0,
                    time: ''
                  },
                  children: []
                })
                geneOption(res.data.data.children)
              }
            }
          })
          .finally(() => {
            state.loading = false
          })
      }
    }

    async function handleClickByCid(cidPath) {
      for (
        let i = 0;
        i < state.categoryOptions[state.categoryOptions.length - 1].length;
        i++
      ) {
        const item = state.categoryOptions[state.categoryOptions.length - 1][i]
        if (item.value === cidPath) {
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
        if (item1.is_checked === 1) {
          state.category.push({
            label: geneTreeLabel(item1.title, item1.status),
            value: item1.cid_path,
            isParent: item1.is_parent,
            disabled: item1.disabled || false
          })
          exitDefault = true
        }
        const obj = {
          label: geneTreeLabel(item1.title, item1.status),
          value: item1.cid_path,
          isParent: item1.is_parent,
          disabled: item1.disabled || false
        }
        if (item1.status.type === 0) {
          formatOption.push(obj)
        }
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

    function all0() {
      const map = {
        rakuten: '1#0@',
        yahoo: '2#0@',
        amazon: '3#0@'
      }
      return map[props.market]
    }

    function geneTreeLabel(label, status) {
      if (status.type === 0) {
        return label
      } else if (status.type === 1) {
        // state.time  = '2014-09-01'
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition26') + ')'
      } else if (status.type === 2) {
        const timeArr = status.time.split('-')
        const time = timeArr[0].slice(2, 5) + timeArr[1]
        return label + '(' + time + $t('$condition27') + ')'
      }
    }

    return {
      state,
      ...toRefs(state),
      handleClick,
      throttleHandleClick,
      init,
      handleClickByCid
    }
  }
}
</script>
<style></style>
<style scoped lang="scss">
.autoWidth-select {
  min-width: 200px;
}

:deep(.autoWidth-select .el-input__prefix) {
  border: 1px solid #fff0;
  box-sizing: border-box;
  height: 32px;
  left: 0;
  line-height: 32px;
  min-width: 142px;
  position: relative;
  visibility: hidden;
}

:deep(.autoWidth-select input) {
  left: 20px;
  position: absolute;
}

:deep(.autoWidth-select .el-input) {
  width: unset !important;
}
</style>
