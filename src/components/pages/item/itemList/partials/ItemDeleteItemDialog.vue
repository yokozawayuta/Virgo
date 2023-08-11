<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$caution')"
      width="600px"
      :before-close="hideDialog"
    >
      <span v-if="checkedName.length == 1">
        <span v-for="(item, index) in checkedName" :key="index">
          {{ unescapeHtml(trim(item)) }}
          <span v-if="index != Object.keys(checkedName).length - 1">・</span>
        </span>
      </span>
      <span v-else>{{ checkedName.length }}{{ $t('$item') }}</span>
      <span>{{ $t('$deleteItem') }}</span>
      <template #footer>
        <span class="dialog-footer orange">
          <el-button
            class="q-mr-md"
            @click="hideDialog"
            style="color: black; width: 120px"
          >
            Cancel
          </el-button>
          <el-button
            class="q-ml-md"
            type="primary"
            @click="delItem"
            style="color: black; width: 120px"
          >
            OK
          </el-button>
        </span>
      </template>
    </el-dialog-v2>
  </div>
</template>
<script>
import { defineComponent, ref, inject } from 'vue'

export default defineComponent({
  name: 'DeleteDialog',
  props: {
    checkedName: {
      default: []
    },
    unique_item_codes: {
      default: []
    }
  },
  setup(_, { emit }) {
    const isShow = ref(inject('showDialog'))
    const delItem = () => {
      emit('delItem')
    }
    const hideDialog = () => {
      isShow.value = false
    }
    const trim = (string) => {
      if (string?.length > 50) {
        const trimmed = string.slice(0, 50) + '...'
        return trimmed
      } else {
        return string
      }
    }

    const unescapeHtml = (str) => {
      if (typeof str !== 'string') return str

      const patterns = {
        '&lt;': '<',
        '&gt;': '>',
        '&amp;': '&',
        '&quot;': '"',
        '&#x27;': "'",
        '&#x60;': '`',
        '&times;': '×',
        '&plusmn;': '±',
        '&copy;': '©',
        '&reg;': '®',
        '&yen;': '¥',
        '&deg;': '°',
        '&larr;': '←',
        '&uarr;': '↑',
        '&rarr;': '→',
        '&darr;': '↓',
        '&hellip;': '…'
      }
      return str.replace(
        /&(lt|gt|amp|quot|#x27|#x60|times|plusmn|copy|reg|yen|deg|larr|uarr|rarr|darr|hellip);/g,
        function (match) {
          return patterns[match]
        }
      )
    }

    return {
      unescapeHtml,
      trim,
      isShow,
      delItem,
      hideDialog
    }
  }
})
</script>
<style scoped lang="scss">
#dialog {
  :deep(.el-dialog) {
    border: 2px solid #999;
  }

  :deep(.el-dialog__body) {
    padding: 20px;
    z-index: 999;
  }

  :deep(.el-dialog__header) {
    background: #1062cb;
    color: white;
    display: flex;
    font-size: 16px;
    font-weight: 700;
    height: 40px;
    margin-right: 0;
    padding: 8px 8px 8px 16px;
  }

  :deep(.el-dialog__footer) {
    display: flex;
    justify-content: center;
    padding-top: 0;
  }

  :deep(.el-dialog__title) {
    color: white;
    font-size: 16px;
    font-weight: 700;
  }

  :deep(.el-dialog__headerbtn .el-dialog__close) {
    color: white;
    top: -13px;
  }
}
</style>
