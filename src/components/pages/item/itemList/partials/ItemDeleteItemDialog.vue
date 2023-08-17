<template>
  <div id="dialog">
    <el-dialog-v2
      v-model="isShow"
      :title="$t('$caution')"
      width="600px"
      :before-close="hideDialog"
      modal-class="nint-dialog"
      @keyup.enter="delItem"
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
        <span class="">
          <el-button class="q-mr-md" @click="hideDialog" style="width: 120px">
            {{ $t('$cancel') }}
          </el-button>
          <el-button
            class="q-ml-md"
            type="primary"
            @click="delItem"
            style="width: 120px"
          >
            {{ $t('$confirm') }}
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
<style scoped lang="scss"></style>
