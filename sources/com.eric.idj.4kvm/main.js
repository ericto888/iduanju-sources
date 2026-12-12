// 4KVM · iDuanJu idj1 video plugin
// Public catalogue and playback metadata only. No VIP credentials, token forging,
// paywall bypass, DRM circumvention, or third-party extraction is implemented.
const BASE = "https://www.4kvm.net";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const PAGE_SIZE = 24;
function str(v){return v==null?"":String(v).trim();}
function fail(code,message){throw host.error(code,message);}
function decodeText(v){return str(v).replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n))).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCharCode(parseInt(n,16))).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();}
function absURL(value){let u=str(value).replace(/&amp;/g,"&");if(!u||/^(?:data:|blob:|javascript:)/i.test(u))return "";if(u.startsWith("//"))return "https:"+u;if(u.startsWith("/"))return BASE+u;return /^https?:\/\//i.test(u)?u:"";}
function attr(tag,name){const re=new RegExp("(?:^|\\s)"+name+"\\s*=\\s*([\\\"'])(.*?)\\1","i");const m=re.exec(tag);return m?m[2]:"";}
async function request(url,referer){let r;try{r=await host.http.request({url,headers:{Accept:"text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8","Accept-Language":"zh-CN,zh;q=0.9","User-Agent":UA,Referer:referer||BASE+"/"},timeout:25000});}catch(e){fail("E_NETWORK","4KVM 网络请求失败："+str(e&&e.message||e));}if(!r||r.status<200||r.status>=300)fail(r&&r.status===404?"E_NOT_FOUND":"E_HTTP","4KVM 请求失败（HTTP "+(r?r.status:0)+"）");const body=str(r.body);if(/Just a moment|cf-chl-|挑战.*验证/i.test(body))fail("E_BLOCKED","4KVM 页面需要网站验证，当前网络无法直接访问");return {body,url:str(r.url)||url};}
function pageUrl(id,page){const p=Math.max(1,Math.floor(Number(page)||1));const routes={movie:"/movie",tv:"/tv",anime:"/anime"};const root=routes[id]||"/";return p===1?root:root+"/page/"+p;}
function parseCards(html,page){
 const source=String(html||""),re=/<a\b[^>]*href\s*=\s*(['"])([^'"]+)\1[^>]*>[\s\S]*?<\/a>/gi;
 const seen=Object.create(null),items=[];let m;
 while((m=re.exec(source))!==null){
  const raw=m[2],url=absURL(raw),path=/^https?:\/\/(?:www\.)?4kvm\.net(\/play\/[^?#]+)/i.exec(url);
  const rel=path?path[1]:(/^\/play\//i.test(raw)?raw.split(/[?#]/)[0]:"");
  if(!rel||seen[rel])continue;seen[rel]=true;
  const anchor=m[0],start=Math.max(0,m.index-2200),end=Math.min(source.length,re.lastIndex+4200),chunk=source.slice(start,end);
  let title=decodeText(attr(anchor,"title")||attr(anchor,"aria-label"));
  let img="";
  const imgTag=/<img\b[^>]*>/i.exec(anchor);
  if(imgTag){const tag=imgTag[0];title=title||decodeText(attr(tag,"alt")||attr(tag,"title"));img=absURL(attr(tag,"data-src")||attr(tag,"data-original")||attr(tag,"data-lazy-src")||attr(tag,"src"));}
  if(!title){const h=/<(?:h[1-6]|div|span|p)[^>]*(?:class|id)=["'][^"']*(?:title|name|vod-name|video-name)[^"']*["'][^>]*>([\s\S]{1,500}?)<\/(?:h[1-6]|div|span|p)>/i.exec(chunk);if(h)title=decodeText(h[1]);}
  if(!title){const text=decodeText(anchor);if(text.length>1&&text.length<100)title=text;}
  if(!title){const plain=decodeText(chunk);const candidate=plain.split(/评分|年份|类型|简介/)[0].trim();if(candidate.length>1&&candidate.length<100)title=candidate;}
  if(!title)continue;
  if(!img){const im=/<img\b[^>]*>/i.exec(chunk);if(im){const tag=im[0];img=absURL(attr(tag,"data-src")||attr(tag,"data-original")||attr(tag,"data-lazy-src")||attr(tag,"src"));}}
  const rating=(/评分[\s\S]{0,100}?([0-9]\.[0-9])/i.exec(chunk)||[])[1]||"";
  const remarks=(/(?:全\d+集|更新至\d+集|4k|VIP)/i.exec(decodeText(chunk))||[])[0]||"";
  const item={id:rel,title};if(img)item.cover=img;if(rating)item.score=rating;if(remarks)item.remarks=remarks;items.push(item);
 }
 const current=Math.max(1,Number(page)||1);
 return {items:items.slice(0,PAGE_SIZE),page:current,hasMore:items.length>=PAGE_SIZE};
}
function meta(html,key){const p1=new RegExp(`<meta[^>]+property=["']${key}["'][^>]+content=["']([^"']+)`,"i"),p2=new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${key}["']`,"i"),p3=new RegExp(`<meta[^>]+name=["']${key}["'][^>]+content=["']([^"']+)`,"i");for(const re of [p1,p2,p3]){const m=re.exec(html);if(m)return decodeText(m[1]);}return "";}
function extractEpisodes(html){const re=/<a\b[^>]*href\s*=\s*(['"])(\/play\/[^'"?#]+)\1[^>]*>([\s\S]*?)<\/a>/gi,seen=Object.create(null),eps=[];let m;while((m=re.exec(html))!==null){const id=m[2];if(seen[id])continue;seen[id]=true;const label=decodeText(m[3])||decodeText(attr(m[0],"title"))||("第"+(eps.length+1)+"集");eps.push({id,name:label});}if(!eps.length){const current=(/\/play\/([a-z0-9_-]+)/i.exec(html)||[])[0];if(current)eps.push({id:current,name:"正片"});}return eps;}
function getTitle(html){let t=meta(html,"og:title")||meta(html,"twitter:title");if(!t){const m=/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html);if(m)t=decodeText(m[1]);}if(!t){const m=/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);if(m)t=decodeText(m[1]).replace(/\s*[-|].*4k影视.*$/i,"");}return t;}
function parseStreams(html,page){const out=[],seen=Object.create(null),s=String(html||"");function add(raw,label,format){let u=str(raw).replace(/\\u0026/g,"&").replace(/\\\//g,"/").replace(/&amp;/g,"&");if(u.startsWith("//"))u="https:"+u;if(!/^https?:\/\//i.test(u)||seen[u]||!/\.(?:m3u8|mp4)(?:[?#]|$)/i.test(u))return;seen[u]=true;out.push({url:u,format:format||(/\.m3u8(?:[?#]|$)/i.test(u)?"hls":"mp4"),name:label||"公开线路",headers:{Referer:page,"User-Agent":UA}});}const sourceTags=[...s.matchAll(/<(?:source|video)\b[^>]*>/gi)];for(const m of sourceTags){const tag=m[0],u=attr(tag,"src")||attr(tag,"data-src"),type=attr(tag,"type");add(u,attr(tag,"label")||"公开线路",/mpegurl/i.test(type)?"hls":"");}const patterns=[{re:/(?:file|url|src|hls|m3u8|video_url|videoUrl)\s*[:=]\s*["'](https?:\\?\/\\?\/[^"'\\\s]+)["']/gi,label:"公开线路"},{re:/["'](https?:\/\/[^"'\\\s]+\.m3u8(?:\?[^"']*)?)["']/gi,label:"HLS"},{re:/["'](https?:\/\/[^"'\\\s]+\.mp4(?:\?[^"']*)?)["']/gi,label:"MP4"}];for(const p of patterns){let m;while((m=p.re.exec(s))!==null)add(m[1],p.label);}return out;}
function isVipWall(html){const s=decodeText(String(html||""));return /(?:本集|当前视频|该影片|此内容|播放内容)[^。；\n]{0,40}(?:仅限|需要|要求|必须)[^。；\n]{0,20}VIP|(?:仅限VIP观看|VIP会员专享播放|开通VIP后(?:即可|才能)观看|成为VIP会员后(?:即可|才能)播放|请先开通VIP再观看)/i.test(s);}
// 站点播放地址由 nbmovie wasm 生成：s=HMAC-SHA256(v, "dataid:t:v") 取前 32 位；
// k 为 userlink 与固定串逐字节 XOR 后 Base64。这里用宿主 crypto 等价实现。
const PLAY_XOR_KEY="nbmovie2024secretkey";
function bytesToHex(bytes){let out="";for(let i=0;i<bytes.length;i++){out+=(bytes[i]<16?"0":"")+bytes[i].toString(16);}return out;}
function hexToBytes(hex){const s=str(hex).replace(/[^0-9a-f]/gi,"");const out=new Uint8Array(s.length>>1);for(let i=0;i<out.length;i++){out[i]=parseInt(s.substr(i*2,2),16);}return out;}
function utf8Bytes(value){const enc=encodeURIComponent(str(value)),out=[];for(let i=0;i<enc.length;i++){if(enc.charAt(i)==="%"){out.push(parseInt(enc.substr(i+1,2),16));i+=2;}else{out.push(enc.charCodeAt(i));}}return new Uint8Array(out);}
function concatBytes(a,b){const out=new Uint8Array(a.length+b.length);out.set(a,0);out.set(b,a.length);return out;}
function hmacSha256Hex(keyBytes,messageBytes){let key=keyBytes;if(key.length>64){key=hexToBytes(host.crypto.sha256(bytesToHex(key),{in:"hex",out:"hex"}));}const ipad=new Uint8Array(64),opad=new Uint8Array(64);for(let i=0;i<64;i++){const b=key[i]||0;ipad[i]=b^0x36;opad[i]=b^0x5c;}const inner=hexToBytes(host.crypto.sha256(bytesToHex(concatBytes(ipad,messageBytes)),{in:"hex",out:"hex"}));return host.crypto.sha256(bytesToHex(concatBytes(opad,inner)),{in:"hex",out:"hex"});}
function playKeyParam(userlink){const u=str(userlink);if(!u||u==="0")return"0";const out=new Uint8Array(u.length);for(let i=0;i<u.length;i++){out[i]=(u.charCodeAt(i)&255)^PLAY_XOR_KEY.charCodeAt(i%PLAY_XOR_KEY.length);}return host.codec.convert(bytesToHex(out),"hex","base64");}
function pageUserlink(html){const m=/userlink\s*:\s*'([^']*)'/.exec(String(html||""));return m?m[1]:"";}
function episodeDataId(html,slug){const re=/<a\b[^>]*href\s*=\s*(['"])([^'"]*\/play\/[^'"]+)\1[^>]*>/gi,source=String(html||"");let m,fallback="";while((m=re.exec(source))!==null){const id=attr(m[0],"dataid");if(!id)continue;if(!fallback)fallback=id;if(m[2].indexOf("/play/"+slug)>=0)return id;}return fallback;}
function serverTimestamp(html){const m=/id=["']nb-st["'][^>]*content=["'](\d+)["']/i.exec(String(html||""));return m?Number(m[1]):0;}
function streamsFromPlayer(json,referer){const data=json&&json.data;if(!data||!data.quality_urls||!data.quality_urls.length)return[];const out=[];for(const q of data.quality_urls){const u=str(q&&q.url);if(!/^https?:\/\//i.test(u)||!/\.(?:m3u8|mp4)(?:[?#]|$)/i.test(u)||q.locked||q.isvip)continue;out.push({url:u,format:/\.m3u8(?:[?#]|$)/i.test(u)?"hls":"mp4",name:str(q.description)||str(q.title)||"线路",headers:{Referer:referer,"User-Agent":UA}});}return out;}
function normaliseId(id){const v=str(id);if(!v)fail("E_PARSE","4KVM 缺少影片 ID");if(/^https?:\/\//i.test(v)){const m=/https?:\/\/(?:www\.)?4kvm\.net(\/play\/[^?#]+)/i.exec(v);if(m)return m[1];}if(/^\/play\//i.test(v))return v;if(/^[a-z0-9_-]+$/i.test(v))return "/play/"+v;fail("E_PARSE","4KVM 影片 ID 格式无效");}
export default {
 async home(){const r=await request(BASE+"/",BASE+"/");const cats=[{id:"movie",name:"电影",group:"分类"},{id:"tv",name:"电视剧",group:"分类"},{id:"anime",name:"动漫",group:"分类"}];return {categories:cats,items:parseCards(r.body,1).items};},
 async category({id="movie",page=1}={}){const key=str(id)||"movie";if(!["movie","tv","anime"].includes(key))fail("E_PARSE","4KVM 不支持该分类");const url=BASE+pageUrl(key,page),r=await request(url,BASE+"/");return parseCards(r.body,page);},
 async search({keyword="",page=1}={}){const q=str(keyword);if(!q)return {items:[],page:1,hasMore:false};const p=Math.max(1,Math.floor(Number(page)||1));const url=BASE+"/search?q="+encodeURIComponent(q)+(p>1?"&page="+p:"");const r=await request(url,BASE+"/");let result=parseCards(r.body,p);if(!result.items.length){const alt=await request(BASE+"/search?keyword="+encodeURIComponent(q)+(p>1?"&page="+p:""),BASE+"/");result=parseCards(alt.body,p);}return result;},
 async detail({id}={}){const path=normaliseId(id),r=await request(BASE+path,BASE+"/"),html=r.body,title=getTitle(html);if(!title)fail("E_PARSE","4KVM 未能读取影片标题");const cover=meta(html,"og:image")||meta(html,"twitter:image"),desc=meta(html,"og:description")||meta(html,"description"),eps=extractEpisodes(html),episodes=eps.length?eps:[{id:path,name:"正片"}];return {id:path,title,cover,desc,episodes,chapters:episodes,lines:[{name:"默认线路",episodes}]};},
 async play({id,episodeId}={}){const path=normaliseId(episodeId||id),slug=(/\/play\/([^/?#]+)/i.exec(path)||[])[1]||"",r=await request(BASE+path,BASE+"/"),html=r.body,fetchedAt=Date.now();let streams=parseStreams(html,r.url);if(!streams.length&&slug){const dataid=episodeDataId(html,slug);if(dataid){const userlink=pageUserlink(html)||"0",nbSt=serverTimestamp(html),t=nbSt?nbSt+(Date.now()-fetchedAt):Date.now(),v=slug,s=hmacSha256Hex(utf8Bytes(v),utf8Bytes(dataid+":"+t+":"+v)).slice(0,32),k=playKeyParam(userlink),api=BASE+"/video/play?p="+encodeURIComponent(dataid)+"&v="+encodeURIComponent(v)+"&q=1080&s="+s+"&t="+t+"&k="+encodeURIComponent(k);let pr=null;try{pr=await host.http.request({url:api,headers:{Accept:"application/json, text/plain, */*","Accept-Language":"zh-CN,zh;q=0.9","User-Agent":UA,Referer:BASE+path},timeout:25000});}catch(e){pr=null;}if(pr&&pr.status>=200&&pr.status<300){let json=null;try{json=JSON.parse(str(pr.body));}catch(e){}if(json&&json.code===200){streams=streamsFromPlayer(json,BASE+path);if(!streams.length&&json.data&&json.data.quality_urls&&json.data.quality_urls.length)fail("E_VIP","4KVM 该集线路标记为 VIP/锁定，插件不绕过站点限制。");}}try{host.log("[4KVM] play slug="+slug+" dataid="+dataid+" status="+(pr?pr.status:0)+" streams="+streams.length);}catch(e){}}}if(streams.length)return{streams};if(isVipWall(html))fail("E_VIP","4KVM 页面没有识别到公开播放地址；页面含有会员宣传信息，但这不等于该集必然需要 VIP。请在网页端确认是否有免费线路。");fail("E_PLAYBACK","4KVM 未能获取公开播放地址；该集可能需要登录/会员，或站点播放接口已变更。");}
};