<template>
  <span ref="props">
    <ElTooltip
      :content="$t('$renameCatalog')"
      effect="light"
      :offset="Number(1)"
      v-if="isToggle"
      popper-class="tooltip"
    >
      <q-icon
        name="fas fa-edit"
        style="color: #007de4; vertical-align: 0.03em"
        @click="openForm"
      ></q-icon>
    </ElTooltip>
    <div class="n-input-wrapper" v-else>
      <el-input
        v-model="modelValue"
        ref="elInput"
        class="input"
        clearable
        @keyup="onKeyup"
      ></el-input>
      <el-button @click="handleClick" class="btn">
        {{ $t('$change') }}
      </el-button>
    </div>
  </span>
</template>
<script>
import { defineComponent, reactive, toRefs, inject, watch } from 'vue'
import { useRoute } from 'vue-router'

import { $t } from 'boot/i18n.js'
import { ElTooltip, ElMessage } from 'element-plus'

import { renameCatalog, RESPONSE_CODE_SUCCESS } from 'src/api/item.js'

export default defineComponent({
  name: 'RenameForm',
  components: { ElTooltip },
  setup() {
    const route = useRoute()
    const state = reactive({
      props: null,
      isToggle: true,
      market: route.query?.Cpage || 'rakuten',
      modelValue: '',
      beforeTitle: '',
      beforeKey: null,
      refresh: inject('refresh'),
      closeRename: inject('closeRename')
    })
    const openForm = () => {
      const id = state.props.getAttribute('name').split(' ')[0]
      const titleSplit = state.props.getAttribute('name').split(' ')
      titleSplit.shift()
      const title = titleSplit.join(' ')
      const element = document.getElementById(id)
      element.style.display = 'none'
      state.isToggle = false
      state.modelValue = title
      state.beforeTitle = title
    }
    function handleClick() {
      const id = state.props.getAttribute('name').split(' ')[0]
      const element = document.getElementById(id)
      element.style.display = 'inline'
      state.isToggle = true
      if (state.modelValue === state.beforeTitle || state.modelValue === '') {
        return
      }
      const params = {
        market: state.market,
        catalog_id: id,
        catalog_title: state.modelValue
      }
      renameCatalog(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            state.refresh = true
            ElMessage.success($t('$simpleSuccess'))
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }

    const onKeyup = (e) => {
      if (
        e.key === 'Escape' ||
        (state.beforeKey === 'Backspace' &&
          e.key === 'Backspace' &&
          state.modelValue === '')
      ) {
        state.isToggle = true
        const id = state.props.getAttribute('name').split(' ')[0]
        const element = document.getElementById(id)
        element.style.display = 'inline'
      } else if (state.beforeKey === 'Enter' && e.key === 'Enter') {
        handleClick()
      }
      state.beforeKey = e.key
    }
    watch(
      () => state.closeRename,
      (newVal) => {
        if (newVal) {
          state.isToggle = true
          document
            .querySelectorAll('.cell div span')
            .forEach(function (element) {
              element.style.display = 'inline'
            })
        }
      }
    )
    return {
      onKeyup,
      openForm,
      handleClick,
      ...toRefs(state)
    }
  }
})
</script>
<style scoped lang="scss">
.n-input-wrapper {
  align-items: center;
  display: inline-flex;
  text-align: left;
}

.btn {
  background-color: #337ab7;
  border-color: #2e6da4;
  border-left: 0;
  border-radius: 0 5px 5px 0 !important;
  color: #fff;
  height: 34px !important;
  margin-left: 0;
  padding: 7px 12px !important;
}

:deep(.input .el-input__wrapper) {
  border-radius: 5px 0 0 5px;
  border-right: 0;
  width: 300px;
}
</style>
