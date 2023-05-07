<template>
  params.catalogId:{{ catalogId }}
  <Breadcrumb />
  <FolderCondition />
  <FolderList />
  <SampleLink />
</template>

<script>
import { defineComponent, ref } from 'vue'
import SampleLink from '../component/SampleLink'
import FolderCondition from './FolderCondition'
import FolderList from './FolderList'
import Breadcrumb from '../component/Breadcrumb'

export default defineComponent({
  name: 'CatalogListIndex',
  components: {
    SampleLink,
    FolderCondition,
    FolderList,
    Breadcrumb
  },
  props: {
    result: {
      default() {
        return []
      }
    },
    categoryColumns: {}
  },
  emits: ['download', 'chartSearch'],
  setup(props, { emit }) {
    const catalogId = ref(history.state.catalogId)
    return {
      catalogId
    }
  }
})
</script>

<style lang="scss" scoped></style>
