<template>
  <div class="upgrade-page">
    <!-- ヘッダー -->
    <header class="header">
      <div class="container">
        <div class="header-content">
          <div class="logo">
            <img
              src="~assets/img/logoEC_white_landscape.png"
              alt="Nint"
              class="logo-img"
            />
          </div>
          <div class="language-selector">
            <a href="#" class="lang-link active">日本語</a>
            <a href="#" class="lang-link">中文版</a>
          </div>
        </div>
      </div>
    </header>

    <!-- メインコンテンツ -->
    <main class="main-content">
      <div class="container">
        <div class="upgrade-form">
          <h1 class="title">アップグレード手続き</h1>

          <div class="description">
            <p>
              <span class="credit-card-text">クレジットカード決済</span>
              にて、有料プランへアップグレードされる場合、
              <br />
              下記項目を確認いただいた上でお進みください。
            </p>
          </div>

          <form @submit.prevent="handleSubmit" class="form">
            <div class="checkbox-group">
              <div class="checkbox-item">
                <input
                  type="checkbox"
                  id="service-check"
                  v-model="form.serviceCheck"
                  class="checkbox-input"
                />
                <label for="service-check" class="checkbox-label">
                  Nint ECommerceなど、他のサービスを現在契約していない（※1）
                </label>
              </div>

              <div class="checkbox-item">
                <input
                  type="checkbox"
                  id="email-check"
                  v-model="form.emailCheck"
                  class="checkbox-input"
                />
                <label for="email-check" class="checkbox-label">
                  手続きに際してはアカウントを作成したメールアドレスと一致する必要があり
                  <br />
                  ます（※2）
                </label>
              </div>

              <div class="checkbox-item">
                <input
                  type="checkbox"
                  id="terms-check"
                  v-model="form.termsCheck"
                  class="checkbox-input"
                />
                <label for="terms-check" class="checkbox-label">
                  <a href="#" class="terms-link">Nintサービス共通利用規約</a>
                  に同意の上、申込みを行います
                </label>
              </div>
            </div>

            <div class="submit-section">
              <button
                type="submit"
                class="submit-btn"
                :disabled="!isFormValid || isLoading"
              >
                {{ isLoading ? '処理中...' : 'アップグレードの手続きに進む' }}
              </button>
            </div>
          </form>

          <div class="notes">
            <p class="note">
              （※1）請求書払い等の支払い方法で現在Nint
              ECommerceをご契約中のお客様は、クレジットカード決済はご利用いただけません。ご契約をご希望の方は営業担当または、
              <a href="#" class="contact-link">問い合わせ窓口</a>
              へご連絡ください。
            </p>
            <p class="note">
              （※2）決済画面では、アカウント登録されたメールアドレスと同じものをご入力ください。登録時とメールアドレスが違う場合、正常にアップグレードされません。
            </p>
          </div>
        </div>
      </div>
    </main>

    <!-- フッター -->
    <footer class="footer">
      <div class="container">
        <p>&copy; Nint Inc.</p>
      </div>
    </footer>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import { useRouter } from 'vue-router'

export default defineComponent({
  name: 'AddonUpgradePage',
  setup() {
    const router = useRouter()
    const form = ref({
      serviceCheck: false,
      emailCheck: false,
      termsCheck: false
    })
    const isLoading = ref(false)

    const isFormValid = computed(() => {
      return (
        form.value.serviceCheck &&
        form.value.emailCheck &&
        form.value.termsCheck
      )
    })

    const handleSubmit = async () => {
      if (!isFormValid.value) return

      isLoading.value = true

      try {
        // フォームデータを保存（必要に応じて）
        console.log('アップグレード手続きを開始します', form.value)

        // 決済ページに遷移
        await router.push('/addon/payment')
      } catch (error) {
        console.error('エラーが発生しました:', error)
        // エラーハンドリング
      } finally {
        isLoading.value = false
      }
    }

    return {
      form,
      isFormValid,
      isLoading,
      handleSubmit
    }
  }
})
</script>

<style lang="scss" scoped>
.upgrade-page {
  min-height: 100vh;
  background-color: #f5f5f5;
  display: flex;
  flex-direction: column;
}

.header {
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
  padding: 0;

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 70px;
  }

  .logo-img {
    height: 40px;
  }

  .language-selector {
    display: flex;
    gap: 20px;

    .lang-link {
      color: white;
      text-decoration: none;
      font-size: 14px;
      padding: 5px 10px;
      border-radius: 4px;
      transition: all 0.3s ease;

      &.active {
        background-color: rgba(255, 255, 255, 0.2);
        text-decoration: underline;
      }

      &:hover {
        background-color: rgba(255, 255, 255, 0.1);
      }
    }
  }
}

.main-content {
  flex: 1;
  padding: 60px 0;

  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 0 20px;
  }
}

.upgrade-form {
  background: white;
  border-radius: 8px;
  padding: 60px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.title {
  font-size: 32px;
  font-weight: 600;
  color: #333;
  margin-bottom: 40px;
  text-align: center;
}

.description {
  margin-bottom: 50px;

  p {
    font-size: 16px;
    line-height: 1.8;
    color: #666;
    margin: 0;
  }

  .credit-card-text {
    color: #2a5298;
    font-weight: 600;
  }
}

.form {
  text-align: left;
}

.checkbox-group {
  margin-bottom: 40px;
}

.checkbox-item {
  margin-bottom: 25px;
  display: flex;
  align-items: flex-start;
  gap: 12px;

  .checkbox-input {
    width: 18px;
    height: 18px;
    margin-top: 2px;
    cursor: pointer;
  }

  .checkbox-label {
    font-size: 14px;
    line-height: 1.6;
    color: #555;
    cursor: pointer;
    flex: 1;
  }

  .terms-link {
    color: #2a5298;
    text-decoration: underline;

    &:hover {
      color: #1e3c72;
    }
  }
}

.submit-section {
  text-align: center;
  margin-bottom: 40px;
}

.submit-btn {
  background: linear-gradient(135deg, #87ceeb 0%, #87ceeb 100%);
  color: white;
  border: none;
  padding: 15px 40px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 280px;

  &:hover:not(:disabled) {
    background: linear-gradient(135deg, #6bb6d6 0%, #6bb6d6 100%);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(135, 206, 235, 0.4);
  }

  &:disabled {
    background: #ccc;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
}

.notes {
  text-align: left;
  border-top: 1px solid #eee;
  padding-top: 30px;

  .note {
    font-size: 12px;
    line-height: 1.6;
    color: #666;
    margin-bottom: 15px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .contact-link {
    color: #2a5298;
    text-decoration: underline;

    &:hover {
      color: #1e3c72;
    }
  }
}

.footer {
  background: #333;
  color: white;
  padding: 20px 0;
  text-align: center;

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
  }

  p {
    margin: 0;
    font-size: 14px;
  }
}

// レスポンシブ対応
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    height: auto;
    padding: 15px 0;
    gap: 15px;
  }

  .upgrade-form {
    padding: 40px 30px;
  }

  .title {
    font-size: 24px;
  }

  .description p {
    font-size: 14px;
  }

  .submit-btn {
    min-width: 100%;
    padding: 15px 20px;
  }
}

@media (max-width: 480px) {
  .upgrade-form {
    padding: 30px 20px;
  }

  .language-selector {
    gap: 10px;
  }
}
</style>
