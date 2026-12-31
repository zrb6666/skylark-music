<template>
  <div :class="[$style.player, { [$style.playing]: isPlay }]">
    <div :class="$style.progress">
      <common-progress-bar v-if="!isShowPlayerDetail" :class-name="$style.progressBar" :progress="progress" :handle-transition-end="handleTransitionEnd" :is-active-transition="isActiveTransition" />
    </div>

    <div :class="$style.left">
      <div :class="$style.picContent" :aria-label="$t('player__pic_tip')" @contextmenu="handleToMusicLocation" @click="showPlayerDetail">
        <img v-if="musicInfo.pic" :src="musicInfo.pic" decoding="async" @error="imgError">
        <div v-else :class="$style.emptyPic">LX</div>
      </div>
      <div :class="$style.infoContent">
        <div :class="$style.title" :aria-label="title + $t('copy_tip')" @click="showPlayerDetail" @contextmenu.prevent="handleCopy(title)">
          {{ title || '未在播放' }}
        </div>
        <div :class="$style.status">
          <span :class="$style.singer">{{ musicInfo.singer || statusText || 'LX Music · 发现好音乐' }}</span>
          <span v-if="musicInfo.singer && statusText" :class="$style.statusText">{{ statusText }}</span>
        </div>
      </div>
      <button
        type="button"
        :class="[$style.loveBtn, { [$style.loved]: isLoved }]"
        :aria-label="isLoved ? '取消喜欢' : '喜欢'"
        :title="isLoved ? '取消喜欢' : '喜欢'"
        @click="handleToggleLove"
      >
        <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 444.87 391.18" space="preserve">
          <use xlink:href="#icon-love" />
        </svg>
      </button>
    </div>

    <div :class="$style.center">
      <div :class="$style.playBtnRow">
        <div :class="$style.playBtn" :aria-label="$t('player__prev')" @click="playPrev()">
          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
            <use xlink:href="#icon-prevMusic" />
          </svg>
        </div>
        <div :class="[$style.playBtn, $style.playBtnMain]" :aria-label="isPlay ? $t('player__pause') : $t('player__play')" @click="togglePlay">
          <svg v-if="isPlay" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
            <use xlink:href="#icon-pause" />
          </svg>
          <svg v-else version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
            <use xlink:href="#icon-play" />
          </svg>
        </div>
        <div :class="$style.playBtn" :aria-label="$t('player__next')" @click="playNext()">
          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
            <use xlink:href="#icon-nextMusic" />
          </svg>
        </div>
      </div>
      <div :class="$style.timeRow">
        <span>{{ nowPlayTimeStr }}</span>
        <span :class="$style.timeSep">/</span>
        <span>{{ maxPlayTimeStr }}</span>
      </div>
    </div>

    <div :class="$style.right">
      <control-btns />
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import { clipboardWriteText } from '@common/utils/electron'
import ControlBtns from './ControlBtns.vue'
import usePlayProgress from '@renderer/utils/compositions/usePlayProgress'
import {
  statusText,
  musicInfo,
  isShowPlayerDetail,
  isPlay,
  playInfo,
  playMusicInfo,
} from '@renderer/store/player/state'
import {
  setMusicInfo,
  setShowPlayerDetail,
} from '@renderer/store/player/action'
import { appSetting } from '@renderer/store/setting'
import { togglePlay, playNext, playPrev, collectMusic, uncollectMusic } from '@renderer/core/player'
import { loveList } from '@renderer/store/list/state'
import { checkListExistMusic } from '@renderer/store/list/action'
import { LIST_IDS } from '@common/constants'
import { formatMusicName } from '@renderer/utils'

export default {
  name: 'CorePlayBar',
  components: {
    ControlBtns,
  },
  setup() {
    const router = useRouter()

    const {
      nowPlayTimeStr,
      maxPlayTimeStr,
      progress,
      isActiveTransition,
      handleTransitionEnd,
    } = usePlayProgress()

    const showPlayerDetail = () => {
      if (!playMusicInfo.musicInfo) return
      setShowPlayerDetail(true)
    }
    const handleCopy = (text) => {
      if (text) clipboardWriteText(text)
    }

    const imgError = () => {
      setMusicInfo({ pic: null })
    }

    const handleToMusicLocation = () => {
      const listId = playMusicInfo.listId
      if (!listId || listId == LIST_IDS.DOWNLOAD || !playMusicInfo.musicInfo) return
      if (playInfo.playIndex == -1) return
      void router.push({
        path: '/list',
        query: {
          id: listId,
          scrollIndex: playInfo.playIndex,
        },
      })
    }

    const title = computed(() => {
      return musicInfo.name
        ? formatMusicName(appSetting['download.fileName'], musicInfo.name, musicInfo.singer)
        : ''
    })

    // ---- 喜欢（收藏到「我喜欢的音乐」） ----
    const isLoved = ref(false)
    const getPlayMusicInfo = () => {
      const info = playMusicInfo.musicInfo
      if (!info) return null
      return 'progress' in info ? info.metadata.musicInfo : info
    }
    const updateLoved = async() => {
      const info = getPlayMusicInfo()
      if (!info) {
        isLoved.value = false
        return
      }
      try {
        isLoved.value = await checkListExistMusic(loveList.id, info.id)
      } catch (err) {
        isLoved.value = false
      }
    }
    watch(() => playMusicInfo.musicInfo, updateLoved, { immediate: true })
    const handleToggleLove = () => {
      if (!playMusicInfo.musicInfo) return
      if (isLoved.value) uncollectMusic()
      else collectMusic()
      setTimeout(updateLoved, 300)
    }

    return {
      musicInfo,
      nowPlayTimeStr,
      maxPlayTimeStr,
      progress,
      isActiveTransition,
      handleTransitionEnd,
      handleCopy,
      imgError,
      statusText,
      title,
      showPlayerDetail,
      isPlay,
      togglePlay,
      playNext,
      playPrev,
      handleToMusicLocation,
      isShowPlayerDetail,
      isLoved,
      handleToggleLove,
    }
  },
}
</script>


<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.player {
  position: relative;
  height: @height-player;
  box-sizing: border-box;
  display: flex;
  flex-flow: row nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 6px 14px 2px 16px;
  z-index: 2;
  background-color: var(--color-main-background);
  box-shadow: 0 -1px 0 rgba(0, 0, 0, .05);

  * {
    box-sizing: border-box;
  }
}

.progress {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  padding-bottom: 6px;
  z-index: 3;

  .progressBar {
    height: 2px;
    border-radius: 0;
  }
}

/* ---------- 左：封面 + 歌名 + 喜欢 ---------- */
.left {
  flex: 1 1 30%;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.picContent {
  position: relative;
  flex: none;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  cursor: pointer;
  background-color: #1f1f1f;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, .08), 0 3px 10px rgba(0, 0, 0, .18);
  transition: opacity @transition-fast;

  &:hover {
    opacity: .86;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
    animation: coverSpin 18s linear infinite;
    animation-play-state: paused;
  }

  &:after {
    .mixin-after();
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .25), inset 0 0 0 3px rgba(0, 0, 0, .14);
    pointer-events: none;
  }
}

.playing .picContent img {
  animation-play-state: running;
}

.emptyPic {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: .5px;
  background: linear-gradient(135deg, #ff6b4a 0%, #c20c0c 100%);
}

@keyframes coverSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.infoContent {
  flex: auto;
  min-width: 0;
  display: flex;
  flex-flow: column nowrap;
  justify-content: center;
  line-height: 1.4;
}

.title {
  font-size: 13.5px;
  font-weight: 500;
  color: #222;
  cursor: pointer;
  .mixin-ellipsis-1();

  &:hover {
    color: var(--color-primary);
  }
}

.status {
  margin-top: 3px;
  font-size: 12px;
  color: #999;
  .mixin-ellipsis-1();

  .singer {
    .mixin-ellipsis-1();
  }
  .statusText {
    margin-left: 6px;
    color: #b8b8b8;
  }
}

.loveBtn {
  flex: none;
  width: 30px;
  height: 30px;
  padding: 0;
  border: none;
  outline: none;
  border-radius: 50%;
  background-color: transparent;
  color: #9a9a9a;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color @transition-fast, background-color @transition-fast;

  svg {
    width: 17px;
    height: 17px;
    fill: currentColor;
    transition: transform @transition-fast;
  }

  &:hover {
    color: #ec4141;
    background-color: rgba(236, 65, 65, .08);

    svg {
      transform: scale(1.12);
    }
  }
  &:active svg {
    transform: scale(.94);
  }
  &.loved {
    color: #ec4141;
  }
}

/* ---------- 中：播放控制 + 时间 ---------- */
.center {
  flex: 0 0 auto;
  display: flex;
  flex-flow: column nowrap;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.playBtnRow {
  display: flex;
  align-items: center;
  gap: 18px;
}

.playBtn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: #333;
  cursor: pointer;
  transition: color @transition-fast, background-color @transition-fast, transform @transition-fast;

  svg {
    width: 19px;
    height: 19px;
    fill: currentColor;
  }

  &:hover {
    color: var(--color-primary);
  }
  &:active {
    transform: scale(.92);
  }
}

.playBtnMain {
  width: 38px;
  height: 38px;
  color: #fff;
  background-color: var(--color-primary);
  box-shadow: 0 4px 12px rgba(194, 12, 12, .28);

  svg {
    width: 17px;
    height: 17px;
  }

  &:hover {
    color: #fff;
    background-color: #d72626;
  }
}

.timeRow {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-top: 1px;
  font-size: 11px;
  color: #9a9a9a;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.timeSep {
  opacity: .5;
}

/* ---------- 右：附加控制 ---------- */
.right {
  flex: 1 1 30%;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

</style>
