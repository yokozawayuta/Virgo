<template>
       <img :src="require(`../../../../assets/img/adPlanType_icon/${typeMap[type*1]}.png`)" :title="title"/>
</template>
<script>
export default {
  name: 'RakutenPlanIcon',
  props: {
    type: {},
    title: {}
  },
  setup(props) {
    const typeMap = {
      2: 'marathon',
      1: 'point',
      3: 'superSales'
    }
    return {
      typeMap
    }
  }
}
</script>
