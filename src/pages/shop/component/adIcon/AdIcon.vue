<template>

    <i class="ads_icon">
       <img :src="require(`../../../../assets/img/adType_icon/${type}.png`)"/>
        <b :class="color">{{finalValue}}
        </b>
    </i>
</template>
<script>
import { computed } from 'vue'
export default {
  name: 'AdIcon',
  props: {
    type: {},
    value: {}
  },
  setup(props) {
    const finalValue = computed(() => {
      if (props.value > 99) {
        return 99
      } else {
        return props.value
      }
    })
    const color = computed(() => {
      if (['topevent', 'cpc', 'm_cpc', 'email_0', 'email_1'].includes(props.type)) {
        return ('color-' + props.type + '-' + finalValue.value)
      } else {
        return ('color-common-' + finalValue.value)
      }
    })
    return {
      finalValue,
      color
    }
  }
}
</script>
<style lang="scss" scoped>
@import url(./adCss.css);
</style>
