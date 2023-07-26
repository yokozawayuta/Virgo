<template>
  <div class="select-content">
    <span class="title">{{ title }}</span>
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
  </div>
</template>
<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'NStatSelect',
  props: ['modelValue', 'dataList', 'title', 'Id', 'disabled'],
  setup(prop, { emit }) {
    function changeSelect(value) {
      const myselect = document.getElementById(prop.Id)
      const index = myselect.selectedIndex
      emit('update:modelValue', myselect.options[index].value)
    }
    return {
      changeSelect
    }
  }
})
</script>
<style lang="scss" scoped>
.select-content {
  width: 100%;
  text-align: center;
}
.title {
  margin: 4px 0;
  color: rgba(0, 0, 0, 0.4);
  font-size: 12px;
  font-weight: 700;
}
.select {
  -webkit-appearance: none;
  width: 100%;
  height: auto;
  min-height: 97px;
  -webkit-min-height: 82px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  color: #555;
  font-size: 14px;
  overflow-y: scroll;
  option {
    padding: 4px 10px;
    color: #666;
    text-shadow: none;
  }
}
.select:focus {
  outline: none;
  border-color: #66afe9;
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
</style>
