<template>
  <FolderCondition />
  <FolderList />
  <SampleLink />
</template>

<script>
import { defineComponent } from 'vue'
import SampleLink from '../component/SampleLink'
import FolderCondition from './FolderCondition'
import FolderList from './FolderList'

export default defineComponent({
  name: 'CatalogList',
  components: {
    SampleLink,
    FolderCondition,
    FolderList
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
