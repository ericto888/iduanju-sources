# 足球直播插件协议 v1

插件目录：`sources/com.eric.idj.footballlive/`

## 架构边界

- ESPN 是唯一赛事事实来源：联赛、赛事 ID、开球时间、球队、状态、比分、事件、阵容和统计由 App 的 ESPN 模块提供。
- 本插件只负责将 ESPN 单场比赛匹配到 JRS / 88 的公开赛事入口，读取频道并解析播放地址。
- JRS 与 88 是同一个 `.live` 插件内部的两个独立适配器。默认均启用；任一来源请求失败不应阻断另一来源。
- 不将 JRS、88 注册成独立普通视频站源，也不在 App 中建立第二套线路安装器。
- 赛事播放器由 App 现有播放器承载；插件只返回 HTTPS HLS 地址和必要请求头。

## 原生 live 协议

`manifest.json` 必须声明 `type: "live"` 和以下能力：

- `getStatus({ protocol: 1 })`：返回插件协议版本、各适配器启用状态及可选的 `messages` 展示文字配置。
- `getMatches({ protocol: 1, date, league, status })`：返回 `{ matches, providers }`。每条来源赛事保留 `provider`、赛事 ID、球队、联赛、日期及开球时间。
- `matchEvent({ protocol: 1, espnMatch, matches })`：按 ESPN 赛事上下文分别匹配 JRS 和 88；返回 `{ matched, eventId, providers, diagnostics }`。未命中时可附带 `errorCode: "NO_MATCH"` 和插件提供的 `message`。两来源均命中时保留两组来源 ID。
- `getChannels({ protocol: 1, eventId, espnMatch })`：返回 `{ title, description, lines }`，每条线路含 `id`、`name` 和 `channels`。无可用频道时返回空 `lines`，并可附带 `errorCode: "NO_CHANNELS"` 和插件提供的 `message`。
- `resolve({ protocol: 1, eventId, lineId, channelId, espnMatch })`：返回 App 播放器可消费的 `streams`。

### 插件展示文字

`getStatus` 可选返回 `messages` 对象。App 按错误类型读取对应文字；字段缺失、空白或旧版插件未提供时，App 使用自身默认提示，确保协议 v1 向后兼容。

支持的键：

- `no_match`：赛事未匹配到任何线路来源。
- `no_channels`：赛事已匹配，但来源没有返回可用频道。
- `network_error`、`parse_failed`、`expired`、`timeout`：供插件后续错误映射使用。

例如：

```json
{
  "messages": {
    "no_match": "暂无直播线路可用",
    "no_channels": "暂无直播线路可用",
    "network_error": "线路源连接失败，请稍后重试",
    "parse_failed": "线路解析失败，请尝试其他线路",
    "expired": "播放地址已失效，请刷新线路",
    "timeout": "线路加载超时，请重试"
  }
}
```

提示文字只负责用户展示；错误码、线路匹配、重试、播放状态及调试日志仍由 App 和插件按既定职责处理。不要把内部堆栈、上游 HTML 或敏感请求信息放进展示文字。

## 匹配规则

- JRS：使用赛事队名、日期和开球时间匹配赛程索引；只在明确命中时返回，不因同队名而跨日期串场。
- 88：沿用当前赛事索引和匹配逻辑；球队、日期、开球时间任一可靠维度命中即可进入候选，综合排序并拦截歧义候选。
- ESPN 的联赛 slug 与 88 自身联赛目录不属于同一命名空间，不把 slug 不同当成硬性否决。
- U17 / U20 等年龄组上下文必须保留，不能把成年队或不同年龄组误判为同一队。
- JRS 与 88 的发现、匹配、频道读取、解析分别隔离；某一路异常时继续展示另一路可用结果。

## 来源开关迁移

新设置分别提供 JRS 与 88 开关，默认均为开启。旧版 `source` 设置继续兼容读取：

- 旧值 `自动（jrs 优先，88 回退）`：JRS 开启、88 开启。
- 旧值 `仅 jrs`：JRS 开启、88 关闭。
- 旧值 `仅 88`：JRS 关闭、88 开启。
- 新开关一旦明确选择“开启”或“关闭”，优先于旧设置。

## 播放与安全

- 插件只返回经 HTTPS 和 manifest `permissions.media` 白名单验证的 HLS 地址。
- 不执行第三方播放器网页脚本，不访问未知播放器协议，不代理媒体内容，不绕过登录、付费、DRM、地域限制或其他访问控制。
- 新发现 CDN 必须先核实来源，再最小化加入 `permissions.media`；不开放任意域名。
- 线路 URL 解析成功不等于真机播放成功，必须在 iPhone 上验证画面、声音、Referer、分片请求及线路切换。

## 验收

1. 目录校验通过，manifest 与 `index.json` 的 ID、类型、版本、成人标记一致。
2. Node 语法检查与足球插件单元测试通过。
3. App 安装后识别为 `.live`，并能读取 `getStatus`。
4. ESPN 赛事详情可同时展示 JRS / 88 命中的频道；单一来源故障不影响另一来源。
5. 频道解析结果进入现有赛事播放器；短剧和 TVBox 播放链路不变。
6. 在 iPhone 真机验证 JRS、88 各至少一条真实线路；没有设备实测记录时不得标记端到端验收完成。
