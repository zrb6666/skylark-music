import io
import json

NEW_URL = 'https://github.com/zrb6666/skylark-music'
OLD_URL = 'https://github.com/zrb6666/lx-music-netease'


def patch(path, reps, must=True):
    s = io.open(path, encoding='utf-8').read()
    for a, b in reps:
        if a not in s:
            if must:
                raise AssertionError((path, a[:70]))
            continue
        s = s.replace(a, b)
    io.open(path, 'w', encoding='utf-8', newline='\n').write(s)
    print('patched', path)


# package.json
d = json.load(open('package.json', encoding='utf-8'))
d['name'] = 'skylark-music'
d['productName'] = 'Skylark Music'
d['version'] = '1.1.0'
d['description'] = '云雀音乐 —— 基于 LX Music 二次开发的网易云风格桌面音乐播放器'
d['homepage'] = NEW_URL + '#readme'
d['bugs']['url'] = NEW_URL + '/issues'
d['repository']['url'] = 'git+https://github.com/zrb6666/skylark-music.git'
for lang in d.get('macLanguagesInfoPlistStrings', {}).values():
    for k in lang:
        lang[k] = 'Skylark Music'
json.dump(d, open('package.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
open('package.json', 'a', encoding='utf-8', newline='\n').write('\n')
print('patched package.json')

# build-config/build-pack.js
patch('build-config/build-pack.js', [
    ("appId: 'com.lxmusic.desktop',", "appId: 'com.skylark.music.desktop',"),
    ("productName: 'LX Music',", "productName: 'Skylark Music',"),
    ("repo: 'lx-music-netease',", "repo: 'skylark-music',"),
    ("    shortcutName: 'LX Music',\n    uninstallDisplayName: 'LX Music',", "    shortcutName: '云雀音乐',\n    uninstallDisplayName: '云雀音乐',"),
    ("winOptions.artifactName = `LX-Music-Setup-v\\${version}-${arch}.\\${ext}`", "winOptions.artifactName = `Skylark-Music-Setup-v\\${version}-${arch}.\\${ext}`"),
])

# 更新源
patch('src/renderer/utils/update.js', [
    ("const REPO = 'zrb6666/lx-music-netease'", "const REPO = 'zrb6666/skylark-music'"),
])

# 侧栏品牌
patch('src/renderer/components/layout/Aside/index.vue', [
    ('aria-label="LX MUSIC"', 'aria-label="云雀音乐"'),
    ('<span :class="$style.brandName">LX MUSIC</span>', '<span :class="$style.brandName">云雀音乐</span>'),
    ('<div :class="$style.version">LX MUSIC · 网易云风格</div>', '<div :class="$style.version">云雀音乐 · 网易云风格改版</div>'),
])

# 工具栏左置按钮模式的 Logo 文本
patch('src/renderer/components/layout/Toolbar/index.vue', [
    (':class="$style.logo">LX MUSIC</div>', ':class="$style.logo">云雀音乐</div>'),
])

# 播放条占位
patch('src/renderer/components/layout/PlayBar/FullWidthProgress.vue', [
    ("'LX Music · 发现好音乐'", "'云雀音乐 · 发现好音乐'"),
])

# 窗口标题
patch('src/renderer/index.html', [('<title>LX Music</title>', '<title>云雀音乐</title>')])
patch('src/renderer-lyric/index.html', [('<title>Lyric - LX Music</title>', '<title>云雀音乐 - 桌面歌词</title>')])

# 标题兜底
patch('src/common/utils/renderer.ts', [("title ||= 'LX Music'", "title ||= '云雀音乐'")])
patch('src/renderer/utils/index.ts', [("title ||= 'LX Music'", "title ||= '云雀音乐'")])

# 托盘提示
patch('src/main/modules/tray.ts', [("const defaultTip = 'LX Music'", "const defaultTip = '云雀音乐'")])

# 旧系统提示文案
patch('src/main/utils/winLegacy.ts', [
    ('专为旧版 Windows 准备的 LX Music', '专为旧版 Windows 准备的云雀音乐'),
    ('切换到标准版本的 LX Music', '切换到标准版本的云雀音乐'),
    ('请切换到 LX Music 的标准版本', '请切换到云雀音乐的标准版本'),
    (OLD_URL + '/releases', NEW_URL + '/releases'),
])

# 协议弹窗
patch('src/renderer/components/layout/PactModal.vue', [
    ('本协议中的“本项目”指 LX Music（洛雪音乐助手）桌面版项目', '本协议中的“本项目”指云雀音乐（Skylark Music，基于 LX Music 桌面版二次开发）项目'),
    (OLD_URL + '#readme', NEW_URL + '#readme'),
])

# 设置-关于
patch('src/renderer/views/Setting/components/SettingAbout.vue', [
    (OLD_URL + '#readme', NEW_URL + '#readme'),
    (NEW_URL.replace('github.com/zrb6666/skylark-music', 'github.com/zrb6666/lx-music-netease'), NEW_URL),
    (OLD_URL, NEW_URL),
])

# 更新弹窗
patch('src/renderer/components/layout/UpdateModal.vue', [
    (OLD_URL + '/releases', NEW_URL + '/releases'),
])

# 语言包：仅改 setting__about / setting__open_api_tip 两个键（LX 歌词格式条目保留原名）
LANG_NAME = {
    'src/lang/zh-cn.json': '云雀音乐',
    'src/lang/zh-tw.json': '雲雀音樂',
    'src/lang/ko-kr.json': '스카이라크 뮤직',
    'src/lang/en-us.json': 'Skylark Music',
}
for f, name in LANG_NAME.items():
    d = json.load(open(f, encoding='utf-8'))
    for key in ('setting__about', 'setting__open_api_tip'):
        if key in d and 'LX Music' in d[key]:
            d[key] = d[key].replace('LX Music', name)
            print('lang', f, key, '->', d[key][:40])
    json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    open(f, 'a', encoding='utf-8', newline='\n').write('\n')
print('done')
