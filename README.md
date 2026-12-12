# nexHEN 网页引导

PS4 浏览器打开本页，一键注入 nexHEN（网页破解 → 直接进中文 nexHEN 工具箱）。

- 支持固件：9.00 - 14.02（含 13.50 / 13.52）
- 破解是临时的，重启主机后需要再打开一次本页
- payload 用 6 路 Range 并行下载，比单连接快很多

原理：relapse（内核）+ slopkit（WebKit）漏洞链，payload 为本仓库 `nexhen.bin`（nexHEN v1.05 简体中文汉化版）。

上游：https://github.com/ItsJokerZz/nexHEN
Host 结构参考：https://github.com/GamerHack/GamerHack.github.io
