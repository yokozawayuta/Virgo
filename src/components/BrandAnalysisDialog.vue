<template>
    <el-dialog-v2
      v-model="showDialog"
      style="width: 60vh"
      :title="title"
      top="20vh"
      :append-to-body="true"
      modal-class="nint-dialog"
      :modal="false"
      v-bind="$attrs"
    >
      <template #header>
        <div class="dialog-title">
          {{ $t('$brandAnalysisUpgrade') }}
        </div>
      </template>
      <div class="dialog-text-container">
        <div class="dialog-text">
          {{ $t('$brandAnalysisText') }}
        </div>
      </div>

      <div class="dialog-text dialog-text-strong">
        {{ $t('$brandAnalysisText2') }}
      </div>

      <div class="img-container">
        <div class="sub-container">
          <svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="m12 4c4.4183 0 8 3.58172 8 8 0 4.4183-3.5817 8-8 8-4.41828 0-8-3.5817-8-8 0-4.41828 3.58172-8 8-8zm3.3584 5.64645c-.1735-.17357-.443-.19285-.6378-.05786l-.0693.05786-3.6513 3.65155-1.64645-1.6467-.06924-.0578c-.19487-.135-.4643-.1158-.63786.0578-.17357.1736-.19285.443-.05786.6379l.05786.0692 1.99995 2 .0693.0579c.1705.1181.3981.1181.5686 0l.0693-.0579 4.0048-4.0048.0579-.0693c.135-.1949.1157-.46429-.0579-.63785z" fill="#224996"/>
          </svg>
          <div class="dialog-text dialog-text-primary">
            {{ $t('$brandAnalysisText3') }}
          </div>
        </div>
        <img src="~assets/img/brand_graph.png">
      </div>

      <div class="img-container">
        <div class="sub-container">
          <svg fill="none" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
            <path d="m12 4c4.4183 0 8 3.58172 8 8 0 4.4183-3.5817 8-8 8-4.41828 0-8-3.5817-8-8 0-4.41828 3.58172-8 8-8zm3.3584 5.64645c-.1735-.17357-.443-.19285-.6378-.05786l-.0693.05786-3.6513 3.65155-1.64645-1.6467-.06924-.0578c-.19487-.135-.4643-.1158-.63786.0578-.17357.1736-.19285.443-.05786.6379l.05786.0692 1.99995 2 .0693.0579c.1705.1181.3981.1181.5686 0l.0693-.0579 4.0048-4.0048.0579-.0693c.135-.1949.1157-.46429-.0579-.63785z" fill="#224996"/>
          </svg>
          <div class="dialog-text dialog-text-primary">
            {{ $t('$brandAnalysisText4') }}
          </div>
        </div>
        <img src="~assets/img/brand_table.png">
      </div>

      <template #footer>
        <div class="dialog-footer b-flex b-justify-end">
          <el-button
            class="confirm-button"
            @click="closeDialog"
          >
            {{ $t('$confirm2') }}
          </el-button>
        </div>
      </template>
    </el-dialog-v2>
  </template>
  <script>

  import { reactive, toRefs } from 'vue'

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
    setup() {
      const state = reactive({
        showDialog: false
      })
      function openDialog() {
        state.showDialog = true
      }
      function closeDialog() {
        state.showDialog = false
      }
      return {
        ...toRefs(state),
        openDialog,
        closeDialog
      }
    }
  }
  </script>

<style lang="scss" scoped>
.nint-dialog {
  .dialog-text-container {
    display: flex;
  }

  .dialog-text {
    color: #000;
    font-size: 14px;
    font-weight: 600;

    &-primary {
      color: #224996;
      margin-left: 8px;
    }

    &-strong {
      color: #F47459;
    }
  }

  .img-container {
    margin-top: 24px;
    max-width: 100%;

    .sub-container {
      align-items: center;
      display: flex;
      margin-bottom: 4px;
    }

    img {
      display: block;
      height: auto;
      max-width: 100%;
    }
  }

  .img-container + .img-container {
    margin-top: 24px;
  }

  .confirm-button {
    background: #2D6FAE;
    border: 1px solid #33699F;
    color: #FFF;
    padding: 8px 10px;
  }
}
</style>
