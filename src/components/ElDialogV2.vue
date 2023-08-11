<template>
  <el-dialog
    v-bind="$attrs"
    @closeAutoFocus="closeAutoFocus"
    @openAutoFocus="openAutoFocus"
  >
    <template v-for="(index, name) in $slots" v-slot:[name]>
      <slot :name="name"></slot>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: 'ElDialogV2',
  setup(props, ctx) {
    const closeAutoFocus = () => {
      let nintCount = document.body.getAttribute('nint-count') * 1
      const needDeleteHiddenClass = nintCount === 1

      if (needDeleteHiddenClass) {
        const classList = document.body.getAttribute('class')
        document.body.setAttribute(
          'class',
          classList.replace(' nint-dialog-parent--hidden', '')
        )
        nintCount = 0
      } else {
        if (nintCount > 0) {
          nintCount--
        }
      }
      document.body.setAttribute('nint-count', nintCount)
      return true
    }
    const openAutoFocus = () => {
      let nintCount = document.body.getAttribute('nint-count') * 1
      const classList = document.body.getAttribute('class')
      if (!classList.includes('nint-dialog-parent--hidden')) {
        document.body.setAttribute(
          'class',
          classList.concat(' nint-dialog-parent--hidden')
        )
        nintCount = 1
      } else {
        nintCount++
      }
      document.body.setAttribute('nint-count', nintCount)
      return true
    }

    return {
      openAutoFocus,
      closeAutoFocus
    }
  }
}
</script>
