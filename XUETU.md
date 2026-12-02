# 雪途 · XUETU

在雪山里自由滑行的网页游戏，基于 Huisky 的 [Cold Smoke](https://github.com/huiskylabs/cold-smoke) 改编。

## 在线游玩

https://clh-lang.github.io/xuetu/

## 这一版的调整

- 云海漫游、穿林听雪、追风山脊三条主题路线。
- 松开滑行操作后减速停稳，再次操作继续滑行。
- 出发前设置引导，支持选择视角、滑具和声音。
- 沿途观景里程点、旅行手记及可下载的滑行纪念卡。

## 本地运行

需要 Node.js 18 或更新版本。运行 `npm start`，浏览器打开 http://localhost:8080/。

`node tools/build-pages.cjs` 将生成 GitHub Pages 发布文件，输出在 `pages-dist/`。

当前 GitHub Pages 从 `gh-pages` 分支发布。更新网站时，需要将最新 `pages-dist/` 内容同步到该分支。

## 操作

方向键 / WASD 控制滑行，Shift 加速，按住空格蓄力并松开起跳。
V 切换视角，Esc 打开菜单。松开滑行控制后自动停稳；空中动作完成落地后停稳。

## 许可与致谢

原作 Cold Smoke，Copyright (c) 2026 Huisky，MIT License。原版权和完整许可证保留在 LICENSE 文件中。
原作说明见 README.md，改编说明以本文件为准。

单人滑行无需自建服务；原作多人功能依赖外部服务器，其可用性不由本仓库保证。
