<template>
  <div class="scroll" :class="$style.page">
    <!-- 顶部 Banner -->
    <div :class="$style.hero">
      <div :class="$style.heroText">
        <p :class="$style.heroGreeting">{{ greeting }}</p>
        <h1 :class="$style.heroTitle">发现好音乐</h1>
        <p :class="$style.heroDesc">精选歌单、实时热榜与热门搜索，一站直达</p>
        <div :class="$style.heroBtns">
          <button type="button" :class="$style.heroBtn" @click="handleRandomPlay">
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
              <use xlink:href="#icon-play" />
            </svg>
            <span>随机播放</span>
          </button>
          <button type="button" :class="[$style.heroBtn, $style.heroBtnGhost]" @click="goLeaderboard">查看排行榜</button>
        </div>
      </div>
      <div :class="$style.heroDiscWrap">
        <div :class="$style.heroDisc">
          <div :class="$style.heroDiscLabel">
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" space="preserve">
              <use xlink:href="#icon-audio-wave" />
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- 推荐歌单 -->
    <section :class="$style.section">
      <div :class="$style.sectionHead">
        <h2 :class="$style.sectionTitle">推荐歌单</h2>
        <span :class="$style.sectionSub">为你精选 · 点击封面查看歌单</span>
        <div :class="$style.sourceTabs">
          <button
            v-for="id in sourceList"
            :key="id"
            type="button"
            :class="[$style.sourceTab, { [$style.sourceTabActive]: id == source }]"
            @click="handleToggleSource(id)"
          >{{ sourceNames[id] }}</button>
        </div>
      </div>

      <div v-if="listLoading" :class="$style.grid">
        <div v-for="n in 10" :key="n" :class="$style.skeletonCard">
          <div :class="[$style.skeletonCover, $style.shimmer]" />
          <div :class="[$style.skeletonLine, $style.shimmer]" />
          <div :class="[$style.skeletonLine, $style.skeletonLineShort, $style.shimmer]" />
        </div>
      </div>
      <div v-else-if="listError" :class="$style.stateBox">
        <p>{{ listError }}</p>
        <button type="button" :class="$style.retryBtn" @click="loadPlaylists">重新加载</button>
      </div>
      <div v-else-if="!playlists.length" :class="$style.stateBox">
        <p>暂无推荐歌单，试试切换其他音源</p>
      </div>
      <div v-else :class="$style.grid">
        <div v-for="item in playlists" :key="item.id" :class="$style.card" @click="openPlaylist(item)">
          <div :class="$style.cardCover">
            <img v-if="item.img" :src="item.img" :alt="item.name" loading="lazy">
            <div v-else :class="$style.cardCoverEmpty">LX</div>
            <span :class="$style.cardCount">
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
                <use xlink:href="#icon-play" />
              </svg>
              <em>{{ item.play_count }}</em>
            </span>
            <span :class="$style.cardPlay">
              <svg version="1.1" xmlns="http://www.w3.org/2000/svg" xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1024 1024" space="preserve">
                <use xlink:href="#icon-play" />
              </svg>
            </span>
          </div>
          <p :class="$style.cardName">{{ item.name }}</p>
        </div>
      </div>
    </section>

    <!-- 排行榜 -->
    <section :class="$style.section">
      <div :class="$style.sectionHead">
        <h2 :class="$style.sectionTitle">排行榜</h2>
        <span :class="$style.sectionSub">实时热榜 · 点击卡片查看完整榜单</span>
      </div>
      <div v-if="!boards.length" :class="$style.stateBox">
        <p>暂无榜单数据，试试切换其他音源</p>
      </div>
      <div v-else :class="$style.boards">
        <div v-for="board in boards" :key="board.id" :class="$style.boardCard" @click="openBoard(board)">
          <div :class="$style.boardHead">
            <span :class="$style.boardName">{{ board.name }}</span>
            <span :class="$style.boardMore">查看全部</span>
          </div>
          <div v-if="board.loading" :class="$style.boardLoading">加载中…</div>
          <div v-else-if="!board.songs.length" :class="$style.boardLoading">暂无数据</div>
          <ol v-else :class="$style.boardList">
            <li v-for="(song, index) in board.songs" :key="song.id + '_' + index">
              <span :class="[$style.boardRank, { [$style.boardRankTop]: index < 3 }]">{{ index + 1 }}</span>
              <span :class="$style.boardSong">{{ song.name }}</span>
              <span :class="$style.boardSinger">{{ song.singer }}</span>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- 热门搜索 -->
    <section :class="[$style.section, $style.sectionLast]">
      <div :class="$style.sectionHead">
        <h2 :class="$style.sectionTitle">热门搜索</h2>
        <span :class="$style.sectionSub">大家都在搜</span>
      </div>
      <div v-if="hotWords.length" :class="$style.hotWords">
        <button v-for="(word, index) in hotWords" :key="word" type="button" :class="$style.hotWord" @click="searchWord(word)">
          <span :class="[$style.hotIndex, { [$style.hotIndexTop]: index < 3 }]">{{ index + 1 }}</span>
          <span :class="$style.hotWordText">{{ word }}</span>
        </button>
      </div>
      <div v-else :class="$style.stateBox">
        <p>暂无热词</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted, toRaw } from '@common/utils/vueTools'
import { useRouter } from '@common/utils/vueRouter'
import musicSdk from '@renderer/utils/musicSdk'
import { sourceNames } from '@renderer/store'
import { sources as songListSources } from '@renderer/store/songList/state'
import { defaultList } from '@renderer/store/list/state'
import { addListMusics, getListMusics } from '@renderer/store/list/action'
import { getListDetail } from '@renderer/store/leaderboard/action'
import { getList as getHotSearchList } from '@renderer/store/hotSearch'
import { playList } from '@renderer/core/player'

const router = useRouter()

const sourceList = songListSources.filter(s => !!musicSdk[s]?.songList)
const source = ref(sourceList.includes('wy') ? 'wy' : sourceList[0])

const playlists = ref([])
const listLoading = ref(false)
const listError = ref('')
const boards = ref([])
const hotWords = ref([])

const hour = new Date().getHours()
const greeting = hour < 6
  ? '夜深了，听点轻松的吧'
  : hour < 12
    ? '上午好，今天想听点什么？'
    : hour < 14
      ? '中午好，来首歌放松一下'
      : hour < 18
        ? '下午好，发现你的下一首单曲'
        : '晚上好，今晚听点什么？'

const getSortId = () => {
  const sorts = musicSdk[source.value]?.songList?.sortList ?? []
  return sorts.find(s => s.id == 'hot')?.id ?? sorts[0]?.id ?? 'hot'
}

const loadPlaylists = async() => {
  listLoading.value = true
  listError.value = ''
  try {
    const res = await musicSdk[source.value].songList.getList(getSortId(), '', 1)
    playlists.value = Array.isArray(res?.list) ? res.list.slice(0, 20) : []
    if (!playlists.value.length) listError.value = ''
  } catch (err) {
    console.log(err)
    playlists.value = []
    listError.value = '推荐歌单加载失败，请检查网络或音源配置后重试'
  } finally {
    listLoading.value = false
  }
}

const loadBoards = async() => {
  boards.value = []
  const sdk = musicSdk[source.value]
  if (!sdk?.leaderboard?.getBoards) return
  try {
    const res = await sdk.leaderboard.getBoards()
    const list = (res?.list ?? []).slice(0, 4)
    boards.value = list.map(item => ({
      id: item.id,
      name: item.name,
      bangid: item.bangid,
      loading: true,
      songs: [],
    }))
    await Promise.all(boards.value.map(async board => {
      try {
        // 通过 store action 获取，内部会做 musicInfo 结构转换（toNewMusicInfo）
        const detail = await getListDetail(board.id, 1)
        board.songs = (detail?.list ?? []).slice(0, 5)
      } catch (err) {
        console.log(err)
        board.songs = []
      } finally {
        board.loading = false
      }
    }))
  } catch (err) {
    console.log(err)
    boards.value = []
  }
}

const loadHotWords = async() => {
  try {
    const list = await getHotSearchList(source.value)
    hotWords.value = (list ?? []).slice(0, 18)
  } catch (err) {
    console.log(err)
    hotWords.value = []
  }
}

const loadAll = () => {
  void loadPlaylists()
  void loadBoards()
  void loadHotWords()
}

onMounted(loadAll)

const handleToggleSource = (id) => {
  if (id == source.value) return
  source.value = id
  loadAll()
}

const openPlaylist = (item) => {
  void router.push({
    path: '/songList/detail',
    query: {
      source: item.source || source.value,
      id: item.id,
      picUrl: item.img,
      fromName: 'Discover',
    },
  })
}

const openBoard = (board) => {
  void router.push({
    path: '/leaderboard',
    query: {
      source: source.value,
      boardId: board.id,
    },
  })
}

const goLeaderboard = () => {
  void router.push({
    path: '/leaderboard',
    query: { source: source.value },
  })
}

const searchWord = (word) => {
  void router.push({
    path: '/search',
    query: { text: word },
  })
}

const handleRandomPlay = async() => {
  const pool = boards.value.flatMap(board => board.songs)
  if (!pool.length) return
  const target = toRaw(pool[Math.floor(Math.random() * pool.length)])
  try {
    await addListMusics(defaultList.id, [target])
    const list = await getListMusics(defaultList.id)
    const index = list.findIndex(song => song.id === target.id)
    if (index > -1) playList(defaultList.id, index)
  } catch (err) {
    console.log(err)
  }
}

</script>

<style lang="less" module>
@import '@renderer/assets/styles/layout.less';

.page {
  height: 100%;
  box-sizing: border-box;
  padding: 0 0 16px;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: var(--color-content-background);
}

/* ---------------- Hero ---------------- */
.hero {
  position: relative;
  margin-top: 20px;
  padding: 28px 34px;
  border-radius: 14px;
  overflow: hidden;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(120deg, #b40b0b 0%, #d92828 48%, #ff7a45 100%);
  box-shadow: 0 12px 28px rgba(194, 12, 12, .22);

  &:before,
  &:after {
    .mixin-after();
    border-radius: 50%;
    pointer-events: none;
  }
  &:before {
    right: -70px;
    top: -110px;
    width: 320px;
    height: 320px;
    background: radial-gradient(circle, rgba(255, 255, 255, .18) 0%, rgba(255, 255, 255, 0) 70%);
  }
  &:after {
    left: 38%;
    bottom: -120px;
    width: 260px;
    height: 260px;
    background: radial-gradient(circle, rgba(0, 0, 0, .18) 0%, rgba(0, 0, 0, 0) 70%);
  }
}

.heroText {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.heroGreeting {
  font-size: 13px;
  opacity: .82;
  letter-spacing: .5px;
}

.heroTitle {
  margin-top: 8px;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 2px;
  line-height: 1.2;
  color: #fff;
}

.heroDesc {
  margin-top: 8px;
  font-size: 13px;
  opacity: .82;
}

.heroBtns {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.heroBtn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 36px;
  padding: 0 20px;
  border-radius: 18px;
  border: none;
  outline: none;
  cursor: pointer;
  font-size: 13px;
  color: var(--color-primary);
  background-color: #fff;
  font-weight: 600;
  transition: transform @transition-fast, box-shadow @transition-fast, background-color @transition-fast;

  svg {
    width: 13px;
    height: 13px;
    fill: currentColor;
  }

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, .16);
  }
  &:active {
    transform: translateY(0);
    opacity: .86;
  }
}

.heroBtnGhost {
  color: #fff;
  background-color: rgba(255, 255, 255, .16);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .45);

  &:hover {
    background-color: rgba(255, 255, 255, .24);
  }
}

.heroDiscWrap {
  position: relative;
  z-index: 1;
  flex: none;
  width: 138px;
  height: 138px;
  margin-right: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.heroDisc {
  width: 128px;
  height: 128px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle, rgba(255, 255, 255, .1) 0%, rgba(255, 255, 255, .1) 32%, rgba(255, 255, 255, 0) 33%),
    repeating-radial-gradient(circle, #1b1b1f 0px, #1b1b1f 2px, #2a2a30 3px, #1b1b1f 4px),
    #1b1b1f;
  box-shadow: 0 12px 26px rgba(0, 0, 0, .35), inset 0 0 0 1px rgba(255, 255, 255, .08);
  animation: spin 16s linear infinite;
}

.heroDiscLabel {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #ff6b4a 0%, #c20c0c 100%);
  box-shadow: inset 0 0 0 4px rgba(0, 0, 0, .28);
  color: #fff;

  svg {
    width: 20px;
    height: 20px;
    fill: currentColor;
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* ---------------- Section ---------------- */
.section {
  margin-top: 28px;
}

.sectionLast {
  padding-bottom: 10px;
}

.sectionHead {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 14px;
  min-height: 26px;
}

.sectionTitle {
  font-size: 19px;
  font-weight: 700;
  color: #222;
  letter-spacing: .5px;
  line-height: 1.3;
  flex: none;

  &:before {
    content: '';
    display: inline-block;
    width: 4px;
    height: 16px;
    margin-right: 8px;
    border-radius: 2px;
    background-color: var(--color-primary);
    vertical-align: -2px;
  }
}

.sectionSub {
  font-size: 12px;
  color: #9a9a9a;
  flex: auto;
  min-width: 0;
  .mixin-ellipsis-1();
}

.sourceTabs {
  flex: none;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.sourceTab {
  height: 24px;
  padding: 0 11px;
  border-radius: 12px;
  border: none;
  outline: none;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  background-color: rgba(0, 0, 0, .045);
  transition: background-color @transition-fast, color @transition-fast;

  &:hover {
    color: var(--color-primary);
    background-color: rgba(194, 12, 12, .08);
  }
}

.sourceTabActive {
  color: #fff;
  background-color: var(--color-primary);

  &:hover {
    color: #fff;
    background-color: var(--color-primary);
  }
}

/* ---------------- 推荐歌单卡片 ---------------- */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 18px 16px;
}

.card {
  min-width: 0;
  cursor: pointer;
}

.cardCover {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  overflow: hidden;
  background-color: #ececec;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .08);
  transition: transform @transition-fast, box-shadow @transition-fast;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform .5s ease;
  }
}

.card:hover .cardCover {
  transform: translateY(-3px);
  box-shadow: 0 10px 22px rgba(0, 0, 0, .16);

  img {
    transform: scale(1.05);
  }

  .cardPlay {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

.cardCoverEmpty {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #fff;
  background: linear-gradient(135deg, #ff6b4a 0%, #c20c0c 100%);
}

.cardCount {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  padding: 6px 8px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 3px;
  font-size: 11px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, .5);
  background: linear-gradient(180deg, rgba(0, 0, 0, .32) 0%, rgba(0, 0, 0, 0) 100%);

  em {
    font-style: normal;
  }
  svg {
    width: 10px;
    height: 10px;
    fill: currentColor;
  }
}

.cardPlay {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, .92);
  color: var(--color-primary);
  box-shadow: 0 4px 14px rgba(0, 0, 0, .24);
  opacity: 0;
  transform: translate(-50%, -50%) scale(.7);
  transition: opacity @transition-fast, transform @transition-fast;

  svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
    margin-left: 2px;
  }
}

.cardName {
  margin-top: 9px;
  font-size: 13px;
  line-height: 1.45;
  color: #333;
  max-height: 2.9em;
  overflow: hidden;
  .mixin-ellipsis(2);
  transition: color @transition-fast;
}

.card:hover .cardName {
  color: var(--color-primary);
}

/* ---------------- 排行榜 ---------------- */
.boards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
}

.boardCard {
  min-width: 0;
  padding: 16px 16px 10px;
  border-radius: 12px;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .06);
  cursor: pointer;
  transition: transform @transition-fast, box-shadow @transition-fast;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 22px rgba(0, 0, 0, .12);

    .boardMore {
      color: var(--color-primary);
    }
  }
}

.boardHead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(0, 0, 0, .05);
}

.boardName {
  font-size: 15px;
  font-weight: 700;
  color: #222;
  .mixin-ellipsis-1();
}

.boardMore {
  flex: none;
  font-size: 11px;
  color: #a3a3a3;
  transition: color @transition-fast;
}

.boardList {
  list-style: none;
  margin: 0;
  padding: 8px 0 0;

  li {
    display: flex;
    align-items: center;
    height: 30px;
    font-size: 12.5px;
    color: #444;
  }
}

.boardRank {
  flex: none;
  width: 20px;
  height: 20px;
  margin-right: 8px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: #a0a0a0;
  background-color: rgba(0, 0, 0, .04);
}

.boardRankTop {
  color: #fff;
  background-color: var(--color-primary);
}

.boardSong {
  flex: 0 1 auto;
  min-width: 0;
  .mixin-ellipsis-1();
  color: #333;
}

.boardSinger {
  flex: 0 1 auto;
  min-width: 0;
  margin-left: 8px;
  font-size: 11.5px;
  color: #a0a0a0;
  .mixin-ellipsis-1();

  &:before {
    content: ' - ';
  }
}

.boardLoading {
  padding: 26px 0;
  text-align: center;
  font-size: 12px;
  color: #a8a8a8;
}

/* ---------------- 热门搜索 ---------------- */
.hotWords {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 10px;
}

.hotWord {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 34px;
  padding: 0 14px 0 8px;
  border-radius: 17px;
  border: none;
  outline: none;
  cursor: pointer;
  font-size: 12.5px;
  color: #444;
  background-color: #fff;
  box-shadow: 0 1px 6px rgba(0, 0, 0, .06);
  transition: color @transition-fast, box-shadow @transition-fast, transform @transition-fast;

  &:hover {
    color: var(--color-primary);
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, .1);
  }
}

.hotIndex {
  flex: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: #999;
  background-color: rgba(0, 0, 0, .05);
}

.hotIndexTop {
  color: #fff;
  background-color: var(--color-primary);
}

.hotWordText {
  max-width: 160px;
  .mixin-ellipsis-1();
}

/* ---------------- 加载与空态 ---------------- */
.stateBox {
  padding: 34px 16px;
  border-radius: 12px;
  text-align: center;
  font-size: 13px;
  color: #999;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, .04);

  p {
    margin: 0;
  }
}

.retryBtn {
  margin-top: 12px;
  height: 30px;
  padding: 0 18px;
  border-radius: 15px;
  border: none;
  outline: none;
  cursor: pointer;
  font-size: 12.5px;
  color: #fff;
  background-color: var(--color-primary);
  transition: opacity @transition-fast;

  &:hover {
    opacity: .86;
  }
}

.skeletonCard {
  min-width: 0;
}

.skeletonCover {
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 10px;
  background-color: #ececec;
}

.skeletonLine {
  height: 12px;
  margin-top: 9px;
  border-radius: 6px;
  background-color: #ececec;
}

.skeletonLineShort {
  width: 62%;
}

.shimmer {
  position: relative;
  overflow: hidden;

  &:after {
    .mixin-after();
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0) 20%, rgba(255, 255, 255, .6) 50%, rgba(255, 255, 255, 0) 80%);
    transform: translateX(-100%);
    animation: shimmerMove 1.4s ease infinite;
  }
}

@keyframes shimmerMove {
  to { transform: translateX(100%); }
}

</style>
