<template>
  <div class="backlog">
    <div class="b-flex b-align-center">
      <p>{{ title }}</p>
      <Tooltip :msg="msg" v-if="msg"></Tooltip>
    </div>
    <h3>
      {{ value }}
    </h3>
  </div>
</template>
<script>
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
    return {}
  }
}
</script>
<style lang="scss" scoped>
p {
  font-size: 12px;
  font-weight: 900;
  margin: 0;
}

h3 {
  color: rgb(62 157 234);
  font-size: 24px;
  font-style: normal;
  font-weight: bold;
  margin: 0;
}

.backlog {
  border-radius: 2px;

  /* background-color: #f8f8f8; */
  color: #333;
  display: block;
  height: 80px;
  padding: 10px 2px;
  text-decoration: none;
  transition: all 0.3s;
  transition: all 0.3s;

  &:hover {
    background-color: #cfcfcf;
    color: #888;
    cursor: pointer;
  }
}

@media screen and (width <= 1300px) {
  h3 {
    font-size: 20px;
  }
}
</style>
