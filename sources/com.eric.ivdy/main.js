// compact md5+sha1 (public-domain style implementations)
function md5cycle(x,k){var a=x[0],b=x[1],c=x[2],d=x[3];
a=ff(a,b,c,d,k[0],7,-680876936);d=ff(d,a,b,c,k[1],12,-389564586);c=ff(c,d,a,b,k[2],17,606105819);b=ff(b,c,d,a,k[3],22,-1044525330);
a=ff(a,b,c,d,k[4],7,-176418897);d=ff(d,a,b,c,k[5],12,1200080426);c=ff(c,d,a,b,k[6],17,-1473231341);b=ff(b,c,d,a,k[7],22,-45705983);
a=ff(a,b,c,d,k[8],7,1770035416);d=ff(d,a,b,c,k[9],12,-1958414417);c=ff(c,d,a,b,k[10],17,-42063);b=ff(b,c,d,a,k[11],22,-1990404162);
a=ff(a,b,c,d,k[12],7,1804603682);d=ff(d,a,b,c,k[13],12,-40341101);c=ff(c,d,a,b,k[14],17,-1502002290);b=ff(b,c,d,a,k[15],22,1236535329);
a=gg(a,b,c,d,k[1],5,-165796510);d=gg(d,a,b,c,k[6],9,-1069501632);c=gg(c,d,a,b,k[11],14,643717713);b=gg(b,c,d,a,k[0],20,-373897302);
a=gg(a,b,c,d,k[5],5,-701558691);d=gg(d,a,b,c,k[10],9,38016083);c=gg(c,d,a,b,k[15],14,-660478335);b=gg(b,c,d,a,k[4],20,-405537848);
a=gg(a,b,c,d,k[9],5,568446438);d=gg(d,a,b,c,k[14],9,-1019803690);c=gg(c,d,a,b,k[3],14,-187363961);b=gg(b,c,d,a,k[8],20,1163531501);
a=gg(a,b,c,d,k[13],5,-1444681467);d=gg(d,a,b,c,k[2],9,-51403784);c=gg(c,d,a,b,k[7],14,1735328473);b=gg(b,c,d,a,k[12],20,-1926607734);
a=hh(a,b,c,d,k[5],4,-378558);d=hh(d,a,b,c,k[8],11,-2022574463);c=hh(c,d,a,b,k[11],16,1839030562);b=hh(b,c,d,a,k[14],23,-35309556);
a=hh(a,b,c,d,k[1],4,-1530992060);d=hh(d,a,b,c,k[4],11,1272893353);c=hh(c,d,a,b,k[7],16,-155497632);b=hh(b,c,d,a,k[10],23,-1094730640);
a=hh(a,b,c,d,k[13],4,681279174);d=hh(d,a,b,c,k[0],11,-358537222);c=hh(c,d,a,b,k[3],16,-722521979);b=hh(b,c,d,a,k[6],23,76029189);
a=hh(a,b,c,d,k[9],4,-640364487);d=hh(d,a,b,c,k[12],11,-421815835);c=hh(c,d,a,b,k[15],16,530742520);b=hh(b,c,d,a,k[2],23,-995338651);
a=ii(a,b,c,d,k[0],6,-198630844);d=ii(d,a,b,c,k[7],10,1126891415);c=ii(c,d,a,b,k[14],15,-1416354905);b=ii(b,c,d,a,k[5],21,-57434055);
a=ii(a,b,c,d,k[12],6,1700485571);d=ii(d,a,b,c,k[3],10,-1894986606);c=ii(c,d,a,b,k[10],15,-1051523);b=ii(b,c,d,a,k[1],21,-2054922799);
a=ii(a,b,c,d,k[8],6,1873313359);d=ii(d,a,b,c,k[15],10,-30611744);c=ii(c,d,a,b,k[6],15,-1560198380);b=ii(b,c,d,a,k[13],21,1309151649);
a=ii(a,b,c,d,k[4],6,-145523070);d=ii(d,a,b,c,k[11],10,-1120210379);c=ii(c,d,a,b,k[2],15,718787259);b=ii(b,c,d,a,k[9],21,-343485551);
x[0]=add32(a,x[0]);x[1]=add32(b,x[1]);x[2]=add32(c,x[2]);x[3]=add32(d,x[3]);}
function add32(a,b){return (a+b)&0xFFFFFFFF}
function ff(a,b,c,d,x,s,t){a=add32(add32(a,add32((b&c)|(~b&d),x)),t);return add32((a<<s)|(a>>>(32-s)),b)}
function gg(a,b,c,d,x,s,t){a=add32(add32(a,add32((b&d)|(c&~d),x)),t);return add32((a<<s)|(a>>>(32-s)),b)}
function hh(a,b,c,d,x,s,t){a=add32(add32(a,add32(b^c^d,x)),t);return add32((a<<s)|(a>>>(32-s)),b)}
function ii(a,b,c,d,x,s,t){a=add32(add32(a,add32(c^(b|~d),x)),t);return add32((a<<s)|(a>>>(32-s)),b)}
function md5(s){var n=s.length,state=[1732584193,-271733879,-1732584194,271733878],i;
for(i=64;i<=n;i+=64)md5cycle(state,md5blk(s.substring(i-64,i)));
s=s.substring(i-64);var tail=new Array(16).fill(0);
for(i=0;i<s.length;i++)tail[i>>2]|=s.charCodeAt(i)<<((i%4)<<3);
tail[i>>2]|=0x80<<((i%4)<<3);
if(i>55){md5cycle(state,tail);tail=new Array(16).fill(0);}
tail[14]=n*8;md5cycle(state,tail);
return state.map(function(v){var h='';for(var j=0;j<4;j++)h+=('0'+((v>>(j*8))&0xFF).toString(16)).slice(-2);return h;}).join('');}
function md5blk(s){var b=[];for(var i=0;i<64;i+=4)b.push(s.charCodeAt(i)+(s.charCodeAt(i+1)<<8)+(s.charCodeAt(i+2)<<16)+(s.charCodeAt(i+3)<<24));return b;}
function sha1(ascii){function rr(v,a){return (v<<a)|(v>>>(32-a));}
var maxWord=Math.pow(2,32),result='',words=[],asciiBitLength=ascii.length*8;
var hash=[0x67452301,0xEFCDAB89,0x98BADCFE,0x10325476,0xC3D2E1F0];
ascii+='\x80';while(ascii.length%64-56)ascii+='\x00';
for(var i=0;i<ascii.length;i++){var j=ascii.charCodeAt(i);if(j>>8)return '';words[i>>2]|=j<<((3-i)%4)*8;}
words[words.length]=Math.floor(asciiBitLength/maxWord);words[words.length]=asciiBitLength;
for(var j=0;j<words.length;){var w=words.slice(j,j+=16),oldHash=hash;hash=hash.slice(0,5);
for(var i=0;i<80;i++){var w15=w[i-3],w8=w[i-8],w14=w[i-14],w16=w[i-16];
if(i>=16)w[i]=rr(w15^w8^w14^w16,1);
var a=hash[0],e=hash[4],temp;
if(i<20)temp=(hash[1]&hash[2])|(~hash[1]&hash[3]);
else if(i<40)temp=hash[1]^hash[2]^hash[3];
else if(i<60)temp=(hash[1]&hash[2])|(hash[1]&hash[3])|(hash[2]&hash[3]);
else temp=hash[1]^hash[2]^hash[3];
temp=(rr(a,5)+temp+e+((i<20)?0x5A827999:i<40?0x6ED9EBA1:i<60?0x8F1BBCDC:0xCA62C1D6)+(w[i]|0))|0;
hash=[temp,a,rr(hash[1],30),hash[2],hash[3]];}
for(var i=0;i<5;i++)hash[i]=(hash[i]+oldHash[i])|0;}
for(var i=0;i<5;i++){for(var j=3;j>=0;j--){var b=(hash[i]>>(j*8))&255;result+=(b<16?'0':'')+b.toString(16);}}
return result;}
// 爱电影 (m.2bwmv4.com) i短剧插件
const UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const BASE='https://www.2bwmv4.com/api/mw-movie';
const SIGN_KEY='cb808529bae6b6be45ecfab29a4889bc';
function utf8(s){return unescape(encodeURIComponent(s));}
function uuid(){return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&0x3|0x8)).toString(16);});}
function storedToken(){
  try{var t=host.storage.get('authToken');if(t)return String(t);}catch(e){}
  try{
    var urls=['https://www.2bwmv4.com/','https://m.2bwmv4.com/'];
    for(var i=0;i<urls.length;i++){
      var cs=host.cookie.get(urls[i])||{};
      var names=['authorization','Authorization','token','accessToken','access_token','authToken','satoken','x-token'];
      for(var j=0;j<names.length;j++){if(cs[names[j]])return String(cs[names[j]]);}
      for(var k in cs){if(/token|auth/i.test(k)&&cs[k])return String(cs[k]);}
    }
  }catch(e){}
  return '';
}
function authHeader(){
  var t=storedToken();
  if(t)return t;
  // 手动填写的 token（插件设置，secret 存钥匙串，宿主在请求时替换）
  try{if(host.settings&&host.settings.authToken)return String(host.settings.authToken);}catch(e){}
  return '';
}
async function checkLoggedIn(){
  if(!authHeader())return false;
  try{await api('/user/info',{});return true;}
  catch(e){return !/尚未登录|未登录/.test(e.message||'');}
}
async function api(path,params,auth){
  params=params||{};
  var t=String(Date.now());
  var keys=Object.keys(params).filter(function(k){return params[k]!==''&&params[k]!=null;}).sort();
  var qs=keys.map(function(k){return k+'='+params[k];}).join('&');
  var g=(qs?qs+'&':'')+'key='+SIGN_KEY+'&t='+t;
  var sign=sha1(md5(utf8(g)));
  var url=BASE+path+'?'+keys.map(function(k){return k+'='+encodeURIComponent(params[k]);}).join('&');
  var r=await host.http.request({url:url,method:'GET',timeout:25000,cloudflare:'off',direct:true,headers:{
    'User-Agent':UA,'client-type':'1','t':t,'sign':sign,'deviceId':uuid(),'authorization':(auth!=null?auth:authHeader()),'Referer':'https://www.2bwmv4.com/'}});
  var body=r.body==null?'':String(r.body);
  var j;try{j=JSON.parse(body);}catch(e){throw host.error('E_PARSE','接口返回非 JSON');}
  if(j.code!==200)throw host.error('E_HTTP',j.msg||('接口错误 '+j.code));
  return j.data;
}
const CATS=[{id:'1',name:'电影'},{id:'2',name:'电视剧'},{id:'3',name:'综艺'},{id:'4',name:'动漫'},{id:'live',name:'体育直播'}];
function toItem(v){
  return {id:String(v.vodId),title:String(v.vodName||''),cover:v.vodPic||'',
    remarks:[v.vodRemarks,v.vodVersion,v.vodDoubanScore?('★'+v.vodDoubanScore):''].filter(Boolean).join(' ')};
}
async function listCat(id,page){
  var d=await api('/anonymous/video/list',{pageNum:page||1,pageSize:30,type1:id});
  var items=(d.list||[]).map(toItem);
  if(!items.length)throw host.error('E_NOT_FOUND','该分类暂无内容，下拉刷新试试');
  return {items:items,page:d.pageNum||page||1,hasMore:(d.pageNum||1)<(d.totalPage||1)};
}

// ---- 筛选（filterPanel / __filter，宿主契约见 PluginProviders.filterPanel/filteredList）----
// 筛选选项来自站方 /anonymous/v1/get/filer/list（一次返回 4 个分类的全部维度）。
// 列表接口 /anonymous/video/list 接受的筛选参数（2026-12-17/18 实测）：
//   类型：电影走 v_class=类型文本（如 喜剧）；电视剧/综艺/动漫走 type=类型 code（如 国产剧=14、国产综艺=69、国产动漫=75）。
//     注意：v_class 是按 vodClass 文本匹配的，电视剧的“国产剧”不在 vodClass 里，传 v_class=国产剧返回 0 条。
//   剧情（仅电视剧/综艺/动漫）：v_class=剧情文本（如 古装）；电影的类型与剧情文本集相同，共用 v_class，不再单设剧情行。
//   area=地区文本（如 美国）、year=年份文本（如 2026）、lang=语言文本（如 英语）、
//   sort=1 上映时间/最近更新、2 添加时间、3 人气高低、4 评分高低（sortBy=1 降序）。
// 注意：class/plot/language 这些参数名无效；数值 code 当文本传（如 area=4）返回 0 条。
var _filerCache=null;
var _filterType1='1';
var GENRE_NAMES={'1':'电影','2':'电视剧','3':'综艺','4':'动漫'};
async function filerData(){
  if(_filerCache)return _filerCache;
  var d=await api('/anonymous/v1/get/filer/list',{});
  _filerCache=d||{};
  return _filerCache;
}
function filerTexts(list){
  return (list||[]).map(function(x){return String(x.itemText||'');}).filter(function(s){return s;});
}
async function filterPanel(arg){
  var g=String((arg&&arg.genre)||'');
  if(/^[1-4]$/.test(g))_filterType1=g;
  else{
    var ks=Object.keys(GENRE_NAMES);
    for(var i=0;i<ks.length;i++){if(GENRE_NAMES[ks[i]]===g){_filterType1=ks[i];break;}}
  }
  var all=await filerData();
  var f=all[_filterType1]||{};
  function row(type,name,texts,prefix){
    return {type:type,name:name,selectType:'single',items:texts.map(function(t){return {id:prefix+':'+t,name:t};})};
  }
  var rows=[];
  rows.push({type:'genre',name:'频道',selectType:'single',items:['1','2','3','4'].map(function(k){return {id:k,name:GENRE_NAMES[k]};})});
  // 类型维度按分类走不同参数：电影 v_class=文本；电视剧/综艺/动漫 type=类型 code。
  // 剧情行只给非电影类（电影的类型与剧情文本集相同，共用 v_class，单设会冲突）。
  if(_filterType1==='1'){
    rows.push(row('v_class','类型',filerTexts(f.typeList),'v_class'));
  }else{
    rows.push({type:'type',name:'类型',selectType:'single',items:(f.typeList||[]).map(function(x){return {id:'type:'+x.itemValue,name:String(x.itemText||'')};}).filter(function(it){return it.name;})});
    rows.push(row('v_class','剧情',filerTexts(f.plotList),'v_class'));
  }
  rows.push(row('area','地区',filerTexts(f.districtList),'area'));
  rows.push(row('year','年份',filerTexts(f.yearList),'year'));
  rows.push(row('lang','语言',filerTexts(f.languageList),'lang'));
  var sorts=_filterType1==='1'
    ?[{id:'sort:1',name:'上映时间'},{id:'sort:3',name:'人气高低'},{id:'sort:4',name:'评分高低'}]
    :[{id:'sort:1',name:'最近更新'},{id:'sort:2',name:'添加时间'},{id:'sort:3',name:'人气高低'},{id:'sort:4',name:'评分高低'}];
  rows.push({type:'sort',name:'排序',selectType:'single',items:sorts});
  return {rows:rows.filter(function(r){return r.items.length;})};
}
function parseFilterIds(ids){
  var sel={};
  (Array.isArray(ids)?ids:[]).forEach(function(raw){
    var s=String(raw||''),i=s.indexOf(':');
    if(i<=0){if(/^[1-4]$/.test(s))sel.genre=s;return;}
    sel[s.slice(0,i)]=s.slice(i+1);
  });
  return sel;
}
async function filteredList(arg){
  var a=arg||{};
  var sel=parseFilterIds(a.filters);
  if(sel.genre)_filterType1=sel.genre;
  var page=Math.max(1,Math.floor(Number(a.page)||1));
  var off=Math.max(0,Math.floor(Number(a.offset)||0));
  if(off>0)page=Math.floor(off/30)+1;
  var params={pageNum:page,pageSize:30,type1:_filterType1};
  if(sel.v_class)params.v_class=sel.v_class;
  if(sel.type)params.type=sel.type;
  if(sel.area)params.area=sel.area;
  if(sel.year)params.year=sel.year;
  if(sel.lang)params.lang=sel.lang;
  if(sel.sort){params.sort=sel.sort;params.sortBy='1';}
  var d=await api('/anonymous/video/list',params);
  var items=(d.list||[]).map(toItem);
  if(!items.length)throw host.error('E_NOT_FOUND','没有符合筛选条件的内容，换个条件试试');
  return {items:items,page:d.pageNum||page,hasMore:(d.pageNum||1)<(d.totalPage||1),nextOffset:(d.pageNum||page)*30};
}

async function liveList(){
  var r=await host.http.request({url:'https://m.2bwmv4.com/sports',method:'GET',timeout:25000,direct:true,cloudflare:'off',headers:{'User-Agent':UA,'Referer':'https://m.2bwmv4.com/'}});
  var t=String(r.body||'').replace(/\\"/g,'"');
  var items=[],seen={},re=/\{"id":"[^"]+","matchId":(\d+),"anchorId":"?(\d+)"?[^}]*?"sport":"(\w+)","status":"(\w+)","time":"([^"]*)"[^}]*?"league":"([^"]*)","progress":"([^"]*)"[^}]*?"home":\{"name":"([^"]*)","badge":"([^"]*)"\},"away":\{"name":"([^"]*)"/g,m;
  while((m=re.exec(t))){
    if(m[4]!=='live'||seen[m[2]])continue;seen[m[2]]=1;
    items.push({id:'live|'+m[2],title:m[8]+' VS '+m[10],cover:m[9],remarks:m[6]+' '+m[7]});
  }
  if(!items.length)throw host.error('E_NOT_FOUND','当前没有正在直播的比赛，下拉刷新试试');
  return {items:items,page:1,hasMore:false};
}
async function livePlay(anchorId){
  var params={anchorId:anchorId},t=String(Date.now());
  var qs='anchorId='+anchorId;
  var sign=sha1(md5(qs+'&key=77230e94b5cd88d51a872031531bfecd&t='+t));
  var r=await host.http.request({url:'https://m.sujijwp.com/gw/live-product/anonymous/v4/rooms/liveDetail?'+qs,method:'GET',timeout:25000,direct:true,cloudflare:'off',headers:{'User-Agent':UA,'version':'1.8.9','client-type':'h5','channel':'movie','channelApp':'movie','sign':sign,'t':t,'r':uuid().replace(/-/g,''),'Authorization':'Basic YXBwOmFwcA==','brandApp':'DQ','deviceId':uuid(),'Referer':'https://m.sujijwp.com/live/'+anchorId}});
  var j;try{j=JSON.parse(String(r.body||''));}catch(e){throw host.error('E_PARSE','直播接口返回异常');}
  var pa=j&&j.data&&j.data.playAddr;
  if(!pa)throw host.error('E_NOT_FOUND','直播已结束或暂无信号');
  var headers={'User-Agent':UA,'Referer':'https://m.sujijwp.com/'};
  var streams=[];
  [['原画',pa.ori_m3u8,'hls'],['高清',pa.hd_m3u8,'hls'],['标清',pa.sd_m3u8,'hls'],['流畅',pa.ld_m3u8,'hls'],['原画FLV',pa.ori_flv,'flv']].forEach(function(x){
    if(x[1])streams.push({name:x[0],url:x[1],format:x[2],headers:headers});
  });
  if(!streams.length)throw host.error('E_NOT_FOUND','直播暂无播放源');
  return {streams:streams};
}
export default {
  async home(){
    var r=await listCat('1',1);
    return {categories:CATS,items:r.items,hasMore:r.hasMore};
  },
  async category(arg){var id=String((arg&&arg.id)||'1');if(id==='__filter')return filteredList(arg);return id==='live'?liveList():listCat(id,(arg&&arg.page)||1);},
  async search(arg){
    var q=String((arg&&arg.keyword)||'').trim();
    if(!q)return{items:[],page:1,hasMore:false};
    var page=(arg&&arg.page)||1;
    var d=await api('/anonymous/video/searchByWordPageable',{keyword:q,pageNum:page,pageSize:30});
    return {items:(d.list||[]).map(toItem),page:d.pageNum||page,hasMore:(d.pageNum||1)<(d.totalPage||1)};
  },
  async detail(arg){
    var id=String((arg&&arg.id)||'');
    if(id.indexOf('live|')===0)return{title:'体育直播',cover:'',desc:'',lines:[{name:'直播',episodes:[{id:id,name:'观看直播'}]}]};
    var d=await api('/anonymous/video/detail',{id:id});
    var eps=(d.episodeList||[]).map(function(e){return{id:id+'|'+e.nid,name:String(e.name||e.nid)};});
    if(!eps.length)throw host.error('E_NOT_FOUND','暂无播放集数');
    var desc=[d.vodContent||'',d.vodActor?('主演：'+d.vodActor):'',d.vodDirector?('导演：'+d.vodDirector):''].filter(Boolean).join('\n');
    return {title:d.vodName||'',cover:d.vodPic||'',desc:desc,lines:[{name:d.vodVersion||'播放',episodes:eps}]};
  },
  async play(arg){
    var raw=String((arg&&arg.episodeId)||(arg&&arg.id)||'');
    var p=raw.split('|');
    if(p[0]==='live')return livePlay(p[1]);
    var d=await api('/anonymous/v2/video/episode/url',{clientType:1,id:p[0],nid:p[1]});
    var list=(d.list||[]).filter(function(x){return x.url;});
    if(!list.length)throw host.error('E_NOT_FOUND','暂无播放源');
    var loggedIn=await checkLoggedIn();
    // 蓝光（1080P）默认排第一；未登录时蓝光/高清仍标“（需登录）”，播不动可手动切标清。
    list.sort(function(a,b){return (b.resolution||0)-(a.resolution||0);});
    var headers={'User-Agent':UA,'Referer':'https://www.2bwmv4.com/'};
    var streams=list.map(function(x){return{name:(x.resolutionName||x.resolution||'')+((x.needLogin&&!loggedIn)?'（需登录）':''),url:x.url,format:'hls',headers:headers};});
    try{var mr=await host.http.request({url:streams[0].url,method:'GET',timeout:15000,direct:true,cloudflare:'off',headers:headers});
      var mt=String(mr.body||'');if(mt.indexOf('#EXTM3U')>=0)streams[0].hlsManifest=mt;}catch(e){}
    return {streams:streams};
  },
  async accountProfile(){
    var auth=authHeader();
    if(!auth)return {loggedIn:false};
    try{
      var d=await api('/user/info',{},auth);
      var nick=(d&&(d.nickName||d.nickname||d.userName||d.username||d.phone||d.mobile))||'爱电影用户';
      return {loggedIn:true,nickname:String(nick),avatar:(d&&(d.avatar||d.headImg||d.avatarUrl))||'',subtitle:'已登录 · 高画质已解锁'};
    }catch(e){
      if(/尚未登录|未登录/.test(e.message||''))return {loggedIn:false};
      return {loggedIn:true,nickname:'爱电影用户',subtitle:'已登录'};
    }
  },
  filterPanel:filterPanel,
};
