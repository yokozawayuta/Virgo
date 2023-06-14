<template>
  <span ref="props">
    <ElTooltip
      :content="$t('$renameCatalog')"
      effect="light"
      :offset="Number(1)"
    >
      <q-icon
        name="fas fa-edit"
        style="color: #007de4; vertical-align: 0.03em"
        @click="openForm"
        v-if="isToggle"
      ></q-icon>
    </ElTooltip>
    <div class="n-input-wrapper" v-if="!isToggle">
      <el-input v-model="modelValue" ref="elInput" class="input" clearable>
        <template v-for="(_, name) in $slots" v-slot:[name]>
          <slot :name="name"></slot>
        </template>
      </el-input>
      <el-button @click="handleClick" class="btn">
        <slot name="button">
          {{ $t('$change') }}
        </slot>
      </el-button>
    </div>
  </span>
</template>
<script>
import { defineComponent, reactive, toRefs, inject, watch } from 'vue'
import { useRouter } from 'vue-router'

import { $t } from 'boot/i18n.js'
import { ElTooltip, ElMessage } from 'element-plus'

import { renameCatalog, RESPONSE_CODE_SUCCESS } from 'src/api/item.js'

export default defineComponent({
  name: 'RenameForm',
  setup() {
    const route = useRouter()
    const state = reactive({
      props: null,
      isToggle: true,
      market: route.currentRoute.value.query?.Cpage || 'rakuten',
      modelValue: '',
      refresh: inject('refresh')
    })
    const openForm = () => {
      const id = state.props.getAttribute('name').split(' ')[0]
      const title = state.props.getAttribute('name').split(' ')[1]
      const element = document.getElementById(id)
      element.style.display = 'none'
      state.isToggle = false
      state.modelValue = title
    }
    function handleClick() {
      const id = state.props.getAttribute('name').split(' ')[0]
      const element = document.getElementById(id)
      element.style.display = 'inline'
      state.isToggle = true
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
    watch(
      () => state.modelValue,
      (newVal) => {
        if (newVal === '') {
          state.isToggle = true
          const id = state.props.getAttribute('name').split(' ')[0]
          const element = document.getElementById(id)
          element.style.display = 'inline'
        }
      }
    )
    return {
      openForm,
      handleClick,
      ...toRefs(state)
    }
  },
  components: { ElTooltip }
})
</script>
<style scoped lang="scss">
.n-input-wrapper {
  text-align: left;
  display: inline-flex;
  align-items: center;
}
.btn {
  height: 34px !important;
  color: #fff;
  background-color: #337ab7;
  border-color: #2e6da4;
  margin-left: 0px;
  padding: 7px 12px !important;
  border-left: 0px;
  border-radius: 0 5px 5px 0 !important;
}
:deep(.input .el-input__wrapper) {
  border-right: 0px;
  border-radius: 5px 0 0 5px;
  width: 180px;
}
</style>
