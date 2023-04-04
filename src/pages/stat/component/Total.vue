<template>
  <div class="backlog">
    <div class="b-flex b-align-center">
      <p>{{ title }}</p>
      <Tooltip :msg="msg" v-if="msg"></Tooltip>
    </div>
    <h3>
      {{ numFormat(value) }}
    </h3>
  </div>
</template>
<script>
import { numFormat } from 'src/util/numFormat.js'
import Tooltip from 'src/components/Tooltip'
export default {
  name: 'Total',
  components: { Tooltip },
  props: {
    title: {},
    msg: {},
    value: {}
  },
  setup() {
    return {
      numFormat
    }
  }
}
</script>
<style lang="scss" scoped>
p {
  margin: 0px;
  font-size: 12px;
  font-weight: 900;
}
h3 {
  font-style: normal;
  font-size: 24px;
  font-weight: bold;
  color: rgb(62, 157, 234);
  margin: 0;
}
.backlog {
  display: block;
  height: 80px;
  padding: 10px 2px;
  /* background-color: #f8f8f8; */
  color: #333;
  border-radius: 2px;
  transition: all 0.3s;
  -webkit-transition: all 0.3s;
  text-decoration: none;
  &:hover{
    background-color: #CFCFCF;
    color: #888;
    cursor:pointer
  }
}
</style>
