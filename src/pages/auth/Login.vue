<template>
  <div class="login-container">
    <div class="login-content">
      <div class="login-logo">
        <img src="~/assets/img/logo.png" alt="Nint Logo" />
      </div>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">会員ID</label>
          <input type="text" id="username" v-model="username" required />
        </div>
        <div class="form-group">
          <label for="password">パスワード</label>
          <input type="password" id="password" v-model="password" required />
        </div>
        <div class="form-group">
          <label>出展モール</label>
          <div class="radio-group">
            <input
              type="radio"
              id="rakutenLogin"
              value="rakuten"
              v-model="loginMethod"
              name="loginMethod"
              style="margin-right: 5px"
            />
            <label
              for="rakutenLogin"
              style="margin-right: 15px; padding-top: 3px"
            >
              Rakuten
            </label>
            <input
              type="radio"
              id="yahooLogin"
              value="yahoo"
              v-model="loginMethod"
              name="loginMethod"
              style="margin-right: 5px"
            />
            <label
              for="yahooLogin"
              style="margin-right: 15px; padding-top: 3px"
            >
              Yahoo
            </label>
            <input
              type="radio"
              id="amazonLogin"
              value="amazon"
              v-model="loginMethod"
              name="loginMethod"
              style="margin-right: 5px"
            />
            <label for="amazonLogin" style="padding-top: 3px">Amazon</label>
          </div>
        </div>
        <button type="submit" class="login-button">ログイン</button>
      </form>
      <div style="text-align: center; margin-top: 10px">
        <a
          href="/v/findPassword"
          style="font-size: 0.9em; text-decoration: none; margin-right: 10px"
        >
          ＞ パスワードを忘れた方はこちら
        </a>
        <a
          href="https://helpcenter.nint.jp/faq/show/62?site_domain=default"
          style="font-size: 0.9em; text-decoration: none"
          target="_blank"
        >
          ＞ ログイン出来ない方はこちら
        </a>
      </div>
      <hr
        style="
          margin-top: 20px;
          margin-bottom: 10px;
          border: 0;
          border-top: 1px solid #ccc;
        "
      />
      <p style="font-size: 0.8em; margin-bottom: 5px; text-align: center">
        ※ Nintのご利用には、契約が必要です。
      </p>
      <p style="font-size: 0.8em; margin-bottom: 5px; text-align: center">
        日本国内EC3大モール対象のNint ECommerceサービス詳細は
        <a href="#" style="color: #007bff; text-decoration: none">こちら</a>
      </p>
      <p style="font-size: 0.8em; text-align: center">
        中国越境ECモール対象のNint Chinaのサービス詳細は
        <a href="#" style="color: #007bff; text-decoration: none">こちら</a>
      </p>
      <footer class="login-footer">© 2020 Nint inc.</footer>
    </div>
    <div class="side-info">
      <div class="login-logo">
        <img src="~/assets/img/logoEC_white_landscape.png" alt="Nint Logo" />
      </div>
      <p
        style="
          color: white;
          font-size: 1.8em;
          margin-bottom: 10px;
          text-align: center;
        "
      >
        市場・競合の売上
        <span style="font-size: 0.2em; padding-bottom: 5px">※</span>
        を見える化。
      </p>
      <p
        style="
          color: white;
          font-size: 1.2em;
          margin-bottom: 10px;
          text-align: center;
        "
      >
        革新的ECリサーチツール
      </p>
      <p
        style="
          color: white;
          font-size: 1em;
          text-align: center;
          margin-bottom: 20px;
        "
      >
        ※当サービスにおける「売上」は弊社独自の統計技術により算出された「推計データ」です。
      </p>
      <div
        style="
          background-color: rgba(255, 255, 255, 0.5);
          border-radius: 10px;
          padding: 20px;
          margin: 20px;
        "
      >
        <p style="color: black; font-size: 0.9em; margin-bottom: 0">
          <strong>【お知らせ】</strong>
          <br />
          2024年4月1日をもちまして、株式会社Nintとその完全親会社であるNintホールディングス株式会社は合併することになりました。
        </p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  name: 'Login',
  setup() {
    const username = ref('')
    const password = ref('')

    const handleLogin = async () => {
      try {
        const response = await fetch('https://api.nint.jp:3000/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: username.value,
            password: password.value
          })
        })

        if (!response.ok) {
          throw new Error('ログインに失敗しました')
        }

        const data = await response.json()
        console.log('ログイン成功:', data)
      } catch (error) {
        console.error('エラー:', error)
      }
    }

    return {
      username,
      password,
      handleLogin
    }
  }
}
</script>

<style lang="scss" scoped>
.login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100vh;
  width: 100%;
  justify-content: center;
  min-height: 100vh;
  background: #f5f5f5;

  .login-content {
    width: 50%;
    background: white;
    height: 100vh;

    .login-logo {
      margin-top: 100px;
      margin-left: 10%;
      margin-bottom: 20px;

      img {
        width: 150px;
      }
    }

    .login-footer {
      position: absolute;
      background-color: #0c4d9e;
      color: white;
      text-align: center;
      padding: 10px;
      width: 50%;
      bottom: 0;
    }

    .radio-group {
      display: inline-flex;
      align-items: center;
    }

    h1 {
      text-align: center;
      color: #333;
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 15px;
      margin-left: 10%;
      margin-right: 10%;

      label {
        display: block;
        margin-bottom: 5px;
        color: #666;
        font-size: 12px;
      }

      input {
        width: 100%;
        padding: 8px;
        box-sizing: border-box;
        border: 1px solid #ccc;
        border-radius: 5px;
      }
    }

    .login-button {
      background-color: #0c4d9e;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 10px;
      cursor: pointer;
      width: 80%;
      margin-top: 10px;
      margin-left: 10%;
    }
  }
  .side-info {
    display: none;
    width: 50%;
    height: 100vh;
    text-align: center;
    color: #666;
    font-size: 14px;
    padding: 10px;
    background-color: rgba(34, 73, 150, 0.5);
    //max-width: 400px;
    .login-logo {
      margin-top: 100px;
      margin-bottom: 20px;

      img {
        width: 400px;
      }
    }
  }

  @media (min-width: 1024px) {
    flex-direction: row;
    justify-content: space-between;
    .login-container {
      width: 50%;
    }
    .side-info {
      display: block;
    }
  }
}
</style>
