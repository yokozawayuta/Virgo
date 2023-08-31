<template>
  <el-table-column
    :class-name="Col.fitColumn ? '' : 'leave-alone'"
    :sortable="Col.sortable || false"
    :sort-orders="['ascending', 'descending']"
    :width="Col.width"
    :min-width="Col.minWidth"
    :label="Col.label"
    :prop="Col.prop"
    :fixed="Col.fixed"
    :resizable="false"
    :align="Col.align ? Col.align : 'center'"
    :header-align="'center'"
    :type="Col?.type"
    :selectable="Col.selectable"
  >
    <template v-if="Col?.children?.length > 0">
      <TableColumn
        v-for="(item, index) in Col?.children"
        :key="index"
        :Col="item"
      ></TableColumn>
    </template>
    <template #header v-if="Col?.headerRender">
      <Extend :render="Col?.headerRender"></Extend>
    </template>
    <template #default="scope" v-if="Col?.render">
      <Extend
        :render="Col?.render"
        :params="scope.row"
        :index="scope.$index"
      ></Extend>
    </template>
  </el-table-column>
</template>
<script>
import { defineComponent } from 'vue'

import Extend from './Extend.vue'

export default defineComponent({
  name: 'TableColumn',
  components: { Extend },
  props: {
    Col: {
      type: Object
    }
  }
})
</script>
