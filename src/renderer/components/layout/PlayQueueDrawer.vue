<template>
  <transition enter-active-class="animated-fast fadeIn" leave-active-class="animated-fast fadeOut">
    <div v-if="isShowPlayList" :class="[$style.mask, { [$style.detailMode]: isShowPlayerDetail }]" @click="handleClose">
      <div :class="[$style.drawer, { [$style.drawerDragging]: drag.active }]" role="region" :aria-label="$t('play_list__title')" ignore-tip @click.stop>
        <header :class="$style.header">
          <div :class="$style.headerTitle">
            <span :class="$style.title">{{ $t('play_list__title') }}</span>
            <span :class="$style.count">{{ $t('play_list__count', { num: totalCount }) }}</span>
          </div>
          <button v-if="tempList.length" type="button" :class="$style.clearBtn" @click="handleClearTemp">
            {{ $t('play_list__clear_later') }}
          </button>
        </header>

        <div ref="dom_body" class="scroll" :class="$style.body" @scroll="closeMenu">
          <!-- 稍后播放 -->
          <section v-if="tempList.length" :class="$style.section">
            <h3 :class="$style.sectionTitle">
              <span :class="$style.sectionName">{{ $t('play_list__later') }}</span>
              <span :class="$style.sectionCount">{{ tempList.length }}</span>
              <span v-if="tempList.length > 1" :class="$style.sectionTip">{{ $t('play_list__drag_tip') }}</span>
            </h3>
            <ul :class="$style.list">
              <li
                v-for="(item, index) in tempList"
                :key="'temp_' + item.id + '_' + item.idx"
                :class="[
                  $style.item,
                  {
                    [$style.itemActive]: isTempCurrent(item),
                    [$style.itemDragging]: drag.moving && drag.section === 'temp' && drag.from === index,
                    [$style.dropBefore]: isDropTarget('temp', index, 'before'),
                    [$style.dropAfter]: isDropTarget('temp', index, 'after'),
                  },
                ]"
                :draggable="tempList.length > 1"
                :data-current="isTempCurrent(item) ? '1' : null"
                @click="handlePlayTemp(index)"
                @dragstart="handleDragStart($event, 'temp', index)"
                @dragover="handleDragOver($event, 'temp', index)"
                @drop="handleDrop($event, 'temp')"
                @dragend="resetDrag"
                @contextmenu.prevent.stop="openMenu($event, 'temp', index)"
              >
                <span v-if="tempList.length > 1" :class="$style.handle" :title="$t('play_list__drag_tip')" @click.stop>
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
                    <use xlink:href="#icon-queue-drag" />
                  </svg>
                </span>
                <span :class="$style.num">
                  <svg v-if="isTempCurrent(item)" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
                    <use xlink:href="#icon-play" />
                  </svg>
                  <template v-else>{{ index + 1 }}</template>
                </span>
                <span :class="$style.name">{{ item.name }}</span>
                <span :class="$style.singer">{{ item.singer }}</span>
                <span :class="$style.interval">{{ item.interval || '--:--' }}</span>
                <span :class="$style.actions">
                  <button
                    v-if="index > 0"
                    type="button"
                    :class="$style.itemBtn"
                    :aria-label="$t('play_list__move_top')"
                    :title="$t('play_list__move_top')"
                    @click.stop="moveTempRow(index, 0)"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
                      <use xlink:href="#icon-queue-top" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    :class="$style.itemBtn"
                    :aria-label="$t('play_list__remove')"
                    :title="$t('play_list__remove')"
                    @click.stop="handleRemoveTemp(index)"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
                      <use xlink:href="#icon-window-close" />
                    </svg>
                  </button>
                </span>
              </li>
            </ul>
          </section>

          <!-- 主队列 -->
          <section :class="$style.section">
            <h3 :class="$style.sectionTitle">
              <span :class="$style.sectionName">{{ queueTitle }}</span>
              <span :class="$style.sectionCount">{{ queue.length }}</span>
              <span v-if="canReorderQueue && queue.length > 1" :class="$style.sectionTip">{{ $t('play_list__drag_tip') }}</span>
            </h3>
            <ul v-if="visibleQueue.length" :class="$style.list">
              <li
                v-for="item in visibleQueue"
                :key="item.idx + '_' + item.id"
                :class="[
                  $style.item,
                  {
                    [$style.itemActive]: isCurrent(item),
                    [$style.itemDragging]: drag.moving && drag.section === 'queue' && drag.from === item.idx,
                    [$style.dropBefore]: isDropTarget('queue', item.idx, 'before'),
                    [$style.dropAfter]: isDropTarget('queue', item.idx, 'after'),
                  },
                ]"
                :draggable="canReorderQueue && queue.length > 1"
                :data-current="isCurrent(item) ? '1' : null"
                @click="handlePlay(item)"
                @dragstart="handleDragStart($event, 'queue', item.idx)"
                @dragover="handleDragOver($event, 'queue', item.idx)"
                @drop="handleDrop($event, 'queue')"
                @dragend="resetDrag"
                @contextmenu.prevent.stop="openMenu($event, 'queue', item.idx)"
              >
                <span v-if="canReorderQueue && queue.length > 1" :class="$style.handle" :title="$t('play_list__drag_tip')" @click.stop>
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
                    <use xlink:href="#icon-queue-drag" />
                  </svg>
                </span>
                <span :class="$style.num">
                  <svg v-if="isCurrent(item)" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
                    <use xlink:href="#icon-play" />
                  </svg>
                  <template v-else>{{ item.idx + 1 }}</template>
                </span>
                <span :class="$style.name">{{ item.name }}</span>
                <span :class="$style.singer">{{ item.singer }}</span>
                <span :class="$style.interval">{{ item.interval || '--:--' }}</span>
                <span :class="$style.actions">
                  <button
                    type="button"
                    :class="$style.itemBtn"
                    :aria-label="$t('play_list__play_next')"
                    :title="$t('play_list__play_next')"
                    @click.stop="handlePlayNext(item)"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
                      <use xlink:href="#icon-queue-next" />
                    </svg>
                  </button>
                  <button
                    v-if="canLocate"
                    type="button"
                    :class="$style.itemBtn"
                    :aria-label="$t('play_list__locate')"
                    :title="$t('play_list__locate')"
                    @click.stop="handleLocate(item)"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 451.846 451.847" space="preserve">
                      <use xlink:href="#icon-right" />
                    </svg>
                  </button>
                  <button
                    v-if="canReorderQueue"
                    type="button"
                    :class="$style.itemBtn"
                    :aria-label="$t('play_list__remove_from_list')"
                    :title="$t('play_list__remove_from_list')"
                    @click.stop="handleRemoveFromList(item)"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
                      <use xlink:href="#icon-window-close" />
                    </svg>
                  </button>
                </span>
              </li>
            </ul>
            <div v-else :class="$style.empty">
              <p>{{ $t('play_list__empty') }}</p>
              <button type="button" :class="$style.emptyBtn" @click="handleGoDiscover">{{ $t('play_list__go_discover') }}</button>
            </div>
          </section>
        </div>

        <transition enter-active-class="animated-fast fadeIn" leave-active-class="animated-fast fadeOut">
          <div v-if="tip" :class="$style.tip" role="status">{{ tip }}</div>
        </transition>
      </div>
    </div>
  </transition>

  <teleport to="#root">
    <div v-if="menu.show" :class="$style.menuLayer">
      <div :class="$style.menuBackdrop" @mousedown="closeMenu" @contextmenu.prevent="closeMenu"></div>
      <ul
        ref="dom_menu"
        :class="$style.menu"
        :style="{ left: menu.x + 'px', top: menu.y + 'px' }"
        role="menu"
      >
        <template v-for="item in menuItems" :key="item.key">
          <li v-if="item.divider" :class="$style.menuDivider" role="separator"></li>
          <li v-else :class="$style.menuRow" role="none">
            <button
              type="button"
              role="menuitem"
              :class="[$style.menuItem, { [$style.menuItemDanger]: item.danger }]"
              :disabled="item.disabled ? true : null"
              @click="handleMenuClick(item)"
            >{{ item.label }}</button>
          </li>
        </template>
      </ul>
    </div>
  </teleport>
</template>

<script>
import { computed, reactive, ref, watch, nextTick, onMounted, onBeforeUnmount } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import { useI18n } from '@renderer/plugins/i18n'
import {
  isShowPlayList,
  isShowPlayerDetail,
  playInfo,
  playMusicInfo,
  tempPlayList,
} from '@renderer/store/player/state'
import {
  setShowPlayList,
  getList,
  removeTempPlayList,
  clearTempPlayeList,
  moveTempPlayList,
  addTempPlayList,
} from '@renderer/store/player/action'
import { playList, playTempMusicByIndex } from '@renderer/core/player'
import { userLists } from '@renderer/store/list/state'
import { updateListMusicsPosition, removeListMusics } from '@renderer/store/list/action'
import { LIST_IDS } from '@common/constants'

const MAX_RENDER = 400
const WINDOW_SIZE = 300

export default {
  name: 'PlayQueueDrawer',
  setup() {
    const t = useI18n()
    const router = useRouter()
    const dom_body = ref(null)
    const dom_menu = ref(null)
    const listVersion = ref(0)

    const drag = reactive({
      active: false, // 拖动中（用于放置判定与指示线）
      moving: false, // 拖动中（延迟到下一轮事件循环再显示半透明，避免影响拖拽快照）
      section: '',
      from: -1,
      overIndex: -1,
      overPos: '',
    })
    const menu = reactive({
      show: false,
      x: 0,
      y: 0,
      section: '',
      index: -1,
    })
    const tip = ref('')
    let tipTimer = null

    const unwrap = (item) => {
      if (!item) return null
      if ('progress' in item && item.metadata?.musicInfo) return item.metadata.musicInfo
      return item
    }

    const toRow = (item, idx) => {
      const info = unwrap(item) || {}
      return {
        idx,
        id: info.id ?? item.id,
        name: info.name || '',
        singer: info.singer || '',
        interval: info.interval || null,
      }
    }

    // 稍后播放队列（reactive）
    const tempList = computed(() => tempPlayList.map((item, idx) => toRow(item.musicInfo, idx)))

    // 主队列：getList 依赖非响应式缓存，需读取 playInfo / playMusicInfo / listVersion 触发重算
    const queue = computed(() => {
      const listId = playInfo.playerListId
      const deps = [listId, playInfo.playerPlayIndex, listVersion.value, tempPlayList.length, playMusicInfo.musicInfo ? 1 : 0]
      if (!deps[0]) return []
      return getList(listId).map((item, idx) => toRow(item, idx))
    })

    const totalCount = computed(() => queue.value.length + tempList.value.length)

    const visibleQueue = computed(() => {
      const list = queue.value
      const total = list.length
      if (total <= MAX_RENDER) return list
      const rawIndex = playInfo.playerPlayIndex
      const cur = Math.max(0, Math.min(rawIndex < 0 ? 0 : rawIndex, total - 1))
      const start = Math.max(0, Math.min(cur - Math.floor(WINDOW_SIZE / 2), total - WINDOW_SIZE))
      return list.slice(start, start + WINDOW_SIZE)
    })

    const queueTitle = computed(() => {
      const id = playInfo.playerListId
      if (!id) return t('play_list__queue')
      if (id === LIST_IDS.DEFAULT) return t('list__name_default')
      if (id === LIST_IDS.LOVE) return t('list__name_love')
      if (id === LIST_IDS.DOWNLOAD) return t('download')
      const user = userLists.find(l => l.id === id)
      if (user) return user.name
      return t('play_list__queue')
    })

    const canLocate = computed(() => {
      const id = playInfo.playerListId
      if (!id) return false
      if (id === LIST_IDS.DOWNLOAD || id === LIST_IDS.DEFAULT || id === LIST_IDS.LOVE) return true
      return userLists.some(l => l.id === id)
    })

    // 下载列表不是普通的歌曲列表，不支持重排与移除
    const canReorderQueue = computed(() => {
      const id = playInfo.playerListId
      return !!id && id !== LIST_IDS.DOWNLOAD
    })

    const currentId = computed(() => {
      const info = unwrap(playMusicInfo.musicInfo)
      return info ? info.id : null
    })
    const isCurrent = (row) => !playMusicInfo.isTempPlay && currentId.value != null && row.id === currentId.value
    const isTempCurrent = (row) => playMusicInfo.isTempPlay && currentId.value != null && row.id === currentId.value

    const showTip = (text) => {
      tip.value = text
      if (tipTimer) clearTimeout(tipTimer)
      tipTimer = setTimeout(() => {
        tip.value = ''
        tipTimer = null
      }, 1800)
    }

    const handleClose = () => {
      closeMenu()
      resetDrag()
      setShowPlayList(false)
    }
    const handlePlay = (row) => {
      const listId = playInfo.playerListId
      if (!listId) return
      playList(listId, row.idx)
    }
    const handlePlayTemp = (index) => {
      playTempMusicByIndex(index)
    }
    const handleRemoveTemp = (index) => {
      closeMenu()
      removeTempPlayList(index)
    }
    const handleClearTemp = () => {
      closeMenu()
      clearTempPlayeList()
    }
    const handlePlayNext = (row) => {
      closeMenu()
      const listId = playInfo.playerListId
      if (!listId) return
      const raw = getList(listId)[row.idx]
      if (!raw) return
      addTempPlayList([{ listId, musicInfo: raw, isTop: true }])
      showTip(t('play_list__added_later'))
    }
    const handleRemoveFromList = (row) => {
      closeMenu()
      const listId = playInfo.playerListId
      if (!listId || !canReorderQueue.value) return
      void removeListMusics({ listId, ids: [row.id] })
    }
    const handleLocate = (row) => {
      const listId = playInfo.playerListId
      if (!listId) return
      closeMenu()
      setShowPlayList(false)
      if (listId === LIST_IDS.DOWNLOAD) {
        void router.push({ path: '/download' })
        return
      }
      void router.push({ path: '/list', query: { id: listId, scrollIndex: row.idx } })
    }
    const handleGoDiscover = () => {
      closeMenu()
      setShowPlayList(false)
      void router.push({ path: '/discover' })
    }

    // 位置调整：to 为移动后的最终位置
    const moveTempRow = (from, to) => {
      const total = tempList.value.length
      if (to < 0 || to >= total || to === from) return
      moveTempPlayList(from, to)
    }
    const moveQueueRow = (from, to) => {
      const listId = playInfo.playerListId
      const total = queue.value.length
      if (!listId || !canReorderQueue.value) return
      if (to < 0 || to >= total || to === from) return
      const row = queue.value[from]
      if (!row) return
      void updateListMusicsPosition({ listId, position: to, ids: [row.id] })
    }

    // 拖拽排序
    const isDropTarget = (section, index, pos) => {
      return drag.active && drag.section === section && drag.overIndex === index && drag.overPos === pos
    }
    const resetDrag = () => {
      drag.active = false
      drag.moving = false
      drag.section = ''
      drag.from = -1
      drag.overIndex = -1
      drag.overPos = ''
    }
    const canDragSection = (section) => {
      return section === 'temp' ? tempList.value.length > 1 : canReorderQueue.value && queue.value.length > 1
    }
    const autoScroll = (clientY) => {
      const dom = dom_body.value
      if (!dom) return
      const rect = dom.getBoundingClientRect()
      const edge = 42
      if (clientY < rect.top + edge) dom.scrollTop -= 18
      else if (clientY > rect.bottom - edge) dom.scrollTop += 18
    }
    const handleDragStart = (event, section, index) => {
      if (event.target?.closest?.('button')) {
        event.preventDefault()
        return
      }
      if (!canDragSection(section)) {
        event.preventDefault()
        return
      }
      closeMenu()
      drag.active = true
      drag.section = section
      drag.from = index
      drag.overIndex = -1
      drag.overPos = ''
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', String(index))
      }
      // 延后加半透明样式，避免拖拽快照本身变淡
      setTimeout(() => {
        if (drag.active) drag.moving = true
      }, 0)
    }
    const handleDragOver = (event, section, index) => {
      if (!drag.active || drag.section !== section) return
      event.preventDefault()
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
      const rect = event.currentTarget.getBoundingClientRect()
      drag.overIndex = index
      drag.overPos = event.clientY - rect.top < rect.height / 2 ? 'before' : 'after'
      autoScroll(event.clientY)
    }
    const handleDrop = (event, section) => {
      if (!drag.active || drag.section !== section) return
      event.preventDefault()
      const from = drag.from
      const overIndex = drag.overIndex
      const overPos = drag.overPos
      resetDrag()
      if (overIndex < 0) return
      // 插入点（按移除前的索引），换算成移除后的最终位置
      let to = overPos === 'after' ? overIndex + 1 : overIndex
      if (from < to) to -= 1
      if (section === 'temp') moveTempRow(from, to)
      else moveQueueRow(from, to)
    }

    // 右键菜单
    const closeMenu = () => {
      if (menu.show) menu.show = false
    }
    const openMenu = (event, section, index) => {
      menu.show = true
      menu.section = section
      menu.index = index
      menu.x = event.clientX
      menu.y = event.clientY
      void nextTick(() => {
        const el = dom_menu.value
        if (!el) return
        const rect = el.getBoundingClientRect()
        const maxX = document.documentElement.clientWidth - rect.width - 8
        const maxY = document.documentElement.clientHeight - rect.height - 8
        menu.x = Math.max(8, Math.min(menu.x, maxX))
        menu.y = Math.max(8, Math.min(menu.y, maxY))
      })
    }
    const menuItems = computed(() => {
      if (!menu.show) return []
      const idx = menu.index
      if (menu.section === 'temp') {
        const total = tempList.value.length
        return [
          { key: 'play', label: t('play_list__play_now') },
          { key: 'divider_1', divider: true },
          { key: 'top', label: t('play_list__move_top'), disabled: idx <= 0 },
          { key: 'up', label: t('play_list__move_up'), disabled: idx <= 0 },
          { key: 'down', label: t('play_list__move_down'), disabled: idx >= total - 1 },
          { key: 'bottom', label: t('play_list__move_bottom'), disabled: idx >= total - 1 },
          { key: 'divider_2', divider: true },
          { key: 'remove', label: t('play_list__remove'), danger: true },
        ]
      }
      const total = queue.value.length
      const reorder = canReorderQueue.value
      const items = [
        { key: 'play', label: t('play_list__play_now') },
        { key: 'playNext', label: t('play_list__play_next') },
        { key: 'divider_1', divider: true },
        { key: 'top', label: t('play_list__move_top'), disabled: !reorder || idx <= 0 },
        { key: 'up', label: t('play_list__move_up'), disabled: !reorder || idx <= 0 },
        { key: 'down', label: t('play_list__move_down'), disabled: !reorder || idx >= total - 1 },
        { key: 'bottom', label: t('play_list__move_bottom'), disabled: !reorder || idx >= total - 1 },
      ]
      if (canLocate.value || reorder) items.push({ key: 'divider_2', divider: true })
      if (canLocate.value) items.push({ key: 'locate', label: t('play_list__locate') })
      if (reorder) items.push({ key: 'remove', label: t('play_list__remove_from_list'), danger: true })
      return items
    })
    const handleMenuClick = (item) => {
      if (!item || item.divider || item.disabled) return
      const section = menu.section
      const index = menu.index
      closeMenu()
      if (section === 'temp') {
        switch (item.key) {
          case 'play':
            playTempMusicByIndex(index)
            break
          case 'top':
            moveTempRow(index, 0)
            break
          case 'up':
            moveTempRow(index, index - 1)
            break
          case 'down':
            moveTempRow(index, index + 1)
            break
          case 'bottom':
            moveTempRow(index, tempList.value.length - 1)
            break
          case 'remove':
            removeTempPlayList(index)
            break
        }
        return
      }
      const row = queue.value[index]
      if (!row) return
      switch (item.key) {
        case 'play':
          handlePlay(row)
          break
        case 'playNext':
          handlePlayNext(row)
          break
        case 'top':
          moveQueueRow(index, 0)
          break
        case 'up':
          moveQueueRow(index, index - 1)
          break
        case 'down':
          moveQueueRow(index, index + 1)
          break
        case 'bottom':
          moveQueueRow(index, queue.value.length - 1)
          break
        case 'locate':
          handleLocate(row)
          break
        case 'remove':
          handleRemoveFromList(row)
          break
      }
    }

    const scrollToCurrent = () => {
      void nextTick(() => {
        const dom = dom_body.value
        if (!dom) return
        const el = dom.querySelector('[data-current="1"]')
        if (el) el.scrollIntoView({ block: 'center' })
      })
    }
    watch(isShowPlayList, (show) => {
      if (show) {
        scrollToCurrent()
      } else {
        closeMenu()
        resetDrag()
      }
    })
    watch(() => [playMusicInfo.musicInfo, playMusicInfo.isTempPlay, playInfo.playerPlayIndex, playInfo.playerListId], () => {
      if (isShowPlayList.value) scrollToCurrent()
    })

    const handleListChange = (ids) => {
      if (!ids || !Array.isArray(ids)) return
      const listId = playInfo.playerListId
      if (!listId || !ids.includes(listId)) return
      listVersion.value++
    }
    const handleKeydown = (event) => {
      if (event.key !== 'Escape') return
      if (menu.show) {
        closeMenu()
        return
      }
      if (isShowPlayList.value) handleClose()
    }

    onMounted(() => {
      window.app_event.on('myListUpdate', handleListChange)
      window.addEventListener('keydown', handleKeydown)
      window.addEventListener('resize', closeMenu)
    })
    onBeforeUnmount(() => {
      window.app_event.off('myListUpdate', handleListChange)
      window.removeEventListener('keydown', handleKeydown)
      window.removeEventListener('resize', closeMenu)
      if (tipTimer) clearTimeout(tipTimer)
    })

    return {
      isShowPlayList,
      isShowPlayerDetail,
      dom_body,
      dom_menu,
      drag,
      menu,
      menuItems,
      tip,
      tempList,
      queue,
      visibleQueue,
      totalCount,
      queueTitle,
      canLocate,
      canReorderQueue,
      isCurrent,
      isTempCurrent,
      isDropTarget,
      handleClose,
      handlePlay,
      handlePlayTemp,
      handleRemoveTemp,
      handleClearTemp,
      handlePlayNext,
      handleRemoveFromList,
      handleLocate,
      handleGoDiscover,
      moveTempRow,
      moveQueueRow,
      handleDragStart,
      handleDragOver,
      handleDrop,
      resetDrag,
      openMenu,
      closeMenu,
      handleMenuClick,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: @height-player;
  z-index: 15;

  &.detailMode {
    bottom: 100px;
  }
}

.drawer {
  position: absolute;
  right: 14px;
  bottom: 10px;
  top: 66px;
  width: 380px;
  max-width: calc(100% - 28px);
  display: flex;
  flex-flow: column nowrap;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 44px rgba(0, 0, 0, .2), 0 0 0 1px rgba(0, 0, 0, .04);
  overflow: hidden;
  color: #333;
  box-sizing: border-box;
  font-size: 13px;

  * {
    box-sizing: border-box;
  }
}

.drawerDragging {
  user-select: none;
}

.header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 12px;
  background-color: #fafafa;
  border-bottom: 1px solid rgba(0, 0, 0, .05);
}

.headerTitle {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.title {
  font-size: 16px;
  font-weight: 700;
  color: #222;
  white-space: nowrap;
}

.count {
  font-size: 11.5px;
  color: #999;
  white-space: nowrap;
}

.clearBtn {
  flex: none;
  border: none;
  outline: none;
  background: transparent;
  color: #999;
  font-size: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 12px;
  transition: color @transition-fast, background-color @transition-fast;

  &:hover {
    color: var(--color-primary);
    background-color: rgba(236, 65, 65, .06);
  }
}

.body {
  flex: auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 6px 8px 10px;
}

.section {
  + .section {
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px solid rgba(0, 0, 0, .05);
  }
}

.sectionTitle {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 8px 6px;
  font-size: 12px;
  font-weight: 600;
  color: #999;
  letter-spacing: .5px;
  margin: 0;
}

.sectionName {
  .mixin-ellipsis-1();
}

.sectionCount {
  flex: none;
  color: #bbb;
  font-weight: 400;
}

.sectionTip {
  flex: none;
  margin-left: auto;
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0;
  color: #c2c2c2;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.item {
  position: relative;
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 8px;
  border-radius: 8px;
  cursor: pointer;
  color: #333;
  transition: background-color @transition-fast, color @transition-fast;

  &:hover {
    background-color: #f5f5f5;

    .actions {
      opacity: 1;
      pointer-events: auto;
    }

    .interval {
      opacity: 0;
    }

    .handle {
      opacity: 1;
    }
  }

  &:focus-within {
    .actions {
      opacity: 1;
      pointer-events: auto;
    }

    .interval {
      opacity: 0;
    }

    .handle {
      opacity: 1;
    }
  }
}

.itemActive {
  background-color: rgba(236, 65, 65, .08);
  color: var(--color-primary);
  font-weight: 600;

  &:hover {
    background-color: rgba(236, 65, 65, .12);
  }

  .num,
  .name {
    color: var(--color-primary);
  }

  .singer,
  .interval {
    color: var(--color-primary);
    opacity: .72;
  }
}

.itemDragging {
  opacity: .35;
}

// 拖拽放置指示线
.dropBefore,
.dropAfter {
  &:before {
    content: '';
    position: absolute;
    left: 6px;
    right: 6px;
    height: 2px;
    border-radius: 1px;
    background-color: var(--color-primary);
    z-index: 2;
    pointer-events: none;
  }
}
.dropBefore:before {
  top: -1px;
}
.dropAfter:before {
  bottom: -1px;
}

.handle {
  flex: none;
  width: 14px;
  height: 100%;
  margin-right: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #c2c2c2;
  cursor: grab;
  opacity: 0;
  transition: opacity @transition-fast, color @transition-fast;

  svg {
    width: 12px;
    height: 12px;
    fill: currentColor;
  }

  &:hover {
    color: #8a8a8a;
  }

  &:active {
    cursor: grabbing;
  }
}

.num {
  flex: none;
  width: 22px;
  margin-right: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11.5px;
  color: #a6a6a6;

  svg {
    width: 12px;
    height: 12px;
    fill: currentColor;
  }
}

.name {
  flex: 0 1 auto;
  min-width: 0;
  font-size: 13px;
  .mixin-ellipsis-1();
}

.singer {
  flex: 0 1 auto;
  min-width: 0;
  margin-left: 8px;
  font-size: 12px;
  color: #999;
  .mixin-ellipsis-1();
}

.interval {
  flex: none;
  margin-left: auto;
  padding-left: 10px;
  font-size: 11.5px;
  color: #a6a6a6;
  font-variant-numeric: tabular-nums;
  transition: opacity @transition-fast;
}

.actions {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 6px 0 4px;
  border-radius: 0 8px 8px 0;
  background-color: inherit;
  opacity: 0;
  pointer-events: none;
  transition: opacity @transition-fast;
}

.itemBtn {
  flex: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  border-radius: 50%;
  color: #9a9a9a;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color @transition-fast, background-color @transition-fast;

  svg {
    width: 11px;
    height: 11px;
    fill: currentColor;
  }

  &:hover {
    color: var(--color-primary);
    background-color: rgba(236, 65, 65, .1);
  }

  &:focus-visible {
    outline: 2px solid var(--color-primary);
    outline-offset: -2px;
  }
}

.empty {
  padding: 34px 12px 26px;
  text-align: center;
  color: #a8a8a8;
  font-size: 12.5px;
  line-height: 1.5;

  p {
    margin: 0 0 14px;
  }
}

.emptyBtn {
  height: 32px;
  padding: 0 20px;
  border: none;
  outline: none;
  border-radius: 16px;
  background-color: var(--color-primary);
  color: #fff;
  font-size: 13px;
  cursor: pointer;
  transition: opacity @transition-fast, background-color @transition-fast;

  &:hover {
    background-color: #d72626;
  }
  &:active {
    opacity: .86;
  }
}

.tip {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  z-index: 3;
  padding: 6px 14px;
  border-radius: 14px;
  background-color: rgba(0, 0, 0, .74);
  color: #fff;
  font-size: 12px;
  line-height: 1.3;
  white-space: nowrap;
  pointer-events: none;
}

// 右键菜单（teleport 到 #root）
.menuLayer {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
}

.menuBackdrop {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
}

.menu {
  position: fixed;
  z-index: 1000;
  min-width: 152px;
  margin: 0;
  padding: 6px;
  list-style: none;
  background-color: #fff;
  border-radius: 10px;
  box-shadow: 0 10px 32px rgba(0, 0, 0, .18), 0 0 0 1px rgba(0, 0, 0, .05);
  font-size: 13px;
  color: #333;
}

.menuRow {
  display: block;
}

.menuItem {
  display: flex;
  align-items: center;
  width: 100%;
  height: 32px;
  padding: 0 10px;
  border: none;
  outline: none;
  background: transparent;
  border-radius: 6px;
  color: #333;
  font-size: 13px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color @transition-fast, color @transition-fast;

  &:hover:not(:disabled) {
    background-color: #f5f5f5;
  }

  &:disabled {
    color: #c2c2c2;
    cursor: default;
  }
}

.menuItemDanger {
  color: #e03636;

  &:hover:not(:disabled) {
    background-color: rgba(236, 65, 65, .08);
    color: var(--color-primary);
  }
}

.menuDivider {
  height: 1px;
  margin: 5px 6px;
  background-color: rgba(0, 0, 0, .06);
}

</style>
