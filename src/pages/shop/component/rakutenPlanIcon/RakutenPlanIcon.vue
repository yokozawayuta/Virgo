<template>
       <img :src="require(`../../../../assets/img/adPlanType_icon/${type}.png`)" :title="title"/>
</template>
<script>
export default {
  name: 'RakutenPlanIcon',
  props: {
    type: {},
    title: {}
  },
  setup(props) {
    return {

    }
  }
}
</script>
