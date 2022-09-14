<template>
  <div>
    <el-row v-for="(option, index) in categoryOptions" :key="index">
      <el-select :style="{width: '100%',maxWidth:maxWidth}" v-model="category[index]">
        <el-option
          v-for="item in option"
          :key="item.value"
          :label="item.label"
          :value="item.value"
          @click="handleClick(item.value, index, item.isParent)"
        />
      </el-select>
    </el-row>
  </div>
</template>
<script>
import { watch, reactive, toRefs } from 'vue'
import { getChildCategory } from 'src/api/dashboard.js'

export default {
  name: 'Category',
  props: {
    market: {},
    getCategoryApi: {}
  },
  setup(props, { emit }) {
    const state = reactive({
      category: [],
      categoryOptions: [],
      categoryInfo: []
    })

    function init() {
      state.category = []
      state.categoryOptions = []
      state.categoryInfo = []
      props.getCategoryApi({ market: props.market }).then((res) => {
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
      state.categoryInfo.splice(index + 1, deleteNum)
      emit('update:modelValue', formatCategoryResult())
      if (pid && isParent) {
        getChildCategory({ cid: pid }).then((res) => {
          if (res.data?.code === 20000) {
            geneOption(res.data.data)
          }
        })
      }
    }

    function formatCategoryResult() {
      const len = state.category.length
      if (state.category[len - 1] !== 0) {
        return state.category[len - 1]
      } else {
        return state.category[len - 2]
      }
    }

    function formatCategoryInfoResult() {
      const len = state.category.length
      if (state.category[len - 1] !== 0) {
        return state.categoryInfo[len - 1]
      } else {
        return state.categoryInfo[len - 2]
      }
    }

    function geneOption(option) {
      const formatOption = []
      let exitDefault = false
      option.forEach((item1) => {
        if (item1.selected === 1) {
          state.category.push(item1.cid)
          exitDefault = true
        }
        const obj = {
          label: item1.cname,
          value: item1.cid,
          isParent: item1.isParent
        }
        formatOption.push(obj)
      })
      if (formatOption.length > 0) {
        if (!exitDefault) {
          state.category.push(formatOption[0].value)
        }
        state.categoryOptions.push(formatOption)
      }
    }

    return {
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
