<template>
  <div class="switch-wrapper open" v-if="isOpen" @click="toggle(value)">
    <div class="switch left">
      {{ type }}
    </div>
    <div class="background right">{{ $t('$item_on') }}</div>
  </div>
  <div class="switch-wrapper close" v-else @click="toggle(value)">
    <div class="switch right">
      {{ type }}
    </div>
    <div class="background left">{{ $t('$item_off') }}</div>
  </div>
</template>
<script>
import { defineComponent, ref } from 'vue'
import { cloneDeep } from 'lodash'
import { setTrackItem } from 'src/api/item'
import { ElMessage } from 'element-plus'

export default defineComponent({
  props: ['market', 'unique_item_code', 'track_type', 'value', 'type'],
  setup(prop) {
    const isOpen = ref(false)
    isOpen.value = cloneDeep(prop.value === 'オン' ? 1 : 0)
    const toggle = (value) => {
      isOpen.value = !isOpen.value

      const params = {
        market: prop.market,
        unique_item_code: prop.unique_item_code,
        track_type: prop.track_type,
        track_value: value === 'オン' ? 0 : 1
      }
      set(params)
    }
    const set = (params) => {
      setTrackItem(params).then((res) => {
        if (res.data.code === 20000) {
          ElMessage.success(res.data.data.result)
        }
      })
    }

    return {
      isOpen,
      toggle
    }
  }
})
</script>
<style lang="scss" scoped>
/* color */
$orange: #ffa042;
$blue: #46a3ff;
$grey: #adadad;
/* border */
$border: 0.5px solid rgba(0, 0, 0, 0.1);
$borderRadius: 5px;
/* shadow */
$shadow: 0px 2px 2px rgba(0, 0, 0, 0.4);
$textShadow: 0 1px 0 rgba(0, 0, 0, 0.5);
.switch-wrapper {
  width: 60px;
  height: 30px;
  border-radius: $borderRadius;
  position: relative;
  box-shadow: $shadow;
  margin: 7px auto;
  color: white;
  &.open {
    background: $blue;
  }
  &.close {
    background: $grey;
  }
  .background {
    font-size: 14px;
    margin-top: 4px;
    &.right {
      float: right;
      margin-right: 6px;
    }
    &.left {
      float: left;
      margin-left: 1px;
    }
  }
  .switch {
    line-height: 30px;
    cursor: pointer;
    background: $orange;
    width: 29.6px;
    height: 29.6px;
    border-radius: $borderRadius;
    font-size: 16px;
    text-align: center;
    box-shadow: $shadow;
    text-shadow: $textShadow;
    position: absolute;
    bottom: 0;
    border: $border;
    &.right {
      right: 0;
    }
    &.left {
      left: 0;
    }
  }
}
</style>
