<template>
  <Breadcrumb />
  <FolderCondition />
  <FolderList ref="listRef" />
</template>

<script>
import { defineComponent } from 'vue'
import Breadcrumb from '../component/Breadcrumb'
import FolderCondition from './FolderCondition'
import FolderList from './FolderList'

export default defineComponent({
  name: 'CatalogListIndex',
  components: {
    Breadcrumb,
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
  emits: [],
  setup(props, { emit }) {
    return {}
  }
})
</script>

<style lang="scss" scoped></style>
