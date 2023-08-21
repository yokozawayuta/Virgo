<template>
  <div class="error b-flex b-align-center b-column">
    <h3>403 Forbidden</h3>
    <h6>権限がありません</h6>
    <p>ご不便をおかけし申し訳ございません。</p>
    <p>お手数ですが下記のメールよりお問い合わせください。</p>
    <a>info@nint.jp</a>
    <div class="blue q-mt-md">
      <el-button @click="linkTo">トップページに戻る</el-button>
    </div>
  </div>
</template>
<script>
export default {
  name: 'ErrorNoAuth',
  setup() {
    function linkTo() {
      window.location.href = `${process.env.BASEURL}/site/index`
    }
    return {
      linkTo
    }
  }
}
</script>
<style lang="scss" scoped>
.error {
  p,
  h6,
  a {
    font-weight: 700;
  }

  h3,
  h6,
  p {
    margin: 10px;
  }
}
</style>
