<template>
  <router-view />
</template>

<script>
import { defineComponent, getCurrentInstance } from 'vue'

export default defineComponent({
  name: 'App',
  setup() {
    const ElDialog = getCurrentInstance().appContext.components.ElDialog

    ElDialog.emits.closeAutoFocus = () => {
      const needDeleteHiddenClass = ElDialog.nintCount === 1

      if (needDeleteHiddenClass) {
        const classList = document.body.getAttribute('class')
        document.body.setAttribute(
          'class',
          classList.replace(' nint-dialog-parent--hidden', '')
        )
        ElDialog.nintCount = 0
      } else {
        if (ElDialog.nintCount > 0) {
          ElDialog.nintCount--
        }
      }
      return true
    }
    ElDialog.emits.openAutoFocus = () => {
      const classList = document.body.getAttribute('class')
      if (!classList.includes('nint-dialog-parent--hidden')) {
        document.body.setAttribute(
          'class',
          classList.concat(' nint-dialog-parent--hidden')
        )
        ElDialog.nintCount = 1
      } else {
        ElDialog.nintCount++
      }
      return true
    }

    console.log(getCurrentInstance())
  }
})
</script>
