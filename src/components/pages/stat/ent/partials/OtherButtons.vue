<script setup>
const props = defineProps({
  items: {},
  button2Ref: null,
  popover2Ref: null
})

const emits = defineEmits(['publish'])

const publish = () => {
  emits('publish')
}
</script>
<template>
<el-popover
    ref="props.popover2Ref"
    :virtual-ref="props.button2Ref"
    trigger="hover"
    virtual-triggering
    :width="150"
    :offset="1"
    transition="fade-in-linear"
  >
    <ul class="popover">
      <li class="popover__list--more">
        <a href="#" @click.prevent="publish()" class="popover__list__link">
          <span class="popover__list__link__text">{{ $t('$publishSharedUrl') }}</span>
        </a>
      </li>
    </ul>
  </el-popover>
</template>
<style scoped lang="scss">
.popover {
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
