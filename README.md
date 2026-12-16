# 坨坨滚下台

横版四人擂台原型，目前为 1 名玩家 + 3 名电脑对手，不含联网模式。

## 本地试玩

在项目根目录运行 `python -m http.server 8000`，浏览器打开 `http://localhost:8000/dist/`。

## 回归测试

使用 Node.js 22 或更新版本，运行 `node --test tests/*.test.mjs`。

## 协作

- `master` 是验收后的稳定分支。
- `dot/charge-feedback`：蓄力、命中反馈及对应回归测试。
- `codex/arena-visuals`：地图和界面；先不改碰撞、技能和计分。
- 两条分支先在临时集成分支合并，通过自动测试和网页试玩后，再走 PR 合入 `master`。网页是试玩入口，不作为源码来源。
