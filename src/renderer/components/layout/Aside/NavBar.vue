<template>
  <div ref="dom_menu" :class="$style.menu">
    <div v-for="group in groups" :key="group.title" :class="$style.group">
      <div :class="$style.groupTitle">{{ group.title }}</div>
      <ul :class="$style.list" role="navigation">
        <li v-for="item in group.items" :key="item.key" :class="$style.navItem">
          <router-link
            :class="[$style.link, { [$style.active]: isActive(item) }]"
            :to="item.to"
            :aria-label="item.tips"
            :aria-current="isActive(item) ? 'page' : undefined"
          >
            <svg :class="$style.icon" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" :viewBox="item.iconSize" space="preserve">
              <use :xlink:href="item.icon" />
            </svg>
            <span :class="$style.label">{{ item.tips }}</span>
          </router-link>
        </li>
      </ul>
    </div>
    <div :class="$style.group">
      <div :class="$style.groupTitle">
        <span>创建的歌单</span>
        <span :class="$style.groupCount">{{ userLists.length }}</span>
      </div>
      <ul v-if="userLists.length" :class="$style.list" role="navigation">
        <li v-for="item in userLists" :key="item.id" :class="$style.navItem">
          <router-link
            :class="[$style.link, { [$style.active]: isActive({ listId: item.id }) }]"
            :to="{ path: '/list', query: { id: item.id } }"
            :aria-label="item.name"
            :title="item.name"
          >
            <svg :class="$style.icon" version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
              <use xlink:href="#icon-audio-wave" />
            </svg>
            <span :class="$style.label">{{ item.name }}</span>
          </router-link>
        </li>
      </ul>
      <div v-else :class="$style.empty">还没有创建歌单</div>
    </div>
  </div>
</template>

<script lang="ts">
import { appSetting } from '@renderer/store/setting'
import { useI18n } from '@root/lang'
import { computed, ref } from '@common/utils/vueTools'
import { useRoute } from '@common/utils/vueRouter'
import { userLists } from '@renderer/store/list/state'

export default {
  name: 'NavBar',
  setup() {
    const t = useI18n()
    const dom_menu = ref<HTMLElement>()
    const route = useRoute()

    const otherItems = computed(() => {
      const items: any[] = []
      if (appSetting['download.enable']) {
        items.push({
          key: 'download',
          to: '/download',
          tips: t('download'),
          icon: '#icon-download-2',
          iconSize: '0 0 425.2 425.2',
          name: 'Download',
        })
      }
      items.push({
        key: 'setting',
        to: '/setting',
        tips: t('setting'),
        icon: '#icon-setting',
        iconSize: '0 0 493.23 436.47',
        name: 'Setting',
      })
      return items
    })

    const groups = computed(() => {
      const list = [
        {
          title: '在线音乐',
          items: [
            {
              key: 'discover',
              to: '/discover',
              tips: '发现音乐',
              icon: '#icon-audio-wave',
              iconSize: '0 0 24 24',
              name: 'Discover',
            },
            {
              key: 'songlist',
              to: '/songList/list',
              tips: t('song_list'),
              icon: '#icon-album',
              iconSize: '0 0 425.2 425.2',
              name: 'SongList',
            },
            {
              key: 'leaderboard',
              to: '/leaderboard',
              tips: t('leaderboard'),
              icon: '#icon-leaderboard',
              iconSize: '0 0 425.22 425.2',
              name: 'Leaderboard',
            },
          ],
        },
        {
          title: '我的音乐',
          items: [
            {
              key: 'love',
              to: { path: '/list', query: { id: 'love' } },
              listId: 'love',
              tips: '我喜欢的音乐',
              icon: '#icon-love',
              iconSize: '0 0 444.87 391.18',
            },
            {
              key: 'default',
              to: { path: '/list', query: { id: 'default' } },
              listId: 'default',
              tips: '试听列表',
              icon: '#icon-audio-wave',
              iconSize: '0 0 24 24',
            },
          ],
        },
        {
          title: '其他',
          items: otherItems.value,
        },
      ]
      return list
    })

    const isActive = (item: any) => {
      if (item.listId != null) {
        return route.path === '/list' && String(route.query.id) === String(item.listId)
      }
      return route.meta.name === item.name
    }

    return {
      appSetting,
      groups,
      userLists,
      isActive,
      dom_menu,
      t,
    }
  },
}
</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.menu {
  flex: auto;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 2px 10px 10px;
  -webkit-app-region: no-drag;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 2px;
    background-color: rgba(0, 0, 0, .12);
  }
  &::-webkit-scrollbar-track {
    background-color: transparent;
  }
}

.group {
  + .group {
    margin-top: 6px;
  }
}

.groupTitle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 10px 6px;
  font-size: 11px;
  letter-spacing: 1px;
  color: #9a9a9a;
  user-select: none;
}

.groupCount {
  font-size: 10px;
  color: #c2c2c2;
}

.empty {
  padding: 6px 10px 10px;
  font-size: 11px;
  color: #b5b5b5;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.navItem {
  position: relative;
}

.link {
  position: relative;
  display: flex;
  align-items: center;
  height: 38px;
  padding: 0 10px;
  border-radius: 8px;
  box-sizing: border-box;
  color: #444;
  font-size: 13.5px;
  text-decoration: none;
  cursor: pointer;
  outline: none;
  transition: background-color @transition-fast, color @transition-fast;

  .icon {
    flex: none;
    width: 17px;
    height: 17px;
    margin-right: 10px;
    color: #777;
    fill: currentColor;
    transition: color @transition-fast;
  }

  .label {
    flex: auto;
    min-width: 0;
    .mixin-ellipsis-1();
  }

  &:hover {
    color: #222;
    background-color: #f0f0f2;
  }

  &:active {
    background-color: #e8e8ea;
  }

  &.active {
    color: var(--color-primary);
    font-weight: 600;
    background-color: rgba(236, 65, 65, .08);

    .icon {
      color: var(--color-primary);
    }

    &:hover {
      background-color: rgba(236, 65, 65, .08);
    }
  }
}

</style>
