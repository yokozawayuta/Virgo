<template>
  <el-dialog
    v-model="visible"
    title="フォルダを新規作成"
    @closed="handleClosed"
    :z-index="5001"
  >
    <el-input v-model="folderName" placeholder="フォルダ名を入力" />

    <template #footer>
      <el-button @click="handleClosed">キャンセル</el-button>
      <el-button type="primary" @click="submit">作成</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { ref, watch } from 'vue'

export default {
  name: 'CreateFolderModal',
  props: {
    modelValue: {
      type: Boolean,
      required: true
    }
  },
  emits: ['update:modelValue', 'submit'],
  setup(props, { emit }) {
    const visible = ref(props.modelValue)
    const folderName = ref('')

    watch(
      () => props.modelValue,
      (val) => {
        visible.value = val
        if (val) folderName.value = ''
      }
    )

    const handleClosed = () => {
      folderName.value = ''
      emit('update:modelValue', false)
    }

    const submit = () => {
      if (folderName.value.trim()) {
        emit('submit', folderName.value.trim())
        emit('update:modelValue', false)
      }
    }

    return {
      visible,
      folderName,
      close,
      submit,
      handleClosed
    }
  }
}
</script>
