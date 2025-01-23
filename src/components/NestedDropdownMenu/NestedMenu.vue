<template>
  <ul class="menu">
    <li
      v-for="(item, index) in menuData"
      :key="item.value"
      @mouseenter="toggleDropdown(index)"
      @mouseleave="toggleDropdown(index)"
      @click="handleClickMenu(item.value)"
    >
      <span class="nested-label">
        {{ item.name }}
        <font-awesome-icon
          v-if="item.children"
          :icon="['fas', 'caret-right']"
          class="nested-icon"
        />
      </span>
      <!-- 子要素が存在する場合、再帰的にレンダリング -->
      <NestedMenu
        v-if="item.children && dropdownIndex === index"
        :menuData="item.children"
        @onSelect="handleClickMenu"
        class="menu sub-menu"
      />
    </li>
  </ul>
</template>

<script>
import { defineComponent, reactive, toRefs } from 'vue'

export default defineComponent({
  name: 'NestedMenu',
  props: {
    menuData: {
      type: Array,
      required: true
    }
  },
  setup(props, { emit }) {
    const state = reactive({
      dropdownIndex: null
    })

    function toggleDropdown(index) {
      state.dropdownIndex = state.dropdownIndex === index ? null : index
    }

    function handleClickMenu(value) {
      emit('onSelect', value)
    }

    return {
      ...toRefs(state),
      toggleDropdown,
      handleClickMenu
    }
  }
})
</script>

<style lang="scss" scoped>
.menu {
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgb(0 0 0 / 10%);
  list-style: none;
  margin: 0;
  padding: 0;
  position: relative;
  white-space: nowrap;
  width: 215px;
}

.nested-label {
  align-items: center;
  box-sizing: border-box;
  color: #666;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  padding: 8px 16px;
  white-space: normal;
  word-wrap: break-word;
}

.nested-label:hover {
  background-color: #f5f7fa;
}

.nested-icon {
  margin-left: auto;
}

/* サブメニューのスタイル */
.sub-menu {
  display: block;
  height: auto;
  left: 100%;
  margin: 0;
  min-height: 100%; /* 親メニューと同じ高さを最低限に設定 */
  padding: 0;
  position: absolute;
  top: 0;
}
</style>
