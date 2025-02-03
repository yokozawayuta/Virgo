<template>
  <div class="find-password-container">
    <div class="find-password-content">
      <div class="login-logo">
        <img src="~/assets/img/logo.png" alt="Nint Logo" />
      </div>
      <h1 style="font-size: 1.5em; margin-bottom: 20px; text-align: center">
        パスワードを忘れた方
      </h1>
      <p style="text-align: center; margin-bottom: 20px; font-size: 0.9em">
        登録済みのメールアドレスを入力の上、送信ボタンを押してください。
        <br />
        パスワード再設定リンクを送信します。リンクよりパスワードの再設定を行なってください。
      </p>
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="email">メールアドレス</label>
          <input type="email" id="email" v-model="email" required />
        </div>
        <button type="submit" class="submit-button">送信</button>
      </form>
      <hr
        style="
          margin-top: 20px;
          margin-bottom: 10px;
          border: 0;
          border-top: 1px solid #ccc;
        "
      />
      <p style="font-size: 0.8em; text-align: center">
        ※ メールアドレスがご不明な場合は担当営業または
        <a
          href="mailto:info@nint.jp"
          style="color: #007bff; text-decoration: none"
        >
          info@nint.jp
        </a>
        までお問い合わせください。
      </p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      email: ''
    }
  },
  methods: {
    handleSubmit() {
      // TODO: Implement password reset logic
      console.log('Email submitted:', this.email)
    }
  }
}
</script>

<style scoped>
.find-password-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f0f2f5;
}

.find-password-content {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  width: 400px;
}

.login-logo {
  text-align: center;
  margin-bottom: 20px;
  img {
    width: 200px;
  }
}

.form-group {
  margin-bottom: 15px;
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

.submit-button {
  background-color: #0c4d9e;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  width: 100%;
  margin-top: 10px;
}
</style>
