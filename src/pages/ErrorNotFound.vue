<template>
  <div class="errorPage">
    <div class="mainCont b-flex b-space-between b-align-center">
      <a :href="url.url1">
        <img
          src="~assets/img/logoEC_white_landscape.png"
          alt="Logo"
          class="logo"
        />
      </a>

      <div class="btn">
        <a :href="url.url2" target="_blank">Enter</a>
      </div>
    </div>
    <div class="b-flex b-column b-align-center" style="margin-top: 120px">
      <div>
        <div style="margin-bottom: 30px">
          <img src="~assets/img/error.png" />
        </div>
        <p>ページが表示できません</p>
        <p>ページは削除された、またはURLが変更された可能性がございます。</p>
        <div class="blue q-mt-md">
          <el-button @click="linkTo">トップページに戻る</el-button>
        </div>
      </div>
    </div>

    <div class="footer b-flex b-justify-center">
      <div style="margin-left: 50px">
        <p class="title">Nint Lineup</p>
        <a
          href="https://www.nint.jp/"
          target="_blank"
          style="font-size: 14px; font-weight: 600; padding-bottom: 13px"
        >
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          Nint Lineup
        </a>
        <a href="http://ec.nint.jp/" target="_blank" class="padding">
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          Nint ECommerce
        </a>
        <a href="http://china.nint.jp/" target="_blank" class="padding">
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          Nint China
        </a>
      </div>
      <div>
        <p class="title">Profile</p>
        <a
          href="https://www.nint.jp/site/company#company_"
          target="_blank"
          class="padding"
        >
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          会社情報
        </a>
        <a
          href="https://www.nint.jp/site/privacy"
          target="_blank"
          class="padding"
        >
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          プライバシーポリシー
        </a>
        <a
          href="https://www.nint.jp/site/anti-social-forces"
          target="_blank"
          class="padding"
        >
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          反社会的勢力に対する基本方針
        </a>
      </div>
      <div>
        <p class="title">Contact</p>
        <p>Mail : info@nint.jp</p>
        <a
          href="https://ec.nint.jp/contact.html"
          target="_blank"
          class="padding"
        >
          <q-icon
            name="fas fa-arrow-circle-right"
            style="color: rgb(255 255 255 / 40%); padding-right: 8px"
          ></q-icon>
          お問い合わせはこちら
        </a>
      </div>
      <div>
        <p class="title">Social</p>
        <a
          href="https://www.facebook.com/nint.jp"
          target="_blank"
          style="display: inline-block; margin-left: 23px"
        >
          <q-icon name="fab fa-facebook-square" style="font-size: 35px" />
        </a>
        <a
          href="https://twitter.com/Nint_jp"
          target="_blank"
          style="display: inline-block; margin-left: 23px"
        >
          <q-icon name="fab fa-twitter-square" style="font-size: 35px" />
        </a>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'ErrorNotFound',
  setup() {
    const url = {
      url1: `${process.env.BASEURL}/site/index`,
      url2: `${process.env.BASEURL}/site/login`
    }
    function linkTo() {
      window.location.href = url.url1
    }
    return {
      url,
      linkTo
    }
  }
})
</script>
<style lang="scss" scoped>
.mainCont {
  background: black;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
  font-weight: 200;
  height: 50px;
  margin: 0 auto;
  padding: 0 15px;
  position: relative;
}

.btn {
  background: #ff8306;
  border-radius: 5px;
  font-size: 16px;
  line-height: 18px;
  margin-left: 10px;
  padding: 5px 15px;
  text-decoration: none;
  width: 74px;

  a {
    color: #fff;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
}

* {
  font-feature-settings: 'palt';
  font-size: 14px;
  letter-spacing: 0.08em;
  line-height: 1.42857;
}

.footer {
  background: url("../assets/img/tile_footer.png");
  bottom: 0;
  color: white;
  padding-bottom: 80px;
  position: fixed;
  width: 100%;

  .title {
    color: #0b4895;
    font-size: 30px;
    font-weight: 200;
    margin-top: -34px;
  }

  div {
    width: 285px;
  }

  a,
  p {
    color: #fff;
    display: block;
    font-family: 'Hiragino Sans, "ヒラギノ角ゴシック", Hiragino Kaku Gothic ProN, "ヒラギノ角ゴ ProN W3", Roboto, "Droid Sans", YuGothic, "游ゴシック", Meiryo, "メイリオ", Verdana, "ＭＳ Ｐゴシック", sans-serif';
    font-size: 12px;
    font-weight: 200;
    text-decoration: none;
    vertical-align: top;
  }

  .padding {
    padding-bottom: 13px;
    padding-left: 13px;
  }
}

.logo {
  height: 30px;
}
</style>
