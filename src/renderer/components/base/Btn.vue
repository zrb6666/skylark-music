<template>
  <button
    :class="[$style.btn, {[$style.min]: min}, {[$style.outline]: outline}]"
    tabindex="0"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<script>
export default {
  props: {
    min: {
      type: Boolean,
    },
    outline: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.btn {
  display: inline-block;
  border: 1px solid transparent;
  border-radius: 16px;
  cursor: pointer;
  padding: 7px 18px;
  color: var(--color-primary);
  outline: none;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  background-color: rgba(236, 65, 65, .08);
  font-size: 13px;
  line-height: 1.4;
  white-space: nowrap;
  &[disabled] {
    opacity: .4;
    cursor: default;
  }

  &.outline {
    color: #555;
    background-color: transparent;
    border-color: rgba(0, 0, 0, .14);

    &:hover {
      color: var(--color-primary);
      border-color: rgba(236, 65, 65, .5);
      background-color: rgba(236, 65, 65, .06);
    }
  }

  &:hover {
    background-color: rgba(236, 65, 65, .15);
  }
  &:active {
    background-color: rgba(236, 65, 65, .22);
  }
}

.min {
  padding: 4px 12px;
  font-size: 12px;
}

</style>
