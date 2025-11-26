<template>
  <div class="find-password-page">
    <div class="contents-area">
      <h1>
        <a href="https://ec.nint.jp/">
          <img src="~assets/img/logo.png" height="60" alt="Nint" />
        </a>
      </h1>
      <h2>{{ $t('login.forgotPasswordTitle') }}</h2>
      <p>
        {{ $t('login.forgotPasswordDesc1') }}
        <br />
        {{ $t('login.forgotPasswordDesc2') }}
      </p>

      <el-form
        ref="formRef"
        :model="state"
        class="login-form"
        @submit.prevent="handleSubmit"
      >
        <div class="form-content">
          <label class="input-label" for="email">
            {{ $t('login.emailLabel') }}
          </label>
          <el-input
            v-model="state.email"
            type="text"
            id="email"
            :placeholder="$t('login.emailPlaceholder')"
            maxlength="100"
            @keyup.enter="handleSubmit"
          />
          <span v-show="state.emailError" class="error ml-10">
            {{ state.emailError }}
          </span>
        </div>

        <div v-if="state.successMessage" class="success-message">
          <i class="el-icon-success"></i>
          <span>{{ state.successMessage }}</span>
        </div>

        <div class="btns">
          <button
            id="sent-email"
            class="button"
            type="button"
            :disabled="state.loading"
            @click="handleSubmit"
          >
            {{ $t('login.sendBtn') }}
            <i v-if="state.loading" class="fa fa-spinner wx_loading_icon"></i>
          </button>
        </div>
      </el-form>

      <p class="append-msg">
        {{ $t('login.contactSupport1') }}
        <a href="mailto:info@nint.jp" target="_blank">info@nint.jp</a>
        {{ $t('login.contactSupport2') }}
      </p>
    </div>
  </div>
</template>

<script>
import { reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage } from 'element-plus'
import { findPassword } from '@/api/password'

export default {
  name: 'FindPassword',
  setup() {
    const { t } = useI18n()
    const formRef = ref(null)
    const state = reactive({
      email: '',
      emailError: '',
      successMessage: '',
      loading: false
    })

    const validateEmail = () => {
      state.emailError = ''
      state.successMessage = ''

      if (!state.email) {
        state.emailError = t('login.emailRequired')
        return false
      }

      const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailReg.test(state.email)) {
        state.emailError = t('login.emailInvalid')
        return false
      }

      return true
    }

    const handleSubmit = async () => {
      if (!validateEmail()) {
        return
      }

      state.loading = true
      state.emailError = ''
      state.successMessage = ''

      try {
        console.log('Find password email:', state.email)
        const res = await findPassword({ email: state.email })

        if (res?.data?.code === 20000) {
          if (res.data.success) {
            state.successMessage = t('login.emailSentSuccess')
            state.email = ''
            ElMessage.success(t('login.emailSentToast'))
          } else {
            state.emailError = res.data.data.msg || t('login.emailSentFail')
            ElMessage.error(res.data.data.msg || t('login.emailSentFailToast'))
          }
        } else {
          state.emailError = t('login.emailSentFail')
          ElMessage.error(t('login.emailSentFailToast'))
        }
      } catch (err) {
        console.error('Find password error:', err)
        state.emailError = t('login.errorOccurred')
        ElMessage.error(t('login.errorOccurredToast'))
      } finally {
        state.loading = false
      }
    }

    return {
      formRef,
      state,
      handleSubmit
    }
  }
}
</script>

<style scoped lang="scss">
.find-password-page {
  min-height: 100vh;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.contents-area {
  background: #fff;
  max-width: 960px;
  width: 100%;
  border: 1px solid #e6e6e6;
  padding: 60px 80px;
  border-radius: 4px;
}

h1 {
  text-align: left;
  margin-bottom: 30px;

  a {
    display: inline-block;
  }
}

h2 {
  font-size: 32px;
  color: #666;
  text-align: left;
  margin-bottom: 20px;
  font-weight: 400;
}

p {
  color: #666;
  line-height: 1.8;
  margin-bottom: 30px;
  text-align: left;
}

.login-form {
  margin-bottom: 20px;
}

.form-content {
  margin-bottom: 20px;
}

.input-label {
  display: block;
  color: #666;
  font-weight: 500;
  margin-bottom: 8px;
  font-size: 14px;
}

.error {
  display: block;
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
}

.ml-10 {
  margin-left: 10px;
}

.success-message {
  color: #337ab7;
  display: flex;
  align-items: center;

  i {
    font-size: 18px;
    margin-right: 8px;
  }
}

.btns {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.button {
  background: #337ab7;
  color: #fff;
  border: none;
  border-radius: 4px;
  padding: 12px 60px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  width: 100%;

  &:hover:not(:disabled) {
    background: #286090;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.wx_loading_icon {
  display: inline-block;
  margin-left: 8px;
  animation: spin 2s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.append-msg {
  font-size: 12px;
  color: #999;
  text-align: center;
  margin-top: 40px;
  border-top: 1px solid #eee;
  padding-top: 20px;

  a {
    color: #265fb5;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

:deep(.el-input__inner) {
  height: 40px;
  border-radius: 4px;
}
</style>
