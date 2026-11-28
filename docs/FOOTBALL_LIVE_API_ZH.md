# 足球直播 JS 插件 API 约定

插件目录：`sources/com.eric.idj.footballlive/`

## 当前状态

这是插件客户端骨架，**尚未接入真实赛事 API，也没有可播放线路**。manifest 中的 `sports-api.example.com` 是占位域名，必须在部署后替换为实际 HTTPS 域名，并同步更新 `permissions.http` 与 `permissions.media`。完成真实联调前，不加入 `index.json`，避免用户安装后得到不可用插件。

插件使用 `type: video`，是因为当前 iDuanJu 的动态视频站源入口只枚举 `video/shortdrama`；虽然 manifest 识别 `live` 类型，但现有站源入口尚未将它作为可浏览的动态内容源。目录分类仍标记为 `live`。

## API 约定

所有接口必须使用 HTTPS，并且只返回服务运营方有权提供给用户的赛事信息和播放地址。建议服务端按中国标准时间（Asia/Shanghai）计算 `today`。

### 1. 当日赛程

`GET /api/matches/today?page=1&league=premier-league`

响应：

```json
{
  "date": "2026-11-28",
  "matches": [
    {
      "id": "match-001",
      "leagueId": "premier-league",
      "league": "英超",
      "home": "主队",
      "away": "客队",
      "kickoff": "20:00",
      "status": "upcoming",
      "minute": "",
      "score": null
    }
  ],
  "hasMore": false
}
```

状态建议：`upcoming`、`live`、`finished`、`postponed`、`cancelled`。

### 2. 比赛详情

`GET /api/matches/{matchId}`

响应可直接返回比赛字段，或包装为 `{ "match": {...} }`。

### 3. 本场可用线路

`GET /api/matches/{matchId}/streams`

```json
{
  "streams": [
    { "id": "official-1", "name": "官方线路", "quality": "1080P", "available": true, "status": "online" }
  ]
}
```

仅返回有权提供的线路；不可用、过期、尚未开播的线路应标记不可用或不返回。

### 4. 获取播放地址

`GET /api/matches/{matchId}/play?stream={streamId}`

```json
{
  "url": "https://sports-api.example.com/hls/signed/manifest.m3u8",
  "format": "hls",
  "name": "官方线路",
  "headers": { "Referer": "https://provider.example/" },
  "expiresAt": "2026-11-28T20:30:00+08:00"
}
```

为兼容 iDuanJu 的域名权限，第一版建议由自有服务提供同域名的 HLS 播放入口，并重写清单中的分片、密钥地址，使后续请求仍落在授权域名内。这样会占用服务器出站带宽；若以后改为 CDN 直连，需要把经过审核的 CDN 域名加入 manifest 的 `permissions.media`。

## 安全与性能要求

- 不抓取、破解或转发未经授权的付费赛事流；不绕过 DRM、登录、地区限制或反盗链鉴权。
- API token 放在插件的 `secret` 设置中，不放入 URL、比赛 ID 或日志。
- 播放地址使用短时签名，服务端验证用户访问权限。
- 赛程接口缓存 30–60 秒；线路列表缓存应短于赛事状态变化周期。
- 播放地址在 `expiresAt` 前刷新；返回 401/403/过期时由插件再次请求 play 接口。
- HLS 清单、分片、加密密钥都必须由授权服务按许可范围提供。
- 服务端需限制并发、响应大小、请求超时，并拒绝访问内网/任意 URL，避免成为开放代理。
