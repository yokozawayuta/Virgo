<script setup>
import { ref } from 'vue'

const props = defineProps({
  items: {},
  otherButtonsRef: null
})

const emits = defineEmits([
  'publishSharedUrl',
])

const popoverRef = ref(null)

/**
 * 共有URLを公開する
 * @emits publishSharedUrl
 * @returns {void}
 */
const publishSharedUrl = () => {
  emits('publishSharedUrl')
  if (popoverRef.value) {
    popoverRef.value.hide()
  }
}
</script>

<template>
  <el-popover
      ref="popoverRef"
      :virtual-ref="props.otherButtonsRef"
      trigger="click"
      virtual-triggering
      :width="150"
      :offset="1"
      transition="fade-in-linear"
    >
      <ul class="popover">
        <li class="popover__list--more">
          <a
            href="#"
            @click.prevent="publishSharedUrl()"
            class="popover__list__link"
          >
            <span class="popover__list__link__text">
              {{ $t('$publishSharedUrl') }}
            </span>
          </a>
        </li>
      </ul>
    </el-popover>
  </template>

<style scoped lang="scss">
.popover {
  list-style: none;
  margin: 0;
  padding: 0;

  &__list {
    line-height: 200%;
    list-style: none;

    &--more{
      text-align: center;
    }

    &__link{
      &__text {
        text-wrap: nowrap;

        &--more{
          text-align: center;
        }
      }
    }
  }
}

.fade-in-linear {
  transition: opacity 0.1s ease;
}
</style>
