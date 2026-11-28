# 足球直播 JS 插件接入说明

插件目录：`sources/com.eric.idj.footballlive/`

## 当前实现

版本 0.2.0，接入 88 看球公开页面（`https://www.88kanqiu.cx/`）：

- 首页：读取公开赛事列表，筛选足球项目，排除篮球、网球等非足球赛事。
- 分类：英超、西甲、意甲、德甲、法甲、欧冠、欧联、中超、亚冠、足总杯、美职联等。
- 搜索：在当前公开赛程中按联赛、主队、客队筛选。
- 详情：读取 `/live/{matchId}/play` 和公开线路清单 `/live/{matchId}/source`。
- 播放：识别 `88player.top/m3u8.html?url=...` 包装页，提取其中的 HTTPS HLS 地址，交给 iDuanJu 原生播放器。

## 线路解析约束

当前版本只接入以下已确认的公开格式：

1. `https://play.88player.top/m3u8.html?url=<encoded-https-m3u8>`
2. HLS 地址域名必须属于 `*.ooo0ooo.top`，路径以 `.m3u8` 结尾。

播放时传递线路包装页作为 Referer，并附带插件 User-Agent。不会请求或执行 88player 的网页脚本，不会代理媒体内容，也不会自动尝试其它未知播放器、第三方脚本或访问控制方案。遇到其它线路类型时会明确提示暂不支持，不会猜测播放地址。

用户提供的测试样本：

```
https://play.88player.top/m3u8.html?url=https%3A%2F%2Fhello.ooo0ooo.top%2Flive%2F4672508.m3u8
```

预期提取结果：

```
https://hello.ooo0ooo.top/live/4672508.m3u8
```

## 权限

- HTTP：`88kanqiu.cx`、`www.88kanqiu.cx`
- Media：`*.ooo0ooo.top`

若站点后续切换到其它媒体 CDN，需要先核实来源及许可，再将对应域名加入 manifest 的 `permissions.media`。不开放任意域名媒体权限。

## 已知限制与验收

- 站点首页使用动态页面结构；如果源站 HTML 不再包含 `group-game-item`、`game-type`、`team-name` 等字段，赛程解析会报结构变化，不会伪造空赛事。
- 线路接口目前按公开响应的 JSON 包装/Base64 结构解析；源站结构变化时会给出解析错误。
- 插件代码已做 JavaScript 语法检查，但尚未在 iDuanJu 真机插件沙箱中完成端到端验收。
- m3u8 URL 被正确提取不等于直播一定可播放；仍需在 iPhone 上验证清单、分片、Referer 和播放器兼容性。
- 本插件不提供直播信号，也不绕过登录、付费、DRM、地域限制或访问控制。只应在使用者具有相应授权时使用。

## 测试步骤

1. 在 iDuanJu 站源商店更新插件目录并安装「足球直播」。
2. 打开首页，确认出现足球赛事且不混入 NBA/CBA 等篮球赛事。
3. 进入比赛详情，确认线路名称与源站公开线路清单一致。
4. 选择线路播放，确认解析出的媒体 URL 为 HTTPS HLS。
5. 在 iPhone 真机验证画面、声音、切后台及线路刷新；记录无法播放的线路名称与错误信息。
