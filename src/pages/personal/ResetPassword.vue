<template>
  <div class="title">
    <q-icon name="fas fa-sliders-h"></q-icon>
    <span class="personalInformationTitle">
      &nbsp;&nbsp;{{ $t('$passwordChange') }}
    </span>
  </div>
  <div class="main" v-loading2="loading">
    <el-row>
      <el-col :span="3" class="label"></el-col>
      <el-col :span="16">
        <label :class="[newError ? 'tootip active' : 'tootip', 'fz-12']">
          {{ $t('$passwordRequirements') }}
        </label>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="3" class="label">
        <label class="add-label add-label1">
          ■{{ $t('$currentPassword') }}
        </label>
      </el-col>
      <el-col :span="16">
        <el-input
          v-model="passwordObj.old"
          :placeholder="$t('$currentPasswordPlaceholder')"
          type="password"
          maxlength="20"
        ></el-input>
        <p class="error" v-show="oldError">
          <q-icon name="error"></q-icon>
          {{ $t('$currentPasswordError') }}
        </p>
      </el-col>
    </el-row>

    <el-row>
      <el-col :span="3" class="label">
        <label class="add-label">■{{ $t('$newPassword') }}</label>
      </el-col>
      <el-col :span="16">
        <el-input
          v-model="passwordObj.new"
          :placeholder="$t('$newPasswordPlaceholder')"
          type="password"
          maxlength="20"
          @input="number"
        ></el-input>
        <p class="error" v-show="newError1">
          <q-icon name="error"></q-icon>
          {{ $t('$newPasswordError') }}
        </p>
      </el-col>
    </el-row>

    <el-row>
      <el-col :span="3" class="label"></el-col>
      <el-col :span="16">
        <span>
          {{ $t('$passwordStrength') }}:{{
            strength > 2
              ? $t('$strong')
              : strength > 1
              ? $t('$medium')
              : $t('$weak')
          }}
        </span>
      </el-col>
    </el-row>
    <el-row>
      <el-col :span="3" class="label"></el-col>
      <el-col :span="16">
        <div class="pass-strength">
          <span :class="strength > 0 ? 'low border' : 'border'"></span>
          <span :class="strength > 1 ? 'normal border' : 'border'"></span>
          <span :class="strength > 2 ? 'strong border' : 'border'"></span>
        </div>
      </el-col>
    </el-row>

    <el-row>
      <el-col :span="3" class="label">
        <label class="add-label">■{{ $t('$newPasswordConfirm') }}</label>
      </el-col>
      <el-col :span="16">
        <el-input
          v-model="passwordObj.newAgain"
          :placeholder="$t('$newPasswordConfirmPlaceholder')"
          type="password"
          maxlength="20"
        ></el-input>
        <p class="error" v-show="againError === 'error'">
          <q-icon name="error"></q-icon>
          {{ $t('$passwordMismatchError') }}
        </p>
        <p class="error" v-show="againError === 'null'">
          <q-icon name="error"></q-icon>
          {{ $t('$newPasswordConfirmError') }}
        </p>
      </el-col>
    </el-row>

    <el-row class="b-flex b-align-center b-flex-direction-column">
      <div>
        {{ $t('$confirmMessage') }}
      </div>

      <NButton
        colorType="orange"
        @click="reset"
        class="q-ml-md"
        style="width: 160px"
      >
        {{ $t('$confirmButton') }}
      </NButton>
    </el-row>
  </div>
</template>
<script>
import { reactive, toRefs } from 'vue'

import { ElMessage } from 'element-plus'

import { modifyPwd } from '@/api/personalInformation'
import { $t } from '@/boot/i18n'
import NButton from '@/components/NButton'

export default {
  name: 'resetPassword',
  components: {
    NButton
  },
  setup() {
    const state = reactive({
      strength: 0,

      passwordObj: {
        old: '',
        new: '',
        newAgain: ''
      },

      oldError: false,
      newError: false,
      newError1: false,
      againError: ''
    })

    // 修改密码
    function reset() {
      if (state.passwordObj.old.length < 1) {
        state.oldError = true
      } else {
        state.oldError = false
      }
      if (state.passwordObj.new.length < 1) {
        state.newError1 = true
      } else {
        state.newError1 = false
      }
      if (state.passwordObj.newAgain.length < 1) {
        state.againError = 'null'
      } else if (state.passwordObj.newAgain !== state.passwordObj.new) {
        state.againError = 'error'
      } else {
        state.againError = ''
      }
      if (
        state.passwordObj.new.length < 8 ||
        state.passwordObj.new.length > 20
      ) {
        state.newError = true
      } else if (state.strength < 3) {
        state.newError = true
      } else {
        state.newError = false
      }
      if (
        state.newError ||
        state.againError ||
        state.oldError ||
        state.newError1
      ) {
        return false
      }
      const param = {
        old_pwd: state.passwordObj.old,
        new_pwd: state.passwordObj.new
      }
      modifyPwd(param).then((res) => {
        if (res?.data?.code === 20000) {
          if (res.data.data.success) {
            ElMessage.success($t('$passwordChangeSuccess'))
            state.passwordObj = {
              old: '',
              new: '',
              newAgain: ''
            }
          } else {
            ElMessage.error(res.data.data.msg)
          }
        }
      })
    }
    function containsOtherCharacters(str) {
      const regex = /[^0-9a-zA-Z]/
      return regex.test(str)
    }
    // 密码校验
    function number() {
      const numberAlphaRe = /[0-9]/
      // const nonAlphaRe = /[^A-Za-z0-9]/
      const upperAlphare = /[A-Z]/
      const lowerAlphaRe = /[a-z]/
      state.strength = 0
      const flag = numberAlphaRe.test(state.passwordObj.new) || false
      // const flag1 = nonAlphaRe.test(state.passwordObj.new) || false
      const flag2 = upperAlphare.test(state.passwordObj.new) || false
      const flag3 = lowerAlphaRe.test(state.passwordObj.new) || false
      const flag4 = containsOtherCharacters(state.passwordObj.new)
      if (state.passwordObj.new.length > 0) {
        state.strength = 1
      }
      if (
        flag + flag2 + flag3 + flag4 > 1 &&
        state.passwordObj.new.length >= 8
      ) {
        state.strength = flag + flag2 + flag3 + flag4
      }
    }
    return {
      reset,

      ...toRefs(state),

      number
    }
  }
}
</script>
<style scoped lang="scss">
.pass-strength {
  font-size: 1.6em;
  font-weight: 300;
  letter-spacing: 0.01em;
  line-height: 1.6;

  .border {
    border: 1px solid #ccc;
    display: inline-block;
    height: 8px;
    margin-right: 10px;
    width: 70px;
  }

  .low {
    background-color: red;
  }

  .normal {
    background-color: yellow;
  }

  .strong {
    background-color: green;
  }
}

.main {
  background-color: #fafafa;
  border: solid 1px #eee;
  border-radius: 4px;
  box-shadow: 0 0 4px rgb(0 0 0 / 8%) inset;
  margin: 0 10px;
  // width: 100%;
  padding: 15px;
}

.title {
  color: #777;
  font-size: 18px;
  margin: 20px 0;
}

.fz-12 {
  font-size: 12px;
}

.label {
  align-items: center;
  display: flex;
  min-width: 260px;
}

.el-row {
  margin: 5px 0;
}

.el-input {
  width: 260px;
}

.error {
  color: #f47459;
  font-size: 12px;
  font-weight: 700;
  margin: 7px 0 0;
  margin-left: 10px;

  i {
    color: #f47459;
    font-size: 14px;
    margin-top: -2px;
  }
}
</style>
