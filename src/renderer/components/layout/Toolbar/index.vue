<template>
  <div :class="[$style.toolbar, { [$style.fullscreen]: isFullscreen }]">
    <div :class="$style.nav">
      <button type="button" :class="$style.navBtn" aria-label="后退" title="后退" @click="handleBack">
        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 451.847 451.847" space="preserve">
          <use xlink:href="#icon-left" />
        </svg>
      </button>
      <button type="button" :class="$style.navBtn" aria-label="前进" title="前进" @click="handleForward">
        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 451.846 451.847" space="preserve">
          <use xlink:href="#icon-right" />
        </svg>
      </button>
    </div>
    <div :class="$style.searchWrap">
      <SearchInput />
    </div>
    <div :class="$style.right">
      <div v-if="appSetting['common.controlBtnPosition'] == 'left'" :class="$style.logo">LX MUSIC</div>
      <ControlBtns v-else />
    </div>
  </div>
</template>

<script setup>
import { isFullscreen } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'
import { useRouter } from '@common/utils/vueRouter'
import ControlBtns from './ControlBtns.vue'
import SearchInput from './SearchInput.vue'

const router = useRouter()

const handleBack = () => {
  router.back()
}
const handleForward = () => {
  router.forward()
}

</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.toolbar {
  display: flex;
  height: @height-toolbar;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px 0 16px;
  -webkit-app-region: drag;
  z-index: 2;
  box-shadow: 0 1px 0 rgba(0, 0, 0, .04);
  box-sizing: border-box;

  &.fullscreen {
    -webkit-app-region: no-drag;
    .logo {
      display: none;
    }
  }
}

.nav {
  flex: none;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.navBtn {
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  outline: none;
  border-radius: 50%;
  background-color: transparent;
  color: #6b6b6b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color @transition-fast, color @transition-fast;

  svg {
    width: 13px;
    height: 13px;
    fill: currentColor;
  }

  &:hover {
    background-color: rgba(0, 0, 0, .05);
    color: #333;
  }
  &:active {
    background-color: rgba(0, 0, 0, .09);
  }
}

.searchWrap {
  flex: auto;
  min-width: 0;
  display: flex;
  justify-content: center;
  padding: 0 24px;
}

.right {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  min-width: 96px;
}

.logo {
  box-sizing: border-box;
  padding: 0 @height-toolbar * .4;
  height: @height-toolbar;
  color: var(--color-primary);
  flex: none;
  text-align: center;
  line-height: @height-toolbar;
  font-weight: bold;
}

</style>
