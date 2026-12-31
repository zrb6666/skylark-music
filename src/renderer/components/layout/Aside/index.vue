<template>
  <div :class="[$style.aside, { [$style.fullscreen]: isFullscreen }]">
    <ControlBtns v-if="appSetting['common.controlBtnPosition'] == 'left'" />
    <div :class="$style.brand">
      <svg :class="$style.logo" viewBox="0 0 44 44" role="img" aria-label="LX MUSIC">
        <defs>
          <radialGradient id="lx-brand-bg" cx="30%" cy="24%" r="86%">
            <stop offset="0%" stop-color="#ff6a5f" />
            <stop offset="48%" stop-color="#e21f1f" />
            <stop offset="100%" stop-color="#a90707" />
          </radialGradient>
          <linearGradient id="lx-brand-disc" x1="18%" y1="12%" x2="82%" y2="88%">
            <stop offset="0%" stop-color="#ffffff" />
            <stop offset="100%" stop-color="#ebebeb" />
          </linearGradient>
          <linearGradient id="lx-brand-label" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ef3a32" />
            <stop offset="100%" stop-color="#b40b0b" />
          </linearGradient>
        </defs>
        <circle cx="22" cy="22" r="22" fill="url(#lx-brand-bg)" />
        <path d="M8.4 13.4A15.4 15.4 0 0 1 21.2 5.5" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.8" stroke-linecap="round" />
        <circle cx="22" cy="22.8" r="12.6" fill="rgba(96,0,0,.24)" />
        <circle cx="22" cy="22" r="12.6" fill="url(#lx-brand-disc)" />
        <circle cx="22" cy="22" r="10" fill="none" stroke="#c81616" stroke-opacity=".14" stroke-width="1" />
        <circle cx="22" cy="22" r="7.4" fill="none" stroke="#c81616" stroke-opacity=".11" stroke-width="1" />
        <circle cx="22" cy="22" r="4.8" fill="url(#lx-brand-label)" />
        <circle cx="22" cy="22" r="1.7" fill="#fff" />
      </svg>
      <div :class="$style.brandText">
        <span :class="$style.brandName">LX MUSIC</span>
        <span :class="$style.brandDesc">发现好音乐</span>
      </div>
    </div>
    <NavBar />
    <div :class="$style.version">LX MUSIC · 网易云风格</div>
  </div>
</template>

<script setup>
import { isFullscreen } from '@renderer/store'
import { appSetting } from '@renderer/store/setting'

import ControlBtns from './ControlBtns.vue'
import NavBar from './NavBar.vue'

</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.aside {
  height: 100%;
  position: relative;
  transition: @transition-normal;
  transition-property: background-color;
  background-color: #fafafa;
  border-right: 1px solid rgba(0, 0, 0, .05);
  box-sizing: border-box;
  -webkit-app-region: drag;
  -webkit-user-select: none;
  display: flex;
  flex-flow: column nowrap;
  overflow: hidden;

  &.fullscreen {
    -webkit-app-region: no-drag;
  }
}

.brand {
  flex: none;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 22px 18px 18px 18px;
}

.logo {
  flex: none;
  display: block;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(194, 12, 12, .26), 0 1px 3px rgba(194, 12, 12, .18);
  -webkit-user-drag: none;
}

.brandText {
  display: flex;
  flex-flow: column nowrap;
  min-width: 0;
  line-height: 1.25;
}

.brandName {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 1.5px;
  color: #222;
  white-space: nowrap;
}

.brandDesc {
  margin-top: 2px;
  font-size: 11px;
  letter-spacing: 1px;
  color: #999;
  white-space: nowrap;
}

.version {
  flex: none;
  padding: 10px 18px 14px;
  font-size: 10px;
  letter-spacing: .5px;
  color: #c2c2c2;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

</style>
