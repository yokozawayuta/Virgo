<template>
  <div :id="chartId + 'Frame'">
    <div class="Frameborder">
      <div
        :class="[
          'header',
          collapse && isCollapse ? 'slide-down' : '',
          collapse && !isCollapse ? 'slide-up' : ''
        ]"
        @click="handleClick"
      >
        <h4>
          <slot name="title"></slot>
        </h4>
        <q-space />

        <slot name="btns">
          <!-- prettier-ignore -->
          <NormalBtn class="btn" label="並替" @click.stop="sort()" :class="{ 'active': isActive }"></NormalBtn>
          <NormalBtn class="btn" label="削除" @click.stop="del()"></NormalBtn>
        </slot>
      </div>
      <div class="main" v-show="!isCollapse">
        <slot name="content"></slot>
      </div>
      <div class="b-flex b-justify-center main" v-if="collapse && isCollapse">
        <q-icon name="fas fa-chevron-down" style="color: #ccc"></q-icon>
      </div>
    </div>
  </div>
</template>
<script>
import NormalBtn from 'src/components/NormalBtn'
import { defineComponent, reactive, toRefs, ref } from 'vue'

export default defineComponent({
  name: 'TableFrame',
  props: {
    chartId: {
      type: String
    },
    collapse: {
      default: false
    }
  },
  components: {
    NormalBtn
  },
  emits: ['openDialog', 'showOrder'],
  setup(props, { emit }) {
    const state = reactive({
      isActive: false
    })
    const sort = () => {
      emit('showOrder')
      state.isActive = !state.isActive
    }
    const del = () => {
      emit('openDialog')
    }

    const isCollapse = ref(false)
    function handleClick() {
      if (props.collapse) {
        isCollapse.value = !isCollapse.value
        emit('resize')
      }
    }
    return {
      handleClick,
      isCollapse,
      sort,
      del,
      ...toRefs(state)
    }
  }
})
</script>
<style lang="scss" scoped>
.header {
  background-image: linear-gradient(to right bottom, #116bdb 0%, #0d54ac 100%);
  background-repeat: repeat-x;

  border: 1px solid #ddd;
  box-sizing: border-box;
  border-radius: 8px 8px 0px 0px;
  height: 52px;
  display: flex;
  align-items: center;
}

h4 {
  color: white;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
  margin-left: 15px;
  :deep(.q-icon) {
    color: rgba(13, 84, 172, 0.1) !important;
    text-shadow: 1px 1px 2px #116bdb, 0 0 0 #0a4186;
  }
}
.btn {
  margin-left: 3px;
  :deep(span) {
    font-size: 14px;
  }
}
.btn:last-of-type {
  margin-right: 15px;
}
.btn.active {
  background-color: #337ab7;
  color: #fff;
}
.main {
  margin: 1px;
  border-top: unset;
  border-radius: 0px 0px 8px 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
.slide-up {
  cursor: url(src/assets/img/cursor-slideup-gray.ico), auto;
}
.slide-down {
  cursor: url(src/assets/img/cursor-slidedown-gray.ico), auto;
}
</style>
