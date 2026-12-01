// JRS football live provider — idj1 live protocol v1
// ESPN remains the only source of match facts. JRS supplies match candidates and playback only.
var INDEX_URL = "https://im-imgs-bucket.oss-accelerate.aliyuncs.com/index.js";
var PLAYER_BASES = ["https://play.sportsteam356.com","https://m.sportsteam53.com","http://play.sportsteam368.com","http://m.jw1104.com"];
var cache = { at: 0, items: [] };
var indexTask = null;
var lineCache = Object.create(null);
var MEDIA_HOSTS = ["ooo0ooo.top","rtmpcdn.com","www.rtmpcdn.com","spl.tiyucdn.com","hls.szsummer.cn","hlsz.yjjcfw.com","play.aarray.cn","pul-tenm.gkykp.com","71edge.com","njscwh.com","hztx2020.com"];

function clean(v) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim(); }
function log(m) { try { host.log("[JRS] " + String(m).slice(0, 900)); } catch (_) {} }
function request(url, referer) {
  return host.http.request({url:url,headers:{"User-Agent":"Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 Version/18.7 Mobile/15E148 Safari/604.1","Referer":referer || "https://im-imgs-bucket.oss-accelerate.aliyuncs.com/","Accept":"text/html,application/javascript,*/*","Accept-Language":"zh-CN,zh;q=0.9"},timeout:25000}).then(function(r){
    if (!r || r.status < 200 || r.status >= 300) throw new Error("HTTP " + (r ? r.status : 0) + " " + url);
    return String(r.body == null ? "" : r.body);
  });
}
function html(v) { return String(v || "").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&#(\d+);/g,function(_,n){return String.fromCharCode(+n);}); }
function decodeWrites(raw) {
  var out="", re=/document\.write\('([\s\S]*?)'\);/g, m;
  while ((m=re.exec(raw)) !== null) out += m[1].replace(/\\'/g,"'").replace(/\\"/g,'"').replace(/\\\\/g,"\\");
  return out;
}
function parseIndex(raw) {
  var source=decodeWrites(raw), blocks=source.match(/<ul class="item play[^"]*"[^>]*data-lid="[^"]+"[\s\S]*?<\/ul>/gi)||[], out=[];
  blocks.forEach(function(block){
    var lid=(/data-lid="([^"]+)"/i.exec(block)||[])[1]||"", parts=lid.split(",");
    if(parts.length<2 || parts[1]!=="1" || !/^\d+$/.test(parts[0])) return;
    var league=html((/<li class="lab_events"[^>]*>[\s\S]*?<span class="name">([^<]+)<\/span>/i.exec(block)||[])[1]||"").trim();
    var time=((/<li class="lab_time">([^<]+)<\/li>/i.exec(block)||[])[1]||"").trim();
    var home=html((/<li class="lab_team_home"[\s\S]*?<strong class="name">([^<]*)<\/strong>/i.exec(block)||[])[1]||"").trim();
    var away=html((/<li class="lab_team_away"[\s\S]*?<strong class="name">([^<]*)<\/strong>/i.exec(block)||[])[1]||"").trim();
    var steam=(/getPlayUrl\("line\d+",\s*"([A-Za-z0-9_-]+)"\)/i.exec(block)||[])[1]||"";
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
function sameTeam(a,b) { return sameTeamName(a,b); }

  var x=teamKey(a),y=teamKey(b);
  return !!x && !!y && (x===y || (x.length>=4 && y.indexOf(x)>=0) || (y.length>=4 && x.indexOf(y)>=0));
}
}
// 统一球队字典：展示和 88 看球赛事匹配共用同一份标准名称。
const TEAM_CHINESE_NAMES = {
  arsenal:'阿森纳',astonvilla:'阿斯顿维拉',bournemouth:'伯恩茅斯',brentford:'布伦特福德',
  brighton:'布莱顿',brightonandhovealbion:'布莱顿',burnley:'伯恩利',chelsea:'切尔西',
  crystalpalace:'水晶宫',everton:'埃弗顿',fulham:'富勒姆',leedsunited:'利兹联',
  liverpool:'利物浦',manchestercity:'曼城',manchesterunited:'曼联',
  newcastleunited:'纽卡斯尔联',nottinghamforest:'诺丁汉森林',sunderland:'桑德兰',
  tottenhamhotspur:'托特纳姆热刺',westhamunited:'西汉姆联',wolves:'狼队',
  wolverhamptonwanderers:'狼队',ipswichtown:'伊普斯维奇',leicestercity:'莱斯特城',
  barcelona:'巴塞罗那',realmadrid:'皇家马德里',atleticomadrid:'马德里竞技',elche:'埃尔切',
  girona:'赫罗纳',sevilla:'塞维利亚',valencia:'瓦伦西亚',villarreal:'比利亚雷亚尔',
  realbetis:'皇家贝蒂斯',athleticclub:'毕尔巴鄂竞技',realsociedad:'皇家社会',
  osasuna:'奥萨苏纳',celtavigo:'塞尔塔',getafe:'赫塔费',mallorca:'马略卡',
  espanyol:'西班牙人',alaves:'阿拉维斯',rayovallecano:'巴列卡诺',
  laspalmas:'拉斯帕尔马斯',valladolid:'巴拉多利德',leganes:'莱加内斯',
  bayernmunich:'拜仁慕尼黑',bayern:'拜仁慕尼黑',borussiadortmund:'多特蒙德',
  dortmund:'多特蒙德',rbleipzig:'莱比锡',bayerleverkusen:'勒沃库森',
  leverkusen:'勒沃库森',eintrachtfrankfurt:'法兰克福',stuttgart:'斯图加特',
  hoffenheim:'霍芬海姆',wolfsburg:'沃尔夫斯堡',freiburg:'弗赖堡',mainz:'美因茨',
  augsburg:'奥格斯堡',werderbremen:'云达不来梅',unionberlin:'柏林联合',
  borussiamonchengladbach:'门兴格拉德巴赫',schalke04:'沙尔克04',hamburg:'汉堡',
  juventus:'尤文图斯',inter:'国际米兰',intermilan:'国际米兰',milan:'AC米兰',
  acmilan:'AC米兰',napoli:'那不勒斯',roma:'罗马',lazio:'拉齐奥',
  atalanta:'亚特兰大',fiorentina:'佛罗伦萨',bologna:'博洛尼亚',torino:'都灵',
  udinese:'乌迪内斯',genoa:'热那亚',cagliari:'卡利亚里',lecce:'莱切',
  sassuolo:'萨索洛',parma:'帕尔马',como:'科莫',empoli:'恩波利',venezia:'威尼斯',
  parissaintgermain:'巴黎圣日耳曼',psg:'巴黎圣日耳曼',marseille:'马赛',
  lyon:'里昂',monaco:'摩纳哥',lille:'里尔',rennes:'雷恩',nice:'尼斯',
  lens:'朗斯',strasbourg:'斯特拉斯堡',toulouse:'图卢兹',nantes:'南特',
  reims:'兰斯',montpellier:'蒙彼利埃',brest:'布雷斯特',lorient:'洛里昂',
  saintetienne:'圣埃蒂安',ajax:'阿贾克斯',psv:'埃因霍温',psveindhoven:'埃因霍温',
  feyenoord:'费耶诺德',twente:'特温特',azalkmaar:'阿尔克马尔',
  benfica:'本菲卡',porto:'波尔图',sportingcp:'葡萄牙体育',
  celtic:'凯尔特人',rangers:'格拉斯哥流浪者',
  norwichcity:'诺维奇',middlesbrough:'米德尔斯堡',sheffieldunited:'谢菲尔德联',
  sheffieldwednesday:'谢菲尔德星期三',westbromwichalbion:'西布朗',
  stokecity:'斯托克城',blackburnrovers:'布莱克本',queensparkrangers:'女王公园巡游者',
  watford:'沃特福德',derbycounty:'德比郡',portsmouth:'朴茨茅斯',swansea:'斯旺西',
  cardiffcity:'卡迪夫城',bristolcity:'布里斯托尔城',millwall:'米尔沃尔',
  prestonnorthend:'普雷斯顿',oxfordunited:'牛津联',lutontown:'卢顿',
  coventrycity:'考文垂',hullcity:'赫尔城',
  intermiami:'迈阿密国际',losangelesfc:'洛杉矶FC',losangelesgalaxy:'洛杉矶银河',
  stlouiscity:'圣路易斯城',
  nagoyagrampus:'名古屋鲸八',avispafukuoka:'福冈黄蜂',
  seattlesounders:'西雅图海湾人',atlantaunited:'亚特兰大联',
  newyorkcityfc:'纽约城',newyorkredbulls:'纽约红牛'
};
const TEAM_MATCH_ALIASES = {
  'staderennais':'rennes','rennes':'rennes','雷恩':'rennes',
  'toulousefc':'toulouse','toulouse':'toulouse','图卢兹':'toulouse',
  '曼联':'manchesterunited','曼彻斯特联':'manchesterunited','manutd':'manchesterunited',
  '曼城':'manchestercity','曼彻斯特城':'manchestercity','mancity':'manchestercity',
  '利兹':'leedsunited','利兹联':'leedsunited','leeds':'leedsunited',
  '伊普斯维奇':'ipswichtown','伊普斯维奇镇':'ipswichtown','ipswich':'ipswichtown',
  '布莱顿霍夫阿尔比恩':'brighton','brightonhovealbion':'brighton',
  'brightonandhovealbion':'brighton',
  '纽卡斯尔':'newcastleunited','纽卡斯尔联':'newcastleunited','newcastle':'newcastleunited',
  '热刺':'tottenhamhotspur','托特纳姆热刺':'tottenhamhotspur','tottenham':'tottenhamhotspur',
  'spurs':'tottenhamhotspur','赫尔':'hullcity','赫尔城':'hullcity','hull':'hullcity',
  '诺丁汉森林':'nottinghamforest','nottmforest':'nottinghamforest',
  '巴黎':'parissaintgermain','国米':'inter','国际米兰':'inter','intermilan':'inter',
  'lafc':'losangelesfc','losangeles':'losangelesfc','losangelesfootballclub':'losangelesfc','洛杉矶':'losangelesfc',
  'stlcity':'stlouiscity','saintlouiscity':'stlouiscity','圣路易斯城':'stlouiscity',
  'ac米兰':'milan','acmilan':'milan','皇马':'realmadrid','巴萨':'barcelona',
  '马竞':'atleticomadrid','atleticodemadrid':'atleticomadrid','毕尔巴鄂':'athleticclub','狼队':'wolves',
  'wolverhamptonwanderers':'wolves','拜仁':'bayernmunich','多特':'borussiadortmund',
  '莱比锡红牛':'rbleipzig','葡萄牙体育':'sportingcp','迈阿密国际':'intermiami',
  '色格拉布鲁日':'cerclebrugge','cerclebruggeksv':'cerclebrugge',
  '梅赫伦':'mechelen','kvmechelen':'mechelen','mechelen':'mechelen',
  'machidazelvia':'machidazelvia','町田泽维亚':'machidazelvia','町田泽維亞':'machidazelvia','町田泽维亚队':'machidazelvia',
  'tokyoverdy1969':'tokyoverdy','tokyoverdy':'tokyoverdy','东京绿茵':'tokyoverdy','東京綠茵':'tokyoverdy','东京verdy':'tokyoverdy',
  '皇家安特卫普':'royalantwerp','royalantwerpfc':'royalantwerp',
  '圣吉罗斯联合':'unionsg','unionstgilloise':'unionsg'
};
// 常见 ESPN 英文简称、当地语言拼写及中文简称统一到同一球队键。
Object.assign(TEAM_MATCH_ALIASES, {
  manunited:'manchesterunited', manchesterutd:'manchesterunited',
  manchesterunitedfc:'manchesterunited', manchesterunitedfootballclub:'manchesterunited',
  mancity:'manchestercity', manchestercityfc:'manchestercity',
  newcastleutd:'newcastleunited', newcastleunitedfc:'newcastleunited',
  spursfc:'tottenhamhotspur', tottenhamhotspurfc:'tottenhamhotspur',
  westham:'westhamunited', westhamfc:'westhamunited',
  wolvesfc:'wolves', wolverhampton:'wolves',
  brightonhove:'brighton', brightonandhove:'brighton',
  nottingham:'nottinghamforest', forest:'nottinghamforest',
  psg:'parissaintgermain', parissg:'parissaintgermain', parisfc:'parisfc',
  intermilano:'inter', internazionale:'inter', fcinter:'inter',
  bayernmuenchen:'bayernmunich', bayernmunchen:'bayernmunich',
  bvb:'borussiadortmund',
  athleticbilbao:'athleticclub', athleticdebilbao:'athleticclub',
  atletico:'atleticomadrid',
  sportinglisbon:'sportingcp', sportingclubeportugal:'sportingcp',
  ajaxamsterdam:'ajax', afcajax:'ajax',
  nycfc:'newyorkcityfc', newyorkcity:'newyorkcityfc',
  nyredbulls:'newyorkredbulls', newyorkredbull:'newyorkredbulls',
  saintlouiscity:'stlouiscity',
  // Japanese J1 club names: ESPN English names ↔ 88 看球 Chinese display names.
  nagoyagrampus:'nagoyagrampus','nagoyagrampuseight':'nagoyagrampus',
  '名古屋鲸八':'nagoyagrampus','名古屋鲸鱼':'nagoyagrampus','名古屋鲸':'nagoyagrampus',
  avispafukuoka:'avispafukuoka','avispa':'avispafukuoka',
  machidazelvia:'machidazelvia', machida:'machidazelvia',
  tokyoverdy1969:'tokyoverdy', tokyoverdy:'tokyoverdy',
  '福冈黄蜂':'avispafukuoka','福岡黃蜂':'avispafukuoka'
});
// 成年男子国家队名称注册表：以国家/地区队为独立 canonical key。
// 不把女足、U 系列、奥运队名称折叠到成年男足；这些名称保留各自 token。
const NATIONAL_TEAM_CHINESE_NAMES = {
  afghanistan:'阿富汗',albania:'阿尔巴尼亚',algeria:'阿尔及利亚',americansamoa:'美属萨摩亚',
  andorra:'安道尔',angola:'安哥拉',anguilla:'安圭拉',antiguaandbarbuda:'安提瓜和巴布达',
  argentina:'阿根廷',armenia:'亚美尼亚',aruba:'阿鲁巴',australia:'澳大利亚',austria:'奥地利',
  azerbaijan:'阿塞拜疆',bahamas:'巴哈马',bahrain:'巴林',bangladesh:'孟加拉国',barbados:'巴巴多斯',
  belarus:'白俄罗斯',belgium:'比利时',belize:'伯利兹',benin:'贝宁',bermuda:'百慕大',bhutan:'不丹',
  bolivia:'玻利维亚',bonaire:'博奈尔',bosniaandherzegovina:'波黑',botswana:'博茨瓦纳',brazil:'巴西',
  britishvirginislands:'英属维尔京群岛',brunei:'文莱',bulgaria:'保加利亚',burkinafaso:'布基纳法索',
  burundi:'布隆迪',cambodia:'柬埔寨',cameroon:'喀麦隆',canada:'加拿大',capeverde:'佛得角',
  caymanislands:'开曼群岛',centralafricanrepublic:'中非',chad:'乍得',chile:'智利',china:'中国',
  chinesetaipei:'中国台北',colombia:'哥伦比亚',comoros:'科摩罗',congo:'刚果',cookislands:'库克群岛',
  costarica:'哥斯达黎加',croatia:'克罗地亚',cuba:'古巴',curacao:'库拉索',cyprus:'塞浦路斯',
  czechia:'捷克',czechrepublic:'捷克',denmark:'丹麦',djibouti:'吉布提',dominica:'多米尼克',
  dominicanrepublic:'多米尼加',drcongo:'刚果民主共和国',ecuador:'厄瓜多尔',egypt:'埃及',
  elsalvador:'萨尔瓦多',england:'英格兰',equatorialguinea:'赤道几内亚',eritrea:'厄立特里亚',
  estonia:'爱沙尼亚',eswatini:'斯威士兰',ethiopia:'埃塞俄比亚',faroeislands:'法罗群岛',
  fiji:'斐济',finland:'芬兰',france:'法国',frenchguiana:'法属圭亚那',gabon:'加蓬',gambia:'冈比亚',
  georgia:'格鲁吉亚',germany:'德国',ghana:'加纳',gibraltar:'直布罗陀',greece:'希腊',grenada:'格林纳达',
  guadeloupe:'瓜德罗普',guam:'关岛',guatemala:'危地马拉',guinea:'几内亚',guineabissau:'几内亚比绍',
  guyana:'圭亚那',haiti:'海地',honduras:'洪都拉斯',hongkong:'中国香港',hungary:'匈牙利',
  iceland:'冰岛',india:'印度',indonesia:'印度尼西亚',iran:'伊朗',iraq:'伊拉克',ireland:'爱尔兰',
  israel:'以色列',italy:'意大利',ivorycoast:'科特迪瓦',jamaica:'牙买加',japan:'日本',jordan:'约旦',
  kazakhstan:'哈萨克斯坦',kenya:'肯尼亚',kosovo:'科索沃',kuwait:'科威特',kyrgyzstan:'吉尔吉斯斯坦',
  laos:'老挝',latvia:'拉脱维亚',lebanon:'黎巴嫩',lesotho:'莱索托',liberia:'利比里亚',libya:'利比亚',
  liechtenstein:'列支敦士登',lithuania:'立陶宛',luxembourg:'卢森堡',macau:'中国澳门',madagascar:'马达加斯加',
  malawi:'马拉维',malaysia:'马来西亚',maldives:'马尔代夫',mali:'马里',malta:'马耳他',
  martinique:'马提尼克',mauritania:'毛里塔尼亚',mauritius:'毛里求斯',mexico:'墨西哥',moldova:'摩尔多瓦',
  mongolia:'蒙古',montenegro:'黑山',montserrat:'蒙特塞拉特',morocco:'摩洛哥',mozambique:'莫桑比克',
  myanmar:'缅甸',namibia:'纳米比亚',nepal:'尼泊尔',netherlands:'荷兰',newcaledonia:'新喀里多尼亚',
  newzealand:'新西兰',nicaragua:'尼加拉瓜',niger:'尼日尔',nigeria:'尼日利亚',northkorea:'朝鲜',
  northmacedonia:'北马其顿',northernireland:'北爱尔兰',norway:'挪威',oman:'阿曼',pakistan:'巴基斯坦',
  palestine:'巴勒斯坦',panama:'巴拿马',papuanewguinea:'巴布亚新几内亚',paraguay:'巴拉圭',
  peru:'秘鲁',philippines:'菲律宾',poland:'波兰',portugal:'葡萄牙',puertorico:'波多黎各',
  qatar:'卡塔尔',romania:'罗马尼亚',russia:'俄罗斯',rwanda:'卢旺达',samoa:'萨摩亚',
  sanmarino:'圣马力诺',saotomeandprincipe:'圣多美和普林西比',saudiarabia:'沙特阿拉伯',
  scotland:'苏格兰',senegal:'塞内加尔',serbia:'塞尔维亚',seychelles:'塞舌尔',sierraleone:'塞拉利昂',
  singapore:'新加坡',sintmaarten:'荷属圣马丁',slovakia:'斯洛伐克',slovenia:'斯洛文尼亚',
  solomonislands:'所罗门群岛',somalia:'索马里',southafrica:'南非',southkorea:'韩国',
  southsudan:'南苏丹',spain:'西班牙',srilanka:'斯里兰卡',stkittsandnevis:'圣基茨和尼维斯',
  stlucia:'圣卢西亚',stvincentandthegrenadines:'圣文森特和格林纳丁斯',sudan:'苏丹',
  suriname:'苏里南',sweden:'瑞典',switzerland:'瑞士',syria:'叙利亚',tahiti:'塔希提',
  tajikistan:'塔吉克斯坦',tanzania:'坦桑尼亚',thailand:'泰国',timorleste:'东帝汶',togo:'多哥',
  tonga:'汤加',trinidadandtobago:'特立尼达和多巴哥',tunisia:'突尼斯',turkey:'土耳其',
  turkmenistan:'土库曼斯坦',turksandcaicos:'特克斯和凯科斯群岛',uganda:'乌干达',
  ukraine:'乌克兰',unitedarabemirates:'阿联酋',unitedstates:'美国',uruguay:'乌拉圭',
  usvirginislands:'美属维尔京群岛',uzbekistan:'乌兹别克斯坦',vanuatu:'瓦努阿图',
  venezuela:'委内瑞拉',vietnam:'越南',wales:'威尔士',yemen:'也门',zambia:'赞比亚',zimbabwe:'津巴布韦'
};
Object.assign(TEAM_CHINESE_NAMES, NATIONAL_TEAM_CHINESE_NAMES);
// 中超俱乐部名称同时用于标准化匹配与赛事卡片中文展示。
Object.assign(TEAM_CHINESE_NAMES, {
  shanghaiport:'上海海港',shanghaishenhua:'上海申花',shandongtaishan:'山东泰山',
  chengdurongcheng:'成都蓉城',beijingguoan:'北京国安',tianjinjinmentiger:'天津津门虎',
  zhejiangfc:'浙江队',henanfc:'河南队',qingdaohainiu:'青岛海牛',
  qingdaowestcoast:'青岛西海岸',yunnanyukun:'云南玉昆',dalianyingbo:'大连英博',
  chongqingtonglianglong:'重庆铜梁龙',shenzhenpengcity:'深圳新鹏城',
  wuhantownsthree:'武汉三镇',meizhouhakka:'梅州客家'
});
Object.assign(TEAM_MATCH_ALIASES, {
  '阿根廷':'argentina','巴西':'brazil','英格兰':'england','法国':'france','德国':'germany',
  '西班牙':'spain','葡萄牙':'portugal','意大利':'italy','荷兰':'netherlands','比利时':'belgium',
  '日本':'japan','韩国':'southkorea','南韩':'southkorea','朝鲜':'northkorea','中国':'china',
  '中国国家队':'china','中国男足':'china','国足':'china','中国队':'china','chinapr':'china','prchina':'china','chinafootballteam':'china','中国台北':'chinesetaipei',
  '中国香港':'hongkong','中国澳门':'macau','美国':'unitedstates','美国队':'unitedstates',
  'usa':'unitedstates','usmnt':'unitedstates','unitedstatesmnt':'unitedstates',
  '韩国队':'southkorea','korearepublic':'southkorea','republicofkorea':'southkorea',
  'iran':'iran','ir':'iran','iriran':'iran','koreadpr':'northkorea','koreademocraticpeoplesrepublic':'northkorea','congodr':'drcongo','democraticrepublicofcongo':'drcongo','cotedivoire':'ivorycoast',cotedivoire:'ivorycoast',
  'drcongo':'drcongo','congodemocraticrepublic':'drcongo','congokinshasa':'drcongo',
  'congobrazzaville':'congo','uae':'unitedarabemirates','unitedarabemirates':'unitedarabemirates',
  'turkiye':'turkey','czechrepublic':'czechia','ivorycoast':'ivorycoast',
  'republicofireland':'ireland','irelandrepublic':'ireland','northernireland':'northernireland',
  'bosnia':'bosniaandherzegovina','bosniaherzegovina':'bosniaandherzegovina',
  'capeverdeislands':'capeverde','cabo verde':'capeverde','curacao':'curacao',
  'fyrom':'northmacedonia','macedonia':'northmacedonia','swaziland':'eswatini',
  'burma':'myanmar','easttimor':'timorleste','holland':'netherlands',
  'scotland':'scotland','wales':'wales','eng':'england','arg':'argentina','bra':'brazil',
  'fra':'france','ger':'germany','esp':'spain','ita':'italy','por':'portugal','ned':'netherlands',
  'bel':'belgium','jpn':'japan','kor':'southkorea','chn':'china','usa':'unitedstates',
  // 2026 中超常见 ESPN/88 名称写法。
  '上海海港':'shanghaiport','上海上港':'shanghaiport','shanghaiport':'shanghaiport',
  '上海申花':'shanghaishenhua','shanghaishenhua':'shanghaishenhua',
  '山东泰山':'shandongtaishan','shandongtaishan':'shandongtaishan',
  '成都蓉城':'chengdurongcheng','chengdurongcheng':'chengdurongcheng',
  '北京国安':'beijingguoan','beijingguoan':'beijingguoan',
  '天津津门虎':'tianjinjinmentiger','tianjinjinmentiger':'tianjinjinmentiger',
  '浙江队':'zhejiangfc','浙江':'zhejiangfc','zhejiang':'zhejiangfc','zhejiangfc':'zhejiangfc',
  '河南队':'henanfc','河南':'henanfc','henan':'henanfc','henanfc':'henanfc',
  '青岛海牛':'qingdaohainiu','qingdaohainiu':'qingdaohainiu',
  '青岛西海岸':'qingdaowestcoast','qingdaowestcoast':'qingdaowestcoast',
  '云南玉昆':'yunnanyukun','yunnanyukun':'yunnanyukun',
  '大连英博':'dalianyingbo','dalianyingbo':'dalianyingbo',
  '重庆铜梁龙':'chongqingtonglianglong','chongqingtonglianglong':'chongqingtonglianglong',
  '深圳新鹏城':'shenzhenpengcity','深圳鹏城':'shenzhenpengcity','shenzhenpengcity':'shenzhenpengcity',
  '武汉三镇':'wuhantownsthree','wuhantownsthree':'wuhantownsthree',
  '梅州客家':'meizhouhakka','meizhouhakka':'meizhouhakka'
});
// 2026/27 五大联赛升降级与新增一线队补全；保留历史常见队名以兼容跨赛季赛程。
Object.assign(TEAM_CHINESE_NAMES, {
  coventrycity:'考文垂',levante:'莱万特',malaga:'马拉加',racingsantander:'桑坦德竞技',
  deportivolacoruna:'拉科鲁尼亚',frosinone:'弗罗西诺内',monza:'蒙扎',venezia:'威尼斯',
  fckoln:'科隆',koln:'科隆',elversberg:'埃尔弗斯贝格',paderborn:'帕德博恩',
  angers:'昂热',auxerre:'欧塞尔',lehavre:'勒阿弗尔',lemans:'勒芒',
  parisfc:'巴黎FC',troyes:'特鲁瓦',parisfootballclub:'巴黎FC',
  liaoningtieren:'辽宁铁人'
});
Object.assign(TEAM_MATCH_ALIASES, {
  '考文垂':'coventrycity','coventry':'coventrycity','coventrycityfc':'coventrycity',
  '莱万特':'levante','levanteud':'levante',
  '马拉加':'malaga','malagacf':'malaga',
  '桑坦德竞技':'racingsantander','racingsantander':'racingsantander',
  '拉科鲁尼亚':'deportivolacoruna','deportivodelacoruna':'deportivolacoruna','deportivo':'deportivolacoruna',
  '弗罗西诺内':'frosinone','frosinonecalcio':'frosinone',
  '蒙扎':'monza','acmonza':'monza',
  '威尼斯':'venezia','veneziafc':'venezia',
  '科隆':'koln','fckoln':'koln','1fckoln':'koln','1koln':'koln','cologne':'koln',
  '埃尔弗斯贝格':'elversberg','svelversberg':'elversberg',
  'tsghoffenheim':'hoffenheim','bayer04leverkusen':'bayerleverkusen','sportfreiburg':'freiburg',
  'hamburger':'hamburg','1fsvmainz05':'mainz','fsvmainz05':'mainz','1unionberlin':'unionberlin',
  'stadebrestois29':'brest','losclille':'lille','olympiquelyonnais':'lyon',
  'olympiquedemarseille':'marseille','ogcnice':'nice','asmonaco':'monaco',
  'strasbourgalace':'strasbourg','stadrennais':'rennes',
  '帕德博恩':'paderborn','scpaderborn':'paderborn','paderborn07':'paderborn',
  '昂热':'angers','angerssco':'angers',
  '欧塞尔':'auxerre','ajauxerre':'auxerre',
  '勒阿弗尔':'lehavre','lehavreac':'lehavre',
  '勒芒':'lemans','lemansfc':'lemans',
  '巴黎FC':'parisfc','parisfootballclub':'parisfc',
  '特鲁瓦':'troyes','estactroyes':'troyes',
  '巴黎FC':'parisfc','parisfootballclub':'parisfc',
  '辽宁铁人':'liaoningtieren','liaoning':'liaoningtieren','liaoningtierenfc':'liaoningtieren'
});
const TEAM_CHINESE_TO_KEY = Object.create(null);
Object.keys(TEAM_CHINESE_NAMES).forEach(function (key) {
  const chinese = TEAM_CHINESE_NAMES[key];
  if (chinese && !TEAM_CHINESE_TO_KEY[chinese]) TEAM_CHINESE_TO_KEY[chinese] = key;
});
function normalizedTeamToken(value) {
  const raw = clean(value).toLowerCase();
  // Paris FC 与巴黎圣日耳曼是两家俱乐部；不要因 FC 后缀清理而合并。
  if (/^paris\s+(?:fc|football\s+club)$/.test(raw) || /^巴黎\s*fc$/.test(raw)) return 'parisfc';
  if (raw.normalize) return raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, 'and')
    .replace(/\b(kvc|ksv|kv|sv|fk|bk|sk|nk|rc|krc|fc|cf|afc|sc|club|football|soccer|the)\b/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
  return raw.replace(/\b(kvc|ksv|kv|sv|fk|bk|sk|nk|rc|krc|fc|cf|afc|sc)\b/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}
// 2026/27 ESPN 五大联赛球队名 ↔ JRS 常见中文队名对照。
// canonical key 与 TEAM_CHINESE_NAMES 保持一致；仅登记明确的全称/别名，不做模糊包含匹配。
// ESPN 名称来源：eng.1 / esp.1 / ita.1 / ger.1 / fra.1；JRS 名称按站源赛程常见中文写法归一。
const FIVE_LEAGUE_TEAM_NAME_ALIASES = {
  // Premier League
  arsenal: ['Arsenal', '阿森纳'],
  astonvilla: ['Aston Villa', '阿斯顿维拉'],
  bournemouth: ['AFC Bournemouth', 'Bournemouth', '伯恩茅斯'],
  brentford: ['Brentford', '布伦特福德'],
  brighton: ['Brighton & Hove Albion', 'Brighton and Hove Albion', '布莱顿', '布莱顿霍夫阿尔比恩'],
  chelsea: ['Chelsea', '切尔西'],
  coventrycity: ['Coventry City', 'Coventry', '考文垂'],
  crystalpalace: ['Crystal Palace', '水晶宫'],
  everton: ['Everton', '埃弗顿'],
  fulham: ['Fulham', '富勒姆'],
  hullcity: ['Hull City', 'Hull', '赫尔城'],
  ipswichtown: ['Ipswich Town', 'Ipswich', '伊普斯维奇', '伊普斯维奇镇'],
  leedsunited: ['Leeds United', 'Leeds', '利兹', '利兹联'],
  liverpool: ['Liverpool', '利物浦'],
  manchestercity: ['Manchester City', 'Man City', 'Man. City', 'MCI', '曼城', '曼彻斯特城'],
  manchesterunited: ['Manchester United', 'Man United', 'Man Utd', '曼联', '曼彻斯特联'],
  newcastleunited: ['Newcastle United', 'Newcastle', 'Newcastle Utd', '纽卡斯尔', '纽卡斯尔联'],
  nottinghamforest: ['Nottingham Forest', 'Nottm Forest', 'Forest', '诺丁汉森林', '森林'],
  sunderland: ['Sunderland', '桑德兰'],
  tottenhamhotspur: ['Tottenham Hotspur', 'Tottenham', 'Spurs', '热刺', '托特纳姆热刺'],

  // La Liga
  alaves: ['Deportivo Alaves', 'Deportivo Alavés', 'Alaves', 'Alavés', '阿拉维斯'],
  athleticclub: ['Athletic Club', 'Athletic Bilbao', 'Athletic de Bilbao', '毕尔巴鄂', '毕尔巴鄂竞技'],
  atleticomadrid: ['Atletico Madrid', 'Atlético Madrid', 'Atletico de Madrid', 'Atlético de Madrid', '马竞', '马德里竞技'],
  osasuna: ['CA Osasuna', 'Osasuna', '奥萨苏纳'],
  celtavigo: ['Celta', 'Celta Vigo', 'RC Celta', '塞尔塔', '维戈塞尔塔'],
  elche: ['Elche CF', 'Elche', '埃尔切'],
  barcelona: ['FC Barcelona', 'Barcelona', 'Barça', '巴萨', '巴塞罗那'],
  getafe: ['Getafe CF', 'Getafe', '赫塔费', '赫塔菲'],
  levante: ['Levante UD', 'Levante', '莱万特'],
  malaga: ['Malaga CF', 'Málaga CF', 'Malaga', 'Málaga', '马拉加'],
  racingsantander: ['Racing Santander', 'Real Racing Club', 'R. Racing Club', '桑坦德竞技', '桑坦德'],
  rayovallecano: ['Rayo Vallecano', '巴列卡诺'],
  deportivolacoruna: ['Deportivo', 'Deportivo La Coruna', 'Deportivo La Coruña', 'Deportivo de La Coruna', 'RC Deportivo', '拉科鲁尼亚'],
  espanyol: ['RCD Espanyol', 'RCD Espanyol de Barcelona', 'Espanyol', '西班牙人'],
  realbetis: ['Real Betis', 'Betis', '皇家贝蒂斯', '贝蒂斯'],
  realmadrid: ['Real Madrid', '皇马', '皇家马德里'],
  realsociedad: ['Real Sociedad', '皇家社会'],
  sevilla: ['Sevilla FC', 'Sevilla', '塞维利亚'],
  valencia: ['Valencia CF', 'Valencia', '瓦伦西亚'],
  villarreal: ['Villarreal CF', 'Villarreal', '比利亚雷亚尔'],

  // Serie A
  milan: ['AC Milan', 'Milan', 'AC米兰', '米兰'],
  roma: ['AS Roma', 'Roma', '罗马'],
  atalanta: ['Atalanta BC', 'Atalanta', '亚特兰大'],
  bologna: ['Bologna FC 1909', 'Bologna', '博洛尼亚'],
  cagliari: ['Cagliari Calcio', 'Cagliari', '卡利亚里'],
  como: ['Como 1907', 'Como', '科莫'],
  fiorentina: ['ACF Fiorentina', 'Fiorentina', '佛罗伦萨'],
  frosinone: ['Frosinone Calcio', 'Frosinone', '弗罗西诺内'],
  genoa: ['Genoa CFC', 'Genoa', '热那亚'],
  inter: ['Internazionale', 'Inter Milan', 'Inter Milano', 'FC Internazionale Milano', 'Inter', '国米', '国际米兰'],
  juventus: ['Juventus FC', 'Juventus', '尤文', '尤文图斯'],
  lazio: ['SS Lazio', 'Lazio', '拉齐奥'],
  lecce: ['US Lecce', 'Lecce', '莱切'],
  monza: ['AC Monza', 'Monza', '蒙扎'],
  napoli: ['SSC Napoli', 'Napoli', '那不勒斯'],
  parma: ['Parma Calcio 1913', 'Parma', '帕尔马'],
  sassuolo: ['US Sassuolo Calcio', 'Sassuolo', '萨索洛'],
  torino: ['Torino FC', 'Torino', '都灵'],
  udinese: ['Udinese Calcio', 'Udinese', '乌迪内斯'],
  venezia: ['Venezia FC', 'Venezia', '威尼斯'],

  // Bundesliga
  koln: ['1. FC Köln', '1 FC Koln', 'FC Köln', 'FC Koln', 'Cologne', '科隆'],
  hoffenheim: ['TSG Hoffenheim', 'Hoffenheim', '霍芬海姆'],
  bayerleverkusen: ['Bayer 04 Leverkusen', 'Bayer Leverkusen', 'Leverkusen', '勒沃库森'],
  bayernmunich: ['Bayern Munich', 'Bayern München', 'Bayern Muenchen', '拜仁', '拜仁慕尼黑'],
  borussiadortmund: ['Borussia Dortmund', 'Dortmund', 'BVB', '多特', '多特蒙德'],
  borussiamonchengladbach: ['Borussia Mönchengladbach', 'Borussia Monchengladbach', "Borussia M'gladbach", 'Gladbach', '门兴', '门兴格拉德巴赫'],
  eintrachtfrankfurt: ['Eintracht Frankfurt', 'Frankfurt', '法兰克福'],
  augsburg: ['FC Augsburg', 'Augsburg', '奥格斯堡'],
  schalke04: ['FC Schalke 04', 'Schalke 04', 'Schalke', '沙尔克04'],
  mainz: ['FSV Mainz 05', 'Mainz 05', 'Mainz', '美因茨', '美因茨05'],
  hamburg: ['Hamburger SV', 'Hamburg SV', 'Hamburg', '汉堡'],
  rbleipzig: ['RB Leipzig', 'Leipzig', '莱比锡', '莱比锡红牛'],
  freiburg: ['SC Freiburg', 'Freiburg', '弗赖堡'],
  paderborn: ['SC Paderborn 07', 'Paderborn 07', 'Paderborn', '帕德博恩'],
  elversberg: ['SV Elversberg', 'Elversberg', '埃尔弗斯贝格'],
  unionberlin: ['1. FC Union Berlin', 'Union Berlin', '柏林联合'],
  stuttgart: ['VfB Stuttgart', 'Stuttgart', '斯图加特'],
  werderbremen: ['Werder Bremen', 'Bremen', '云达不来梅'],

  // Ligue 1
  angers: ['Angers SCO', 'Angers', '昂热'],
  auxerre: ['AJ Auxerre', 'Auxerre', '欧塞尔'],
  troyes: ['ESTAC Troyes', 'Troyes', '特鲁瓦'],
  lehavre: ['Le Havre AC', 'Le Havre', '勒阿弗尔'],
  lemans: ['Le Mans FC', 'Le Mans', '勒芒'],
  lens: ['RC Lens', 'Lens', '朗斯'],
  lille: ['LOSC Lille', 'Lille OSC', 'Lille', '里尔'],
  lorient: ['FC Lorient', 'Lorient', '洛里昂'],
  lyon: ['Olympique Lyonnais', 'Lyon', '里昂'],
  marseille: ['Olympique de Marseille', 'Marseille', '马赛'],
  monaco: ['AS Monaco', 'Monaco', '摩纳哥'],
  nice: ['OGC Nice', 'Nice', '尼斯'],
  parisfc: ['Paris FC', '巴黎FC'],
  parissaintgermain: ['Paris Saint-Germain', 'Paris SG', 'PSG', '巴黎圣日耳曼', '大巴黎'],
  rennes: ['Stade Rennais', 'Rennes', '雷恩'],
  strasbourg: ['RC Strasbourg Alsace', 'Strasbourg Alsace', 'Strasbourg', '斯特拉斯堡'],
  toulouse: ['Toulouse FC', 'Toulouse', '图卢兹'],
  brest: ['Stade Brestois 29', 'Stade Brestois', 'Brest', '布雷斯特']
};
// 只写入无冲突或已有明确同义关系的别名；保留前面已有的人工高优先级映射。
Object.keys(FIVE_LEAGUE_TEAM_NAME_ALIASES).forEach(function (canonical) {
  FIVE_LEAGUE_TEAM_NAME_ALIASES[canonical].forEach(function (alias) {
    const token = normalizedTeamToken(alias);
    if (token && token !== canonical && !TEAM_MATCH_ALIASES[token]) {
      TEAM_MATCH_ALIASES[token] = canonical;
    }
  });
});

// 识别青年国家队年龄组。年龄组作为名称的一部分参与匹配，绝不折叠到成年队。
function teamAgeGroup(value) {
  const raw = clean(value);
  const match = /(?:^|[\s_-]+|(?<=[\u4e00-\u9fff]))(?:u|under)[\s_-]*(15|16|17|18|19|20|21|22|23)$/i.exec(raw);
  return match ? { age: match[1], base: raw.slice(0, match.index).trim() } : { age: '', base: raw };
}
function canonicalTeamBase(value) {
  const normalized = normalizedTeamToken(value);
  if (TEAM_MATCH_ALIASES[normalized]) return TEAM_MATCH_ALIASES[normalized];
  if (TEAM_CHINESE_TO_KEY[normalized]) return TEAM_CHINESE_TO_KEY[normalized];
  let chineseOnly = normalized;
  if (/^[a-z]+[\u4e00-\u9fff]/.test(chineseOnly)) chineseOnly = chineseOnly.replace(/^[a-z]+/, '');
  if (/[\u4e00-\u9fff][a-z]+$/.test(chineseOnly)) chineseOnly = chineseOnly.replace(/[a-z]+$/, '');
  if (chineseOnly && chineseOnly !== normalized) {
    return TEAM_MATCH_ALIASES[chineseOnly] || TEAM_CHINESE_TO_KEY[chineseOnly] || normalized;
  }
  return normalized;
}
function normalizeTeamName(value) {
  const group = teamAgeGroup(value);
  const base = canonicalTeamBase(group.base);
  return base ? base + (group.age ? 'u' + group.age : '') : '';
}
function sameTeamName(a, b) {
  const x = normalizeTeamName(a), y = normalizeTeamName(b);
  return !!x && !!y && x === y;
}
function teamChineseName(value) {
  const raw = clean(value);
  if (!raw) return '';
  const group = teamAgeGroup(raw);
  const base = group.base;
  const key = canonicalTeamBase(base);
  const chinese = TEAM_CHINESE_NAMES[key];
  if (chinese) return chinese + (group.age ? 'U' + group.age : '');
  if (/[\u4e00-\u9fff]/.test(base)) return base + (group.age ? 'U' + group.age : '');
  return raw;
}

function minutes(v) { var m=/^(\d{1,2}):(\d{2})$/.exec(clean(v)); return m ? +m[1]*60 + +m[2] : null; }
function dateParts(v) { var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(clean(v)); return m ? {year:+m[1],month:+m[2],day:+m[3]} : null; }
function scoreCandidate(espn, src) {
  var h=sameTeam(espn.home && espn.home.name,src.home), a=sameTeam(espn.away && espn.away.name,src.away);
  var hr=sameTeam(espn.home && espn.home.name,src.away), ar=sameTeam(espn.away && espn.away.name,src.home);
  var teams=(h&&a)||(hr&&ar) ? 100 : (h||a||hr||ar ? 48 : 0);
  var d=dateParts(espn.date || espn.matchDate), slot=/^(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})$/.exec(clean(src.dateTime));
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
  if(best.score<24 || (second && best.score-second.score<18)) {
    log("匹配拒绝 "+JSON.stringify({count:ranked.length,top:best.score,second:second?second.score:null}));
    return {matched:false,reason:"ambiguous-or-weak",candidateCount:ranked.length};
  }
  if(second && best.team<48 && best.score-second.score<30) return {matched:false,reason:"date-time-collision"};
  return {matched:true,eventId:String(best.source.id),confidence:best.score};
}
function playerHosts() { return PLAYER_BASES.map(function(u){return u.replace(/^https?:\/\//,"").split("/")[0];}); }
function parseChannels(page) {
  var out=[], re=/data-play\s*=\s*(['"])(\/play\/[^'"]+)\1[^>]*>[\s\S]*?<strong[^>]*>([^<]*)<\/strong>/gi,m;
  while((m=re.exec(page))!==null){
    var p=m[2].replace(/&amp;/g,"&"), t=/^\/play\/(wen|pao|mgxl|wlive)\/?\?id=([A-Za-z0-9_-]{1,128})/i.exec(p);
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
  var a="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",s=String(value||"").replace(/-/g,"+").replace(/_/g,"/").replace(/\s/g,"");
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
  var out=[];for(var q=0;q<v.length;q++){var w=v[q];out.push(w&255,w>>>8&255,w>>>16&255,w>>>24&255);}return utf8(out).replace(/\0+$/g,"").trim();
}
function mediaAllowed(url) {
  var raw=clean(url),m=/^https:\/\/([^/:?#]+)/i.exec(raw);
  if(!m || !/\.m3u8(?:[?#]|$)/i.test(raw)) return false;
  var h=m[1].toLowerCase();
  return MEDIA_HOSTS.some(function(x){return h===x||h.endsWith("."+x);});
}
async function resolve(args) {
  var key=String(args.eventId), meta=lineCache[key], channel=String(args.channelId||"").split("|");
  if(!meta || channel.length<3) {var lines=await getChannels({eventId:key});meta=lineCache[key];}
  if(!meta) throw new Error("JRS 赛事线路已失效，请刷新");
  var path=decodeURIComponent(channel[2]), host=meta.base, page=await request(host+path,host+"/");
  var encoded=(/encodedStr\s*=\s*(['"])([A-Za-z0-9+/_=-]{24,})\1/i.exec(page)||[])[2];
  if(!encoded) throw new Error("播放器页面未找到 encodedStr");
  var decoded=xxtea(encoded), media="";
  try { var obj=JSON.parse(decoded);if(obj&&typeof obj.url==="string")media=obj.url; } catch(_){}
  if(!media){var urls=decoded.replace(/\\\//g,"/").match(/https?:\/\/[^"'\s<>]+/ig)||[];for(var i=0;i<urls.length;i++)if(/\.m3u8(?:[?#]|$)/i.test(urls[i])){media=urls[i];break;}}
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
