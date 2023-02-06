<template>
  <div>
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="noticeSettingTitle">&nbsp;&nbsp;通知方法と連絡先</span>
  </div>
  <div class="b-flex b-flex-direction-column b-align-center">
    <el-row
      v-for="(email, index) in emails"
      :key="index"
      class="b-align-center marginTop"
    >
      <el-checkbox v-model="email.isChecked"></el-checkbox>&nbsp;メールアドレス{{
        index + 1
      }}<NInput
        v-model="email.email"
        :validate="validate"
        :required="email.isChecked"
        @validateResult="(value) => handleValidateResult(email, value)"
        class="userInput"
        :NDisabled="!email.isChecked"
      ></NInput>
    </el-row>
    <div class="marginTop">
      <span
        ><a
          href="https://www.nint-holdings.co.jp/policy/privacy-policy/"
          class="link"
          target="_blank"
          >プライバシーポリシー</a
        >記載の「各サービスに関する情報提供」の目的で利用します。</span
      >
    </div>
    <div class="q-mt-md"><NormalBtn label="保存" class="saveBtn"></NormalBtn></div>
  </div>
</template>
<script>
import { reactive } from 'vue'
import NInput from 'src/components/NInput'
import NormalBtn from 'src/components/NormalBtn'
export default {
  name: 'NoticeSetting',
  components: {
    NInput,
    NormalBtn
  },
  setup() {
    const emailsConst = []
    for (let index = 0; index < 5; index++) {
      const email = {
        isChecked: false,
        email: '',
        validate: true
      }
      emailsConst.push(email)
    }
    const emails = reactive(emailsConst)

    const validate = function (value) {
      return new Promise((resolve, reject) => {
        const reg = /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/
        if (value.trim() === '') {
          reject('不能为空')
        } else if (reg.test(value)) {
          resolve()
        } else {
          reject('abasc报错')
        }
      })
    }

    const handleValidateResult = function (email, result) {
      email.validate = result
    }

    const isAllPass = function () {
      let isAllPass = true
      emails.forEach((email) => {
        if (!email.validate) {
          isAllPass = false
        }
      })
      return isAllPass
    }

    return {
      emails,
      validate,
      handleValidateResult,
      isAllPass
    }
  }
}
</script>
<style lang="scss" scoped>
.noticeSettingTitle {
  font-weight: 900;
}
.saveBtn {
  background: #286090;
  color: white;
}
.userInput {
  width: 500px;
  margin-left: 30px;
  :deep(.el-input) {
    max-width: unset !important;
  }
}
.marginTop {
  margin-top: 25px;
}

.link {
  text-decoration: none;
  color: #409eff;
}
</style>
