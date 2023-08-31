<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="noticeSettingTitle">
      &nbsp;&nbsp;{{ $t('$noticeSettingTitle') }}
    </span>
  </div>
  <div class="b-flex b-flex-direction-column b-align-center">
    <el-row
      v-for="(email, index) in emails"
      :key="index"
      class="b-align-center marginTop"
    >
      <el-checkbox
        v-model="email.isChecked"
        @change="(value) => handleChange(value, index)"
      ></el-checkbox>
      &nbsp;{{ $t('$noticeSettingEmail') + (index + 1) }}
      <NInput
        v-model="email.email"
        :validate="validate"
        :emptyMsg="$t('$emailEmpty')"
        :required="email.isChecked"
        @validateResult="(value) => handleValidateResult(email, value)"
        class="userInput"
        :NDisabled="!email.isChecked"
        :ref="(el) => (emailDoms[index] = el)"
      ></NInput>
    </el-row>
    <div class="marginTop">
      <span>
        <a
          href="https://www.nint-holdings.co.jp/policy/privacy-policy/"
          class="link"
          target="_blank"
        >
          {{ $t('$noticeSettingPolicyP1') }}
        </a>
        {{ $t('$noticeSettingPolicyP2') }}
      </span>
    </div>
    <div class="q-mt-md">
      <NormalBtn
        :label="$t('$save')"
        class="saveBtn"
        :disabled="!isAllPass"
        @click="debounceSaveFunc"
      ></NormalBtn>
    </div>
  </div>
</template>
<script>
import { reactive, computed, ref } from 'vue'

import { $t } from 'boot/i18n.js'
import { ElMessage } from 'element-plus'
import { debounce } from 'quasar'

import { getChannel, setChannel } from 'src/api/noticeSetting.js'

import NInput from 'src/components/NInput'
import NormalBtn from 'src/components/NormalBtn'
export default {
  name: 'NoticeSetting',
  components: {
    NInput,
    NormalBtn
  },
  setup() {
    // 变量email含义=address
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
    const emailDoms = reactive([])
    const loading = ref(true)
    let emailsCopy = []

    // 校验相关
    const validate = function (value) {
      return new Promise((resolve, reject) => {
        const reg = /^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/
        if (value.trim() === '') {
          reject($t('$emailEmpty'))
        } else if (reg.test(value)) {
          let isDuplicate = 0
          emails
            .filter((i) => i.email !== '')
            .forEach((email) => {
              if (email.email === value) {
                isDuplicate++
              }
            })
          if (isDuplicate > 1) {
            reject($t('$emailDuplicate'))
          } else {
            resolve()
          }
        } else {
          reject($t('$emailError'))
        }
      })
    }

    const handleValidateResult = function (email, result) {
      email.validate = result
    }

    const isAllPass = computed(() => {
      let isAllPass = true
      emails.forEach((email) => {
        if (!email.validate) {
          isAllPass = false
        }
      })
      return isAllPass
    })

    const handleChange = function (value, index) {
      if (!value) {
        emailDoms[index].handleValidate()
      } else {
        emailDoms[index].elInput.focus()
      }
    }

    // 获取数据操作

    getChannel().then((res) => {
      if (res.data.code === 20000) {
        res.data.data.email.forEach((email, index) => {
          emails[index].isChecked = !!email.need_send
          emails[index].email = email.address
        })
        emailsCopy = res.data.data.email
      }
      loading.value = false
    })

    // 保存操作

    function isChangeEmails() {
      let emailCopy = {}
      let isChange = false
      emails.forEach((email, index) => {
        emailCopy = emailsCopy[index]
        if (
          email.isChecked !== !!emailCopy.need_send ||
          email.email !== emailCopy.email
        ) {
          isChange = true
        }
      })
      return isChange
    }

    function saveFunc() {
      if (!isAllPass.value) {
        return
      }

      if (isChangeEmails()) {
        let params = []
        emails.forEach((email, index) => {
          params.push({
            address: email.email,
            idx: index + 1,
            need_send: email.isChecked ? 1 : 0
          })
        })

        params = {
          email: JSON.stringify(params)
        }

        setChannel(params).then((res) => {
          if (res.data.code === 20000) {
            ElMessage.success($t('$saveSuccess'))
          } else {
            ElMessage.error($t('$saveFail'))
          }
        })
      } else {
        ElMessage.error($t('$noChange'))
      }
    }

    const debounceSaveFunc = debounce(() => {
      setTimeout(saveFunc, 300)
    }, 500)

    return {
      emails,
      validate,
      handleValidateResult,
      isAllPass,
      emailDoms,
      handleChange,
      debounceSaveFunc
    }
  }
}
</script>
<style lang="scss" scoped>
.noticeSettingTitle {
  font-weight: 500;
}

.saveBtn {
  background: #337ab7;
  color: white;
}

.userInput {
  margin-left: 30px;
  width: 500px;

  :deep(.el-input) {
    max-width: unset !important;
  }
}

.marginTop {
  margin-top: 25px;
}

.link {
  color: #409eff;
  text-decoration: none;
}

.title {
  color: #777;
  font-size: 18px;
}
</style>
