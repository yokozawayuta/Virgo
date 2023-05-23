<template>
  <el-dialog
    v-model="isShow"
    title="商品比較方法"
    width="600px"
    :before-close="hideDialog"
  >
    <span>1. 商品一覧中の商品画像をクリックして比較バーに追加</span>
    <br />
    <span>2. 「比較」ボタンをクリック</span>
    <br />
    <span>3. 商品売上の過去データが出ます</span>
    <br />
    <span class="red">
      * ショップ分析と商品分析の商品を一緒に比較もできます
    </span>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="hideDialog">OK</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, inject } from 'vue'

export default defineComponent({
  name: 'DescriptionDialog',
  props: {
    checked: {
      default: []
    },
    checkedName: {
      default: []
    }
  },
  setup(_, { emit }) {
    const isShow = ref(inject('showDialog2'))
    const hideDialog = () => {
      isShow.value = false
    }
    return {
      isShow,
      hideDialog
    }
  }
})
</script>
<style scoped lang="scss"></style>
