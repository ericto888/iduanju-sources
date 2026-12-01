// JRS football live provider — idj1 live protocol v1
// ESPN remains the only source of match facts. JRS supplies match candidates and playback only.
var INDEX_URL = "https://im-imgs-bucket.oss-accelerate.aliyuncs.com/index.js";
var PLAYER_BASES = ["https://play.sportsteam356.com","https://m.sportsteam53.com","http://play.sportsteam368.com","http://m.jw1104.com"];
var cache = { at: 0, items: [] };
var indexTask = null;
var lineCache = Object.create(null);
var MEDIA_HOSTS = ["ooo0ooo.top","rtmpcdn.com","www.rtmpcdn.com","spl.tiyucdn.com","hls.szsummer.cn","hlsz.yjjcfw.com","play.aarray.cn","pul-tenm.gkykp.com","71edge.com","njscwh.com","hztx2020.com"];

function clean(v) { return String(v == null ? "" : v).replace(/\\s+/g, " ").trim(); }
function log(m) { try { host.log("[JRS] " + String(m).slice(0, 900)); } catch (_) {} }
function request(url, referer) {
  return host.http.request({url:url,headers:{"User-Agent":"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/18.7 Mobile/15E148 Safari/604.1","Referer":referer || "https://im-imgs-bucket.oss-accelerate.aliyuncs.com/","Accept":"text/html,application/javascript,*/*","Accept-Language":"zh-CN,zh;q=0.9"},timeout:25000}).then(function(r){
    if (!r || r.status < 200 || r.status >= 300) throw new Error("HTTP " + (r ? r.status : 0) + " " + url);
    return String(r.body == null ? "" : r.body);
  });
}
function html(v) { return String(v || "").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&#(\\d+);/g,function(_,n){return String.fromCharCode(+n);}); }
function decodeWrites(raw) {
  var out="", re=/document\\.write\\('([\\s\\S]*?)'\\);/g, m;
  while ((m=re.exec(raw)) !== null) out += m[1].replace(/\\\\'/g,"'").replace(/\\\\"/g,'"').replace(/\\\\\\\\/g,"\\\\");
  return out;
}
function parseIndex(raw) {
  var source=decodeWrites(raw), blocks=source.match(/<ul class="item play[^"]*"[^>]*data-lid="[^"]+"[\\s\\S]*?<\\/ul>/gi)||[], out=[];
  blocks.forEach(function(block){
    var lid=(/data-lid="([^"]+)"/i.exec(block)||[])[1]||"", parts=lid.split(",");
    if(parts.length<2 || parts[1]!=="1" || !/^\\d+$/.test(parts[0])) return;
    var league=html((/<li class="lab_events"[^>]*>[\\s\\S]*?<span class="name">([^<]+)<\\/span>/i.exec(block)||[])[1]||"").trim();
    var time=((/<li class="lab_time">([^<]+)<\\/li>/i.exec(block)||[])[1]||"").trim();
    var home=html((/<li class="lab_team_home"[\\s\\S]*?<strong class="name">([^<]*)<\\/strong>/i.exec(block)||[])[1]||"").trim();
    var away=html((/<li class="lab_team_away"[\\s\\S]*?<strong class="name">([^<]*)<\\/strong>/i.exec(block)||[])[1]||"").trim();
    var steam=(/getPlayUrl\\("line\\d+",\\s*"([A-Za-z0-9_-]+)"\\)/i.exec(block)||[])[1]||"";
    if(home && away) out.push({id:parts[0],league:league,dateTime:time,home:home,away:away,steamId:steam});
  });
  return out;
}
async function getIndex(force) {
  if(!force && Date.now()-cache.at<60000 && cache.items.length) return cache.items;
  if(indexTask) return indexTask;
  indexTask=(async function(){
    var raw=await request(INDEX_URL+"?_="+Date.now()), items=parseIndex(raw);
    cache={at:Date.now(),items:items};
    log("赛程索引 "+JSON.stringify({count:items.length,playable:items.filter(function(x){return !!x.steamId;}).length}));
    return items;
  })();
  try { return await indexTask; } finally { indexTask=null; }
}
function teamKey(v) {
  return clean(v).toLowerCase().replace(/\\b(fc|cf|sc|afc|club)\\b/g,"").replace(/[^a-z0-9\\u4e00-\\u9fff]/g,"");
}
function sameTeam(a,b) {
  var x=teamKey(a),y=teamKey(b);
  return !!x && !!y && (x===y || (x.length>=4 && y.indexOf(x)>=0) || (y.length>=4 && x.indexOf(y)>=0));
}
function minutes(v) { var m=/^(\\d{1,2}):(\\d{2})$/.exec(clean(v)); return m ? +m[1]*60 + +m[2] : null; }
function dateParts(v) { var m=/^(\\d{4})-(\\d{2})-(\\d{2})/.exec(clean(v)); return m ? {year:+m[1],month:+m[2],day:+m[3]} : null; }
function scoreCandidate(espn, src) {
  var h=sameTeam(espn.home && espn.home.name,src.home), a=sameTeam(espn.away && espn.away.name,src.away);
  var hr=sameTeam(espn.home && espn.home.name,src.away), ar=sameTeam(espn.away && espn.away.name,src.home);
  var teams=(h&&a)||(hr&&ar) ? 100 : (h||a||hr||ar ? 48 : 0);
  var d=dateParts(espn.date || espn.matchDate), slot=/^(\\d{1,2})-(\\d{1,2})\\s+(\\d{1,2}):(\\d{2})$/.exec(clean(src.dateTime));
  var date=0,time=0;
  if(d&&slot&&d.month===+slot[1]&&d.day===+slot[2]) date=24;
  var target=minutes(espn.kickoff), source=slot ? +slot[3]*60 + +slot[4] : null;
  if(target!==null&&source!==null){var delta=Math.min(Math.abs(target-source),1440-Math.abs(target-source));if(delta<=15)time=24;else if(delta<=45)time=10;}
  var score=teams+date+time;
  return {score:score,team:teams,date:date,time:time,source:src};
}
function matchEvent(args) {
  var espn=args.espnMatch||{}, matches=Array.isArray(args.matches)?args.matches:[];
  var ranked=matches.map(function(m){return scoreCandidate(espn,m);}).filter(function(x){return x.score>0;}).sort(function(a,b){return b.score-a.score;});
  if(!ranked.length) return {matched:false,reason:"no-candidate"};
  var best=ranked[0], second=ranked[1];
  // Any one valid dimension may create a candidate; weak/ambiguous candidates are never auto-selected.
  if(best.score<48 || (second && best.score-second.score<18)) {
    log("匹配拒绝 "+JSON.stringify({count:ranked.length,top:best.score,second:second?second.score:null}));
    return {matched:false,reason:"ambiguous-or-weak",candidateCount:ranked.length};
  }
  if(second && best.team<48 && best.score-second.score<30) return {matched:false,reason:"date-time-collision"};
  return {matched:true,eventId:String(best.source.id),confidence:best.score};
}
function playerHosts() { return PLAYER_BASES.map(function(u){return u.replace(/^https?:\\/\\//,"").split("/")[0];}); }
function parseChannels(page) {
  var out=[], re=/data-play\\s*=\\s*(['"])(\\/play\\/[^'"]+)\\1[^>]*>[\\s\\S]*?<strong[^>]*>([^<]*)<\\/strong>/gi,m;
  while((m=re.exec(page))!==null){
    var p=m[2].replace(/&amp;/g,"&"), t=/^\\/play\\/(wen|pao|mgxl|wlive)\\/?\\?id=([A-Za-z0-9_-]{1,128})/i.exec(p);
    if(t) out.push({id:t[2],name:clean(m[3])||("频道 "+(out.length+1)),path:p,type:t[1].toLowerCase()});
  }
  var seen=Object.create(null);
  return out.filter(function(x){if(seen[x.path])return false;seen[x.path]=true;return true;});
}
async function getChannels(args) {
  var items=await getIndex(false), event=items.find(function(x){return String(x.id)===String(args.eventId);});
  if(!event || !event.steamId) return {lines:[]};
  for(var i=0;i<PLAYER_BASES.length;i++){
    var base=PLAYER_BASES[i], page="";
    try { page=await request(base+"/play/steam"+event.steamId+".html",base+"/"); } catch(e){log("线路页失败 "+base+" "+e.message);continue;}
    var channels=parseChannels(page);
    if(channels.length){
      lineCache[String(event.id)]={steamId:event.steamId,base:base,channels:channels};
      return {title:event.home+" vs "+event.away,lines:[{id:"jrs-main",name:"JRS 直播线路",channels:channels.map(function(c){return {id:c.id+"|"+c.type+"|"+encodeURIComponent(c.path),name:c.name};})}]};
    }
  }
  return {lines:[]};
}
function b64bytes(value) {
  var a="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",s=String(value||"").replace(/-/g,"+").replace(/_/g,"/").replace(/\\s/g,"");
  s+="=".repeat((4-s.length%4)%4);var out=[];
  for(var i=0;i<s.length;i+=4){var x=a.indexOf(s[i]),y=a.indexOf(s[i+1]),z=s[i+2]==="="?0:a.indexOf(s[i+2]),w=s[i+3]==="="?0:a.indexOf(s[i+3]);if(x<0||y<0||z<0||w<0)throw new Error("invalid base64");var n=(x<<18)|(y<<12)|(z<<6)|w;out.push((n>>>16)&255);if(s[i+2]!=="=")out.push((n>>>8)&255);if(s[i+3]!=="=")out.push(n&255);}
  return out;
}
function utf8(bytes){var s="";for(var i=0;i<bytes.length;i++)s+="%"+("0"+bytes[i].toString(16)).slice(-2);try{return decodeURIComponent(s);}catch(_){return "";}}
function xxtea(encoded) {
  var b=b64bytes(encoded);if(!b.length||b.length%4)throw new Error("invalid ciphertext");
  var v=[];for(var i=0;i<b.length;i+=4)v.push((b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24)>>>0);
  var kt="ABCDEFGHIJKLMNOPQRSTUVWX",k=[];for(var j=0;j<16;j+=4)k.push((kt.charCodeAt(j)|kt.charCodeAt(j+1)<<8|kt.charCodeAt(j+2)<<16|kt.charCodeAt(j+3)<<24)>>>0);
  var n=v.length,delta=0x9E3779B9,rounds=6+Math.floor(52/n),sum=(rounds*delta)>>>0,y=v[0],z;
  while(sum!==0){var e=(sum>>>2)&3;for(var p=n-1;p>0;p--){z=v[p-1];var mx=((((z>>>5)^(y<<2))+((y>>>3)^(z<<4)))^((sum^y)+(k[(p&3)^e]^z)))>>>0;v[p]=(v[p]-mx)>>>0;y=v[p];}z=v[n-1];var m0=((((z>>>5)^(y<<2))+((y>>>3)^(z<<4)))^((sum^y)+(k[e]^z)))>>>0;v[0]=(v[0]-m0)>>>0;y=v[0];sum=(sum-delta)>>>0;}
  var out=[];for(var q=0;q<v.length;q++){var w=v[q];out.push(w&255,w>>>8&255,w>>>16&255,w>>>24&255);}return utf8(out).replace(/\\0+$/g,"").trim();
}
function mediaAllowed(url) {
  try { var u=new URL(url),h=u.hostname.toLowerCase();return u.protocol==="https:"&&MEDIA_HOSTS.some(function(x){return h===x||h.endsWith("."+x);})&&/\\.m3u8(?:[?#]|$)/i.test(url); } catch(_){return false;}
}
async function resolve(args) {
  var key=String(args.eventId), meta=lineCache[key], channel=String(args.channelId||"").split("|");
  if(!meta || channel.length<3) {var lines=await getChannels({eventId:key});meta=lineCache[key];}
  if(!meta) throw new Error("JRS 赛事线路已失效，请刷新");
  var path=decodeURIComponent(channel[2]), host=meta.base, page=await request(host+path,host+"/");
  var encoded=(/encodedStr\\s*=\\s*(['"])([A-Za-z0-9+/_=-]{24,})\\1/i.exec(page)||[])[2];
  if(!encoded) throw new Error("播放器页面未找到 encodedStr");
  var decoded=xxtea(encoded), media="";
  try { var obj=JSON.parse(decoded);if(obj&&typeof obj.url==="string")media=obj.url; } catch(_){}
  if(!media){var urls=decoded.replace(/\\\\\\//g,"/").match(/https?:\\/\\/[^"'\\s<>]+/ig)||[];for(var i=0;i<urls.length;i++)if(/\\.m3u8(?:[?#]|$)/i.test(urls[i])){media=urls[i];break;}}
  if(!mediaAllowed(media)) throw new Error("解析结果不是已授权的 HTTPS HLS 地址");
  return {streams:[{name:"JRS",url:media,format:"hls",headers:{Referer:host+"/"}}]};
}
async function getMatches(args) {
  var items=await getIndex(false), date=clean(args.date), league=clean(args.league);
  // Return all parsed candidates. Filtering here would discard valid one-dimension matches.
  return {matches:items.map(function(x){return {id:String(x.id),league:x.league,dateTime:x.dateTime,home:x.home,away:x.away,steamId:x.steamId};})};
}
async function getStatus() {
  try {var items=await getIndex(false);return {status:"ok",available:items.length>0,ok:items.length>0,message:"JRS 赛程 "+items.length+" 场"};}
  catch(e){return {status:"error",available:false,ok:false,message:String(e.message||e)};}
}
async function matchEventEntry(args){return matchEvent(args);}
async function getChannelsEntry(args){return getChannels(args);}
async function resolveEntry(args){return resolve(args);}
