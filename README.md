# 拾荒熊的手记 · GleanBear

纯静态个人网站。直接用浏览器打开 `index.html` 即可预览，无需构建。

## 维护页面

- 首页与搜索使用 `index.html` 中的文章列表。搜索范围包括标题、简介、分类和日期。
- 新增技术日志时，把文章放入 `directions/logfile/`，同时更新首页和 `directions/log.html` 的列表。数据库文章的实际文件名是 `DateBase.html`，请保持大小写一致。
- 学习笔记和随笔放在 `directions/notefile/`，同时更新首页和 `directions/note.html` 的列表。
- 画廊内容位于 `directions/gallery.html`。复制一组 `figure`，更新链接、图片路径、替代文本和说明即可。
- 德语学习入口在 `directions/toolfile/deutschtool/deutsch.html`。词表 `vocabulary.js` 供笔记、词库和练习共用。排程、数据校验与 IndexedDB 在 `study.js`，界面在 `dashboard.js`、`word.js` 和 `notes.js`。
- GIF 拆帧入口在 `directions/toolfile/gif/frames.html`。`gif.js` 在浏览器内合成完整帧，`export.js` 负责保存 PNG 和打包 ZIP。选择文件夹需浏览器支持并授权，下载 ZIP 可在本地解压。
- 序列帧合成入口在 `directions/toolfile/spritesheet/sheet.html`。`atlas.js` 计算每帧位置并用原图绘制 PNG，`sheet.js` 负责排序、预览、设置和导出。可选的 JSON 以左上角为原点，使用像素坐标。
- 全站配色、排版与断点在 `assets/site.css`。图标和纸飞机由 `assets/illustrations.js` 按 `data-art` 填入，动效在 `assets/motion.css`，遵循系统的减少动态效果设置。搜索、主题和文章筛选在 `assets/site.js`。各页的导航使用相对路径。
- `account/` 保留原有页面地址，当前没有账号服务，也不接收用户名和密码。

## 本地检查

小工具卡片只放在 `directions/tools.html`，其他栏目仅保留主导航中的“小工具”链接。德语笔记展示词表，复习操作集中在德语学习工具里。修改后，预览首页和对应栏目，检查链接、手机布局及深色模式。发布前用 `git status` 和 `git diff` 核对改动。


## 德语进度

- 每天默认 3 个新词，先复习到期卡。每个词的词义与冠词分开排程，同一天只出其中一种。无提示答对后按 1、3、7、14、30 天递进。用提示或未记住的题当天重试一次，次日复习。专项加练和三语浏览不推进日程。
- 使用固定的浏览器和网址。直接打开文件、不同端口的本地服务、GitHub Pages 各有独立的存储环境。建议正式学习时使用固定网址，切换前在“备份”导出 JSON。清除浏览器数据或使用隐私窗口可能丢失记录。
- JSON 包含词库、设置、练习日志及未完成题的提示状态，恢复将整体替换。TSV 只交换词条，用 UTF-8 编码。个人词条和备份文件不要提交到公共仓库。
