<template>
  <Breadcrumb />
  <FolderCondition />
  <FolderList />
  <SampleLink />
</template>

<script>
import { defineComponent } from 'vue'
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
    return {}
  }
})
</script>

<style lang="scss" scoped></style>
