<template>
  <div class="b-flex">
    <div class="select-content" style="position: relative">
      <span class="title" :id="'title' + Id">
        {{ title }}
      </span>
      <select
        class="select"
        name="makerAmount"
        v-bind="$attrs"
        :value="modelValue"
        :disabled="disabled"
        @change="changeSelect"
        :id="Id"
      >
        <option
          v-for="item in dataList"
          :value="item.value"
          :key="item.value"
          @update:modelValue="changeSelect"
          :disabled="item.disabled"
        >
          {{ item.label }}
        </option>
      </select>

      <div
        :style="{
          position: 'absolute',
          top: titleHeight,
          right: '-25px',
          height,
          'overflow-y': 'hidden'
        }"
        class="tooltip"
        :id="'select-tooltip' + Id"
      >
        <div v-for="item in dataList" :key="item.value">
          <div :style="{ height: optionHeight }" class="b-flex">
            <Tooltip :msg="item.tooltip" v-if="item.tooltip"></Tooltip>
            <div v-else></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { defineComponent, onMounted, onUnmounted, ref } from 'vue'

import { debounce } from 'lodash'

import Tooltip from 'src/components/Tooltip.vue'
export default defineComponent({
  name: 'NStatSelect',
  props: ['modelValue', 'dataList', 'title', 'Id', 'disabled', 'tooltip'],
  components: { Tooltip },
  setup(prop, { emit }) {
    function changeSelect(value) {
      const myselect = document.getElementById(prop.Id)
      const index = myselect.selectedIndex
      emit('update:modelValue', myselect.options[index].value)
    }

    const height = ref(0)
    const optionHeight = ref(0)
    const titleHeight = ref(0)
    function move() {
      const myselect = document.getElementById(prop.Id)
      const scrollTop = myselect.scrollTop
      const myselect2 = document.getElementById('select-tooltip' + prop.Id)
      myselect2.scrollTop = scrollTop
    }

    const debounceMove = debounce(function () {
      move()
    }, 50)
    onMounted(() => {
      const myselect = document.getElementById(prop.Id)
      if (myselect) {
        myselect.addEventListener('scroll', debounceMove)
        height.value = myselect.getBoundingClientRect().height + 'px'
        const children = myselect.getElementsByTagName('option')
        if (children.length > 0) {
          optionHeight.value = children[0].getBoundingClientRect().height + 'px'
        }
      }
      const title = document.getElementById('title' + prop.Id)
      if (title.getBoundingClientRect().width > 0) {
        titleHeight.value = title.getBoundingClientRect().height + 2 + 'px'
      }
    })
    onUnmounted(() => {
      const myselect = document.getElementById(prop.Id)

      if (myselect) {
        myselect.removeEventListener('scroll', debounceMove)
      }
    })
    return {
      changeSelect,
      height,
      optionHeight,
      titleHeight
    }
  }
})
</script>
<style lang="scss" scoped>
.select-content {
  text-align: center;
  width: 100%;
}

.title {
  color: rgb(0 0 0 / 40%);
  font-size: 12px;
  font-weight: 700;
  margin: 4px 0;
}

.select {
  appearance: none;
  border: 1px solid #ccc;
  border-radius: 4px;
  color: #555;
  font-size: 14px;
  height: auto;
  margin-bottom: 10px;
  -webkit-min-height: 82px;
  min-height: 97px;
  overflow-y: scroll;
  width: 100%;

  option {
    color: #666;
    padding: 4px 10px;
    text-shadow: none;
  }
}

.select:focus {
  border-color: #66afe9;
  outline: none;
}

:disabled {
  background: #eee;
  color: black;
  opacity: 1 !important;
}

select::-webkit-scrollbar {
  width: 10px;
}

select::-webkit-scrollbar-thumb {
  background-color: #ccc;
  border-radius: 3px;
}

::-webkit-scrollbar-track {
  background: #f5f5f5;
}

.tooltip::-webkit-scrollbar {
  display: none; /* Chrome Safari */
}

.tooltip {
  -ms-overflow-style: none;
  scrollbar-width: none; /* Firefox */
} /* IE 10+ */
</style>
