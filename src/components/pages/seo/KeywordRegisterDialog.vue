<template>
    <el-dialog-v2
      v-model="showDialog"
      style="width: 60vh"
      :title="title"
      top="30vh"
      :append-to-body="true"
      modal-class="nint-dialog"
      :modal="false"
      v-bind="$attrs"
    >
      <template #header>
        <div class="dialog-title">
          {{ $t('$registerKeyword') }}
        </div>
      </template>

      <div class="dialog-body">
        <el-input
          v-model="keyword"
          :placeholder="$t('$registerKeywordPlaceholder')"
        />
      </div>

      <template #footer>
        <div class="dialog-footer b-flex b-justify-end">
          <el-button
            class="cancel-button"
            @click="closeDialog"
          >
            {{ $t('$cancel') }}
          </el-button>
          <el-button
            class="confirm-button"
            @click="submitKeyword"
          >
            {{ $t('$register') }}
          </el-button>
        </div>
      </template>
    </el-dialog-v2>
  </template>
  <script>

  import { reactive, toRefs } from 'vue'

  import { addSeoKeyWord } from 'src/api/seo'


  export default {
    props: {
      title: {
        type: String,
        default: ''
      },
      message: {
        type: String,
        default: ''
      }
    },
    emits: ['search'],
    setup(props, { emit }) {
      const state = reactive({
        showDialog: false,
        keyword: '',
        market: '',
        uniqueItemCode: ''
      })

      const openDialog = ({ market, uniqueItemCode }) => {
        state.market = market
        state.uniqueItemCode = uniqueItemCode
        state.showDialog = true
      }

      const closeDialog = () => {
        state.showDialog = false
        state.keyword = ''
      }

      const submitKeyword = async () => {
        await addSeoKeyWord({
          market: state.market,
          unique_item_code: state.uniqueItemCode,
          keyword: state.keyword
        })
        emit('search')

        closeDialog()
      }

      return {
        ...toRefs(state),
        openDialog,
        closeDialog,
        submitKeyword
      }
    }
  }
  </script>

<style lang="scss" scoped>
.nint-dialog {
  .dialog-text-container {
    display: flex;
  }

  .cancel-button {
    color: #606266;
    border: 1px solid #33699F;
    background: #FFF;
    padding: 8px 10px;
  }

  .confirm-button {
    color: #FFF;
    border: 1px solid #33699F;
    background: #2D6FAE;
    padding: 8px 10px;
  }
}
</style>
