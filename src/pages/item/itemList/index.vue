<template>
  <Breadcrumb :catalogTitle="catalogTitle" :filterKeyword="filterKeywordRef" />
  <div class="b-flex">
    <div class="tab2 active2">
      <span @click="switchTab">
        <q-icon name="fas fa-cubes"></q-icon>
        商品一覧
      </span>
    </div>
  </div>
  <div class="main-box">
    <Condition />
    <ResultTable
      :filterKeywordRef="filterKeywordRef"
      @download="handleDownload"
    />
  </div>
</template>

<script>
import { defineComponent, ref, provide } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import Condition from './Condition'
import ResultTable from './Table'

export default defineComponent({
  components: {
    Breadcrumb,
    Condition,
    ResultTable
  },
  setup() {
    const showDialogRef = ref(false)
    provide('showDialog', showDialogRef)
    const showDialog2Ref = ref(false)
    provide('showDialog2', showDialog2Ref)
    const showDialog3Ref = ref(false)
    provide('showDialog3', showDialog3Ref)
    const catalogId = ref(history.state.catalogId)
    const catalogTitle = ref(history.state?.catalogTitle)
    const filterKeywordRef = ref(history.state?.catalogName)

    // function handleDownload(type) {
    //   const params = { ...state.condition, is_xls: type === 'xls' ? 1 : 0 }

    //   if (!isSupported('ArrayBuffer') || !isSupported('Blob')) {
    //     dlDataByHref(params)
    //   } else {
    //     dlData(params).then((resp) => {
    //       try {
    //         let data = {}
    //         const res = resp.data
    //         const enc = new TextDecoder('utf-8')
    //         data = JSON.parse(enc.decode(new Uint8Array(res))) || {}
    //         if (data?.code) {
    //           if (
    //             data.code === CODE.DATE_NO_AUTH ||
    //             data.code === CODE.CID_NO_AUTH ||
    //             data.code === CODE.PARAMSERROR
    //           ) {
    //             store.commit('example/setError', $t('$paramsInValid'))
    //           } else if (data.code === CODE.DL_NO_AUTH) {
    //             store.commit('example/setError', data.message)
    //           }
    //           return
    //         }
    //       } catch {
    //         const arrayBufferView = new Uint8Array(resp.data)
    //         if (type === 'csv') {
    //           download(
    //             new Blob([resp.data], { type: 'text/csv;charset=utf-8' }),
    //             new Date().getTime() + '.csv'
    //           )
    //         } else if (type === 'xls') {
    //           const result = new Blob([arrayBufferView], {
    //             type: 'application/vnd.ms-excel;charset=utf-8'
    //           })
    //           download(result, new Date().getTime() + '.xlsx')
    //         }
    //       }
    //     })
    //   }
    // }

    return {
      catalogId,
      catalogTitle,
      filterKeywordRef
      // handleDownload
    }
  }
})
</script>

<style lang="scss" scoped>
.main-box {
  border: 1px solid transparent;
  padding: 0 20px 20px;
  background: white;
  box-shadow: 0 2px 3px rgb(0 0 0 / 15%);
}
</style>
