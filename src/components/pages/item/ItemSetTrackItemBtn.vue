<template>
  <div
    :class="{ open: isTracking, close: !isTracking }"
    class="switch-wrapper"
    @click="toggle"
  >
    <div class="switch">
      {{ type }}
    </div>
    <div class="background">
      {{ isTracking ? $t('$item_on') : $t('$item_off') }}
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, watch } from 'vue'

import { ElMessage } from 'element-plus'

import { setTrackItem, RESPONSE_CODE_SUCCESS } from 'src/api/item'
import { $t } from 'src/boot/i18n'

export default defineComponent({
  props: {
    market: {},
    unique_item_code: {},
    track_type: {},
    value: {},
    bool: {},
    type: {}
  },
  setup(prop) {
    const isTracking = ref(prop.bool)
    const type = ref(prop.track_type)

    const toggle = () => {
      isTracking.value = !isTracking.value
      const params = {
        market: prop.market,
        unique_item_code: prop.unique_item_code,
        track_type: type.value,
        track_value: isTracking.value ? 1 : 0
      }
      doSetTrackItem(params)
    }

    const doSetTrackItem = (params) => {
      setTrackItem(params)
        .then((res) => {
          if (res.data.code === RESPONSE_CODE_SUCCESS) {
            if (isTracking.value) {
              const name =
                params.track_type === 'price'
                  ? $t('$itemListTrackPrice')
                  : $t('$itemListTrackTitle')
              ElMessage.success(name + $t('$added'))
            } else {
              ElMessage.warning($t('$deleted'))
            }
          }
        })
        .catch((res) => {
          errorHandler(res)
        })
    }
    const errorHandler = (res) => {
      if (!res) {
        ElMessage.error($t('$catchError'))
      }
    }
    watch(
      () => prop.bool,
      (newVal) => {
        isTracking.value = newVal
      }
    )

    return {
      isTracking,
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
    .switch {
      left: 0;
    }
    .background {
      font-size: 14px;
      margin-top: 4px;
      float: right;
      margin-right: 6px;
    }
  }
  &.close {
    background: $grey;
    .switch {
      right: 0;
    }
    .background {
      font-size: 14px;
      margin-top: 4px;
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
  }
}
</style>
