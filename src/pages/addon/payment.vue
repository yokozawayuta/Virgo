<template>
  <div class="payment-page">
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
      <div>
        <div class="payment-section">
          <div class="payment-header">
            <h1 class="title">Nint仕入決済</h1>
          </div>

          <div class="stripe-container">
            <stripe-pricing-table
              pricing-table-id="prctbl_1QQ4LPBGjOVc3dWl8kWImVFR"
              publishable-key="pk_live_51Nt9tiBGjOVc3dWl9i95KKz51ORFYfdQcqD4Tsc8iF5dOacxq96wkGwjRMG6J4pcOYLyDgL5stMsZin9R7WfdMm300LYcJzCyh"
            />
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
import { defineComponent, onMounted } from 'vue'

export default defineComponent({
  name: 'AddonPaymentPage',
  setup() {
    onMounted(async () => {
      try {
        // 認証チェック（必要に応じて）
        // if (currentLogin) {
        //   await getBaseAuth()
        //   if (getAllAuthAuth('PurchaseItemFree500')) {
        //     await router.push('/purchase/payment/thanks')
        //     return
        //   }
        // }
      } catch (error) {
        // Do Nothing
        console.log('認証チェックエラー:', error)
      }

      // Stripeスクリプトの読み込み
      const script = document.createElement('script')
      script.src = 'https://js.stripe.com/v3/pricing-table.js'
      script.async = true
      document.body.appendChild(script)
    })

    return {}
  }
})
</script>

<style lang="scss" scoped>
.payment-page {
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
    max-width: 600px;
    margin: 0 auto;
    padding: 0 20px;
  }
}

.payment-section {
  background: white;
  border-radius: 12px;
  padding: 50px 40px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  max-width: 100%;
}

.payment-header {
  text-align: center;
  margin-bottom: 40px;
}

.title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.stripe-container {
  width: 100%;
  min-height: 400px;
  display: flex;
  justify-content: center;

  // Stripe Pricing Tableのスタイル調整
  stripe-pricing-table {
    width: 100%;
    max-width: 500px;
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

  .main-content {
    padding: 40px 0;

    .container {
      max-width: 100%;
      padding: 0 15px;
    }
  }

  .payment-section {
    padding: 30px 20px;
    border-radius: 8px;
  }

  .title {
    font-size: 24px;
  }
}

@media (max-width: 480px) {
  .language-selector {
    gap: 10px;
  }

  .payment-section {
    padding: 25px 15px;
  }

  .title {
    font-size: 20px;
  }
}
</style>
