# lumi-rules

自用的规则集、模块与配置。

## 模块

| 模块 | 导入 | 说明 |
|---|---|---|
| 快捷搜索 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://lauxr.github.io/lumi-rules/import.html?src=modules/QuickSearch.amod) | [使用说明](docs/QuickSearch/README.md) |
| 123云盘去广告 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://lauxr.github.io/lumi-rules/import.html?src=modules/123PanBlockAD.amod) |  |
| 酷狗概念版去广告 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://lauxr.github.io/lumi-rules/import.html?src=modules/KuGouYouthBlockAD.amod) |  |
| 酷狗音乐去广告 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://lauxr.github.io/lumi-rules/import.html?src=modules/KuGouMusicBlockAD.amod) |  |
| 网易云每日抽奖 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://lauxr.github.io/lumi-rules/import.html?src=modules/NcmLottery.amod) |  |

## 规则集

| 规则集 | 导入 |
|---|---|
| Emby 直连 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://lauxr.github.io/lumi-rules/import.html?src=routing/EmbyDirect.arrs) |

## 配置

| 配置 | 导入 | 说明 |
|---|---|---|
| lunaria | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://www.nsloon.com/openloon/import?sub=https%3A%2F%2Fraw.githubusercontent.com%2Flauxr%2Flumi-rules%2Fmain%2Floon%2Flunaria.lcf) | 日常分流模板，导入后添加自己的订阅，并生成、信任自己的 CA 证书 |
| lunaria-capture | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://www.nsloon.com/openloon/import?sub=https%3A%2F%2Fraw.githubusercontent.com%2Flauxr%2Flumi-rules%2Fmain%2Floon%2Flunaria-capture.lcf) | 抓包版，无插件与去广告规则，`[Remote Proxy]` 与 `[Remote Filter]` 留空自行填写 |

## 插件

| 插件 | 导入 | 说明 |
|---|---|---|
| 蛋仔派对签到抽奖 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Flauxr%2Flumi-rules%2Fmain%2Floon%2FEggySignDraw.lpx) | 每天 0:05 自动签到抽奖，装好打开一次网易会员小程序 |
| 网易云每日抽奖 | [![导入](https://img.shields.io/badge/导入-0a84ff)](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Flauxr%2Flumi-rules%2Fmain%2Floon%2FNcmLottery.lpx) | 每天 0:10 自动抽奖、领一日会员、签到，装好打开一次网易云音乐 |
