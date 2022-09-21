<template>
  <div>
    <el-row v-for="(option, index) in categoryOptions" :key="index">
      <el-select
        :style="{ width: '100%', maxWidth: maxWidth }"
        v-model="category[index]"
        value-key="value"
      >
        <el-option
          v-for="item in option"
          :key="item.value"
          :label="item.label"
          :value="{ value: item.value, isParent: item.isParent }"
          :disabled="item.disabled"
          @click="handleClick(item.value, index, item.isParent)"
        />
      </el-select>
    </el-row>
  </div>
</template>
<script>
import { watch, reactive, toRefs } from 'vue'

export default {
  name: 'Category',
  props: {
    amazontree: {},
    market: {},
    getCategoryApi: {}
  },
  setup(props, { emit }) {
    const state = reactive({
      category: [],
      categoryOptions: []
    })

    function init() {
      state.category = []
      state.categoryOptions = []
      return props
        .getCategoryApi({ market: props.market, cid: 0, amazontree: props.amazontree })
        .then((res) => {
          if (res.data?.code === 20000) {
            geneOption(res.data.data)
          }
        })
    }

    function handleClick(pid, index, isParent) {
      const length = state.categoryOptions.length
      const deleteNum = length - 1 - index
      state.categoryOptions.splice(index + 1, deleteNum)
      state.category.splice(index + 1, deleteNum)
      emit('update:modelValue', formatCategoryResult())
      if (pid && isParent) {
        props
          .getCategoryApi({
            market: props.market,
            cid: pid,
            amazontree: props.amazontree
          })
          .then((res) => {
            if (res.data?.code === 20000) {
              geneOption(res.data.data)
            }
          })
      }
    }

    function formatCategoryResult() {
      const len = state.category.length
      if (state.category[len - 1] !== 0) {
        return { ...state.category[len - 1], level: len }
      } else {
        return { ...state.category[len - 2], level: len - 1 }
      }
    }

    function geneOption(option) {
      const formatOption = []
      let exitDefault = false
      option.forEach((item1) => {
        if (item1.selected === 1) {
          state.category.push({ value: item1.cid, isParent: item1.is_parent })
          exitDefault = true
        }
        const obj = {
          label: item1.cname,
          value: item1.cid,
          isParent: item1.is_parent,
          disabled: item1.flag === 3
        }
        formatOption.push(obj)
      })
      if (formatOption.length > 0) {
        if (!exitDefault) {
          state.category.push({
            value: formatOption[0].value.cid,
            isParent: formatOption[0].value.is_parent
          })
        }
        state.categoryOptions.push(formatOption)
      }
    }

    watch(
      () => props.market,
      () => {
        init()
      }
    )

    return {
      state,
      ...toRefs(state),
      handleClick
    }
  }
}
</script>
<style scoped lang="scss">
.splitLine {
  margin: 0 auto;
  border-bottom: 1px dashed black;
  height: 2px;
  width: 100%;
}

.bold {
  color: #000000;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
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
