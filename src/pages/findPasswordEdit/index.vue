<template>
  <div class="find-password-edit-page">
    <div class="contents-area">
      <h1>
        <a href="https://ec.nint.jp/">
          <img src="~assets/img/logo.png" height="60" alt="Nint" />
        </a>
      </h1>
      <h2>パスワードの再設定</h2>
      <p style="margin: 0px">
        新しいパスワードを半角英数字8-20文字で入力し、パスワード再設定ボタンを押してください。
      </p>
      <p :style="{ color: state.errorTagColor }" id="errorTag">
        ※パスワードは、英文字（大文字、小文字）、数字、記号の内、3種類以上を組み合わせて、8文字以上20文字以内で作成してください。
      </p>

      <el-form
        ref="formRef"
        :model="state"
        class="login-form"
        @submit.prevent="handleSubmit"
      >
        <div class="form-content">
          <label class="input-label" for="password">新しいパスワード</label>
          <el-input
            v-model="state.password"
            type="password"
            id="password"
            placeholder="新しいパスワードを入力してください"
            maxlength="20"
            @input="updateStrength"
          />
          <span v-show="state.passwordError" class="error ml-10">
            {{ state.passwordError }}
          </span>
        </div>

        <div class="password-strength-container">
          <span class="fz-12">
            パスワードの安全性：
            <span id="strength-text">{{ strengthText }}</span>
          </span>
          <div class="pass-strength">
            <span :class="{ low: state.strength >= 1 }"></span>
            <span :class="{ normal: state.strength >= 2 }"></span>
            <span :class="{ strong: state.strength >= 3 }"></span>
          </div>
        </div>

        <div class="form-content">
          <label class="input-label" for="repassword">
            新しいパスワード再入力
          </label>
          <el-input
            v-model="state.repassword"
            type="password"
            id="repassword"
            placeholder="新しいパスワードを再入力してください"
            maxlength="20"
            @keyup.enter="handleSubmit"
          />
          <span v-show="state.repasswordError" class="error ml-10">
            {{ state.repasswordError }}
          </span>
        </div>

        <div class="btns">
          <button
            class="button"
            type="button"
            :disabled="state.loading"
            @click="handleSubmit"
          >
            パスワード再設定
            <i v-if="state.loading" class="fa fa-spinner wx_loading_icon"></i>
          </button>
        </div>
      </el-form>

      <p class="append-msg">
        ※ メールアドレスがご不明な場合は担当営業または
        <a href="mailto:info@nint.jp" target="_blank">info@nint.jp</a>
        までお問い合わせください。
      </p>
    </div>
  </div>
</template>

<script>
import { reactive, ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { findPasswordEdit } from '@/api/password'

export default {
  name: 'FindPasswordEdit',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const formRef = ref(null)

    const state = reactive({
      id: '',
      key: '',
      password: '',
      repassword: '',
      passwordError: '',
      repasswordError: '',
      strength: 0,
      loading: false,
      errorTagColor: '#666'
    })

    const strengthText = computed(() => {
      if (state.strength <= 1) return '弱'
      if (state.strength === 2) return '中'
      return '強'
    })

    const updateStrength = () => {
      const password = state.password
      const inputLength = password.length

      let strength = 0
      const numberRe = /[0-9]/
      const nonAlphaRe = /[^A-Za-z0-9]/
      const upperAlphaRe = /[A-Z]/
      const lowerAlphaRe = /[a-z]/

      if (numberRe.test(password)) strength++
      if (nonAlphaRe.test(password)) strength++
      if (upperAlphaRe.test(password)) strength++
      if (lowerAlphaRe.test(password)) strength++

      if (inputLength < 8) {
        state.strength = inputLength === 0 ? 0 : 1
      } else if (strength <= 1) {
        state.strength = 1
      } else if (strength === 2) {
        state.strength = 2
      } else {
        state.strength = 3
      }
    }

    const validatePassword = () => {
      state.passwordError = ''
      state.repasswordError = ''
      state.errorTagColor = '#666'

      const reg = /^[\w`~!@#$%^&*()\-_+={}[\]\\|/?<>.,:;'"]+$/g

      if (!state.password) {
        state.passwordError = '※パスワードを入力してください'
        return false
      }

      if (
        state.password.length < 8 ||
        state.password.length > 20 ||
        !state.password.match(reg)
      ) {
        state.errorTagColor = 'red'
        return false
      }

      if (state.strength < 3) {
        state.errorTagColor = 'red'
        return false
      }

      if (!state.repassword) {
        state.repasswordError = '※新しいパスワードを再入力してください'
        return false
      }

      if (state.repassword !== state.password) {
        state.repasswordError = '※パスワードが一致しません。'
        return false
      }

      return true
    }

    const handleSubmit = async () => {
      if (!validatePassword()) {
        return
      }

      if (!state.id || !state.key) {
        ElMessage.error('無効なリンクです')
        return
      }

      state.loading = true

      try {
        const res = await findPasswordEdit({
          id: state.id,
          key: state.key,
          password: state.password
        })

        if (res?.data?.code === 20000) {
          if (res.data.success) {
            ElMessage.success('パスワードを再設定しました')

            // Redirected to the login page by default
            setTimeout(() => {
              router.push({ path: '/' })
            }, 1000)
          } else {
            state.passwordError =
              res.data.data.msg || 'パスワードの再設定に失敗しました'
            ElMessage.error(
              res.data.data.msg || 'パスワードの再設定に失敗しました'
            )
          }
        } else {
          state.passwordError = 'パスワードの再設定に失敗しました'
          ElMessage.error('パスワードの再設定に失敗しました')
        }
      } catch (err) {
        console.error('Password reset error:', err)
        state.passwordError =
          'エラーが発生しました。しばらくしてから再度お試しください'
        ElMessage.error('エラーが発生しました')
      } finally {
        state.loading = false
      }
    }

    onMounted(() => {
      // URLパラメータから id と key を取得
      state.id = route.query.id || ''
      state.key = route.query.key || ''

      if (!state.id || !state.key) {
        ElMessage.error('無効なリンクです')
      }
    })

    return {
      formRef,
      state,
      strengthText,
      updateStrength,
      handleSubmit
    }
  }
}
</script>

<style scoped lang="scss">
.find-password-edit-page {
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
  margin-bottom: 15px;
  text-align: left;
}

#errorTag {
  font-size: 13px;
  margin-bottom: 30px;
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

.password-strength-container {
  margin-bottom: 20px;
}

.fz-12 {
  font-size: 12px;
  color: #666;
  display: block;
  margin-bottom: 8px;
}

#strength-text {
  font-weight: 600;
  color: #333;
}

.pass-strength {
  display: flex;
  gap: 4px;
  margin-top: 8px;

  span {
    height: 6px;
    flex: 1;
    background: #e0e0e0;
    border-radius: 3px;
    transition: background 0.3s;

    &.low {
      background: #f56c6c;
    }

    &.normal {
      background: #e6a23c;
    }

    &.strong {
      background: #67c23a;
    }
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
  padding: 12px 40px;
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
