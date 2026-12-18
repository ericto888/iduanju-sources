# TVBox 爬虫

这里放的是 TVBox 格式的 JS 爬虫（drpy），不上插件商店（`index.json`），走 App 的 TVBox 配置添加。

## 牛牛视频

接口在非标准端口（`nn.123xiangshang.com:35620`），成人分类走 IP 解析线路，
idj1 插件被主程序的端口/IP 拦截挡住，故做成 TVBox 爬虫（TVBox 运行时放行非标准端口与公网 IP）。

在 App 的 TVBox 里添加配置：

```
https://raw.githubusercontent.com/ericto888/iduanju-sources/main/tvbox/niuniu.json
```

分类：电影 / 剧集 / 综艺 / 动漫 / 短剧 / 直播 / 热舞 / 传媒 / 吃瓜 / 福利 / 午夜 / AI短剧 / 滴滴 / 嗒嗒。
含成人内容，配置里已标 `adult: true`。
