// 足球直播 · 88看球公开赛事页接入
// 只解析公开赛事信息与线路清单；不执行第三方脚本、不代理媒体、不绕过访问控制。
const ORIGIN = 'https://www.88kanqiu.cx';

// User-facing copy is owned by this plugin and can be changed through a plugin update.
const LIVE_MESSAGES = Object.freeze({
  no_match: '暂无直播线路可用',
  no_channels: '暂无直播线路可用',
  network_error: '线路源连接失败，请稍后重试',
  parse_failed: '线路解析失败，请尝试其他线路',
  expired: '播放地址已失效，请刷新线路',
  timeout: '线路加载超时，请重试'
});
function liveMessages() { return Object.assign({}, LIVE_MESSAGES); }
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.7 Mobile/15E148 Safari/604.1';
// BEGIN GENERATED FOOTBALL LEAGUE DATA — edit data/football-leagues-zh.json instead.
const FOOTBALL_LEAGUE_CONFIG = {"schemaVersion":1,"leagues":{"eng.1":{"name":"英超","abbreviation":"英超","region":"欧洲","aliases":["englishpremierleague","premierleague","英超","英格兰超级联赛","英格兰足球超级联赛"]},"eng.2":{"name":"英冠","abbreviation":"英冠","region":"欧洲","aliases":["championship","英冠"]},"eng.3":{"name":"英甲","abbreviation":"英甲","region":"欧洲","aliases":["leagueone","英甲"]},"eng.4":{"name":"英乙","abbreviation":"英乙","region":"欧洲","aliases":[]},"esp.1":{"name":"西甲","abbreviation":"西甲","region":"欧洲","aliases":["laliga","spanishlaliga","西甲","西班牙甲级联赛","西班牙足球甲级联赛"]},"esp.2":{"name":"西乙","abbreviation":"西乙","region":"欧洲","aliases":["segundadivision","西乙"]},"ger.1":{"name":"德甲","abbreviation":"德甲","region":"欧洲","aliases":["bundesliga","德甲","德国甲级联赛"]},"ger.2":{"name":"德乙","abbreviation":"德乙","region":"欧洲","aliases":["2bundesliga","德乙"]},"ita.1":{"name":"意甲","abbreviation":"意甲","region":"欧洲","aliases":["seriea","意甲","意大利甲级联赛"]},"ita.2":{"name":"意乙","abbreviation":"意乙","region":"欧洲","aliases":["意乙","serieb"]},"fra.1":{"name":"法甲","abbreviation":"法甲","region":"欧洲","aliases":["ligue1","法甲","法国甲级联赛"]},"fra.2":{"name":"法乙","abbreviation":"法乙","region":"欧洲","aliases":["ligue2","法乙"]},"ned.1":{"name":"荷甲","abbreviation":"荷甲","region":"欧洲","aliases":["eredivisie","荷甲","荷兰甲级联赛"]},"ned.2":{"name":"荷乙","abbreviation":"荷乙","region":"欧洲","aliases":[]},"por.1":{"name":"葡超","abbreviation":"葡超","region":"欧洲","aliases":["primeiraliga","葡超","葡萄牙超级联赛"]},"por.2":{"name":"葡乙","abbreviation":"葡乙","region":"欧洲","aliases":[]},"sco.1":{"name":"苏超","abbreviation":"苏超","region":"欧洲","aliases":["scottishpremiership","premiership","苏格兰超","苏超","苏格兰超级联赛"]},"sco.2":{"name":"苏冠","abbreviation":"苏冠","region":"欧洲","aliases":[]},"tur.1":{"name":"土超","abbreviation":"土超","region":"欧洲","aliases":["土耳其超级联赛","土超","土耳其超","superlig"]},"tur.2":{"name":"土甲","abbreviation":"土甲","region":"欧洲","aliases":[]},"bel.1":{"name":"比甲","abbreviation":"比甲","region":"欧洲","aliases":["比甲","jupilerproleague","比利时甲级联赛"]},"bel.2":{"name":"比乙","abbreviation":"比乙","region":"欧洲","aliases":[]},"usa.1":{"name":"美职联","abbreviation":"美职联","region":"北美洲","aliases":["majorleaguesoccer","mls","美职联","美国职业足球大联盟","美职业"]},"chn.1":{"name":"中超","abbreviation":"中超","region":"亚洲","aliases":["中超","中国足球超级联赛"]},"jpn.1":{"name":"日职联","abbreviation":"日职联","region":"亚洲","aliases":["j1league","jleague","japanjleague","japanesejleague","japanj1league","j1leaguejapan","日职联","日职","日本职业足球甲级联赛","日本j联赛","j联赛","j1联赛","日本j1联赛","日本职业联赛","日本J联赛","J联赛","J1联赛","J1 League","Japanese J League"]},"jpn.2":{"name":"日职乙","abbreviation":"日职乙","region":"亚洲","aliases":["日职乙","j2league"]},"kor.1":{"name":"韩K联","abbreviation":"韩K联","region":"亚洲","aliases":["韩k联","kleague1"]},"aus.1":{"name":"澳超","abbreviation":"澳超","region":"大洋洲","aliases":["澳超","aleague"]},"bra.1":{"name":"巴甲","abbreviation":"巴甲","region":"南美洲","aliases":["巴甲"]},"bra.2":{"name":"巴乙","abbreviation":"巴乙","region":"南美洲","aliases":[]},"arg.1":{"name":"阿甲","abbreviation":"阿甲","region":"南美洲","aliases":["阿职联","ligaprofesionalargentina","阿甲"]},"arg.2":{"name":"阿乙","abbreviation":"阿乙","region":"南美洲","aliases":[]},"mex.1":{"name":"墨超","abbreviation":"墨超","region":"北美洲","aliases":["ligamx","墨超"]},"ksa.1":{"name":"沙特联","abbreviation":"沙特联","region":"亚洲","aliases":["proleague","沙特联","沙特职业联赛"]},"nor.1":{"name":"挪超","abbreviation":"挪超","region":"欧洲","aliases":["eliteserien","挪超"]},"swe.1":{"name":"瑞典超","abbreviation":"瑞典超","region":"欧洲","aliases":["allsvenskan","瑞典超"]},"aut.1":{"name":"奥超","abbreviation":"奥超","region":"欧洲","aliases":["奥地利甲","奥超","奥甲","奥地利超级联赛"]},"sui.1":{"name":"瑞士超","abbreviation":"瑞士超","region":"欧洲","aliases":["superleague","瑞士超"]},"gre.1":{"name":"希腊超","abbreviation":"希腊超","region":"欧洲","aliases":["希腊超","superleague1"]},"cze.1":{"name":"捷甲","abbreviation":"捷甲","region":"欧洲","aliases":["捷甲","czechliga"]},"den.1":{"name":"丹超","abbreviation":"丹超","region":"欧洲","aliases":[]},"pol.1":{"name":"波甲","abbreviation":"波甲","region":"欧洲","aliases":[]},"rou.1":{"name":"罗甲","abbreviation":"罗甲","region":"欧洲","aliases":[]},"rus.1":{"name":"俄超","abbreviation":"俄超","region":"欧洲","aliases":[]},"ukr.1":{"name":"乌超","abbreviation":"乌超","region":"欧洲","aliases":[]},"isr.1":{"name":"以超","abbreviation":"以超","region":"欧洲","aliases":[]},"cro.1":{"name":"克甲","abbreviation":"克甲","region":"欧洲","aliases":[]},"srb.1":{"name":"塞超","abbreviation":"塞超","region":"欧洲","aliases":[]},"bul.1":{"name":"保甲","abbreviation":"保甲","region":"欧洲","aliases":[]},"hun.1":{"name":"匈甲","abbreviation":"匈甲","region":"欧洲","aliases":[]},"svk.1":{"name":"斯洛伐克超","abbreviation":"斯洛伐克超","region":"欧洲","aliases":[]},"svn.1":{"name":"斯洛文尼亚超","abbreviation":"斯洛文尼亚超","region":"欧洲","aliases":[]},"cyp.1":{"name":"塞浦路斯甲","abbreviation":"塞浦路斯甲","region":"欧洲","aliases":[]},"fin.1":{"name":"芬超","abbreviation":"芬超","region":"欧洲","aliases":[]},"isl.1":{"name":"冰岛超","abbreviation":"冰岛超","region":"欧洲","aliases":[]},"irl.1":{"name":"爱超","abbreviation":"爱超","region":"欧洲","aliases":[]},"wal.1":{"name":"威尔士超","abbreviation":"威尔士超","region":"欧洲","aliases":[]},"nir.1":{"name":"北爱尔兰超","abbreviation":"北爱尔兰超","region":"欧洲","aliases":[]},"col.1":{"name":"哥伦甲","abbreviation":"哥伦甲","region":"南美洲","aliases":[]},"chi.1":{"name":"智甲","abbreviation":"智甲","region":"南美洲","aliases":[]},"per.1":{"name":"秘鲁甲","abbreviation":"秘鲁甲","region":"南美洲","aliases":[]},"uru.1":{"name":"乌拉圭甲","abbreviation":"乌拉圭甲","region":"南美洲","aliases":[]},"ecu.1":{"name":"厄瓜多尔甲","abbreviation":"厄瓜多尔甲","region":"南美洲","aliases":[]},"par.1":{"name":"巴拉圭甲","abbreviation":"巴拉圭甲","region":"南美洲","aliases":[]},"ven.1":{"name":"委内瑞拉甲","abbreviation":"委内瑞拉甲","region":"南美洲","aliases":[]},"bol.1":{"name":"玻利维亚甲","abbreviation":"玻利维亚甲","region":"南美洲","aliases":[]},"crc.1":{"name":"哥斯达黎加甲","abbreviation":"哥斯达黎加甲","region":"北美洲","aliases":[]},"hon.1":{"name":"洪都拉斯甲","abbreviation":"洪都拉斯甲","region":"北美洲","aliases":[]},"gua.1":{"name":"危地马拉甲","abbreviation":"危地马拉甲","region":"北美洲","aliases":[]},"slv.1":{"name":"萨尔瓦多甲","abbreviation":"萨尔瓦多甲","region":"北美洲","aliases":[]},"pan.1":{"name":"巴拿马甲","abbreviation":"巴拿马甲","region":"北美洲","aliases":[]},"jam.1":{"name":"牙买加超","abbreviation":"牙买加超","region":"北美洲","aliases":[]},"can.1":{"name":"加拿大超","abbreviation":"加拿大超","region":"北美洲","aliases":[]},"idn.1":{"name":"印尼超","abbreviation":"印尼超","region":"亚洲","aliases":[]},"tha.1":{"name":"泰超","abbreviation":"泰超","region":"亚洲","aliases":[]},"vnm.1":{"name":"越南超","abbreviation":"越南超","region":"亚洲","aliases":[]},"mys.1":{"name":"马来超","abbreviation":"马来超","region":"亚洲","aliases":[]},"sgp.1":{"name":"新加坡超","abbreviation":"新加坡超","region":"亚洲","aliases":[]},"hkg.1":{"name":"港超","abbreviation":"港超","region":"亚洲","aliases":[]},"ind.1":{"name":"印度超","abbreviation":"印度超","region":"亚洲","aliases":[]},"uae.1":{"name":"阿联酋超","abbreviation":"阿联酋超","region":"亚洲","aliases":[]},"qat.1":{"name":"卡塔尔星联赛","abbreviation":"卡塔尔星联赛","region":"亚洲","aliases":[]},"irn.1":{"name":"伊朗超","abbreviation":"伊朗超","region":"亚洲","aliases":[]},"irq.1":{"name":"伊拉克超","abbreviation":"伊拉克超","region":"亚洲","aliases":[]},"jor.1":{"name":"约旦超","abbreviation":"约旦超","region":"亚洲","aliases":[]},"uzb.1":{"name":"乌兹别克超","abbreviation":"乌兹别克超","region":"亚洲","aliases":[]},"kaz.1":{"name":"哈萨克超","abbreviation":"哈萨克超","region":"欧洲","aliases":[]},"egy.1":{"name":"埃及超","abbreviation":"埃及超","region":"非洲","aliases":[]},"mar.1":{"name":"摩洛哥甲","abbreviation":"摩洛哥甲","region":"非洲","aliases":[]},"tun.1":{"name":"突尼斯甲","abbreviation":"突尼斯甲","region":"非洲","aliases":[]},"alg.1":{"name":"阿尔及利亚甲","abbreviation":"阿尔及利亚甲","region":"非洲","aliases":[]},"rsa.1":{"name":"南非超","abbreviation":"南非超","region":"非洲","aliases":[]},"nga.1":{"name":"尼日利亚超","abbreviation":"尼日利亚超","region":"非洲","aliases":[]},"gha.1":{"name":"加纳超","abbreviation":"加纳超","region":"非洲","aliases":[]},"ken.1":{"name":"肯尼亚超","abbreviation":"肯尼亚超","region":"非洲","aliases":[]},"uefa.champions":{"name":"欧冠","abbreviation":"欧冠","region":"洲际赛事 / 国家队","aliases":["uefachampionsleague","championsleague","欧冠","欧洲冠军联赛","欧冠杯"]},"uefa.europa":{"name":"欧联杯","abbreviation":"欧联杯","region":"洲际赛事 / 国家队","aliases":["uefaeuropaleague","europaleague","欧联","欧洲联赛"]},"uefa.europa.conf":{"name":"欧协联","abbreviation":"欧协联","region":"洲际赛事 / 国家队","aliases":["uefaeuropaconferenceleague","uefaconferenceleague","欧协","欧洲协会联赛"]},"uefa.euro":{"name":"欧洲杯","abbreviation":"欧洲杯","region":"洲际赛事 / 国家队","aliases":["eurochampionship","欧洲杯"]},"uefa.nations":{"name":"欧国联","abbreviation":"欧国联","region":"洲际赛事 / 国家队","aliases":["欧国联","uefanationsleague"]},"fifa.world":{"name":"世界杯","abbreviation":"世界杯","region":"洲际赛事 / 国家队","aliases":["fifaworldcup","worldcup","世界杯"]},"fifa.world.u17":{"name":"U17世界杯","abbreviation":"U17世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.world.u20":{"name":"U20世界杯","abbreviation":"U20世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.wwc":{"name":"女足世界杯","abbreviation":"女足世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.wworld.u17":{"name":"女足U17世界杯","abbreviation":"女足U17世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.olympics":{"name":"奥运会足球","abbreviation":"奥运会足球","region":"洲际赛事 / 国家队","aliases":[]},"fifa.w.olympics":{"name":"奥运会女足","abbreviation":"奥运会女足","region":"洲际赛事 / 国家队","aliases":[]},"fifa.friendly":{"name":"国际友谊赛","abbreviation":"国际友谊赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.cwc":{"name":"世俱杯","abbreviation":"世俱杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.intercontinental.cup":{"name":"洲际杯","abbreviation":"洲际杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.worldq.uefa":{"name":"世预赛欧洲区","abbreviation":"世预赛欧洲区","region":"洲际赛事 / 国家队","aliases":[]},"fifa.worldq.conmebol":{"name":"世预赛南美区","abbreviation":"世预赛南美区","region":"洲际赛事 / 国家队","aliases":[]},"fifa.worldq.afc":{"name":"世预赛亚洲区","abbreviation":"世预赛亚洲区","region":"洲际赛事 / 国家队","aliases":[]},"fifa.worldq.caf":{"name":"世预赛非洲区","abbreviation":"世预赛非洲区","region":"洲际赛事 / 国家队","aliases":[]},"fifa.worldq.concacaf":{"name":"世预赛中北美区","abbreviation":"世预赛中北美区","region":"洲际赛事 / 国家队","aliases":[]},"fifa.worldq.ofc":{"name":"世预赛大洋洲区","abbreviation":"世预赛大洋洲区","region":"洲际赛事 / 国家队","aliases":[]},"caf.nations":{"name":"非洲杯","abbreviation":"非洲杯","region":"洲际赛事 / 国家队","aliases":["非洲杯","africacupofnations"]},"caf.champions":{"name":"非洲冠军联赛","abbreviation":"非洲冠军联赛","region":"洲际赛事 / 国家队","aliases":[]},"caf.confed":{"name":"非洲联盟杯","abbreviation":"非洲联盟杯","region":"洲际赛事 / 国家队","aliases":[]},"conmebol.america":{"name":"美洲杯","abbreviation":"美洲杯","region":"洲际赛事 / 国家队","aliases":["美洲杯","copaamerica"]},"conmebol.libertadores":{"name":"解放者杯","abbreviation":"解放者杯","region":"洲际赛事 / 国家队","aliases":["解放者杯","conmebollibertadores"]},"conmebol.sudamericana":{"name":"南俱杯","abbreviation":"南俱杯","region":"洲际赛事 / 国家队","aliases":["南俱杯","conmebolsudamericana"]},"conmebol.recopa":{"name":"南美优胜者杯","abbreviation":"南美优胜者杯","region":"洲际赛事 / 国家队","aliases":[]},"afc.champions":{"name":"亚冠","abbreviation":"亚冠","region":"洲际赛事 / 国家队","aliases":["亚冠","亚冠精英","亚冠联赛"]},"afc.asian.cup":{"name":"亚洲杯","abbreviation":"亚洲杯","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.champions":{"name":"中北美冠军杯","abbreviation":"中北美冠军杯","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.gold":{"name":"中北美金杯赛","abbreviation":"中北美金杯赛","region":"洲际赛事 / 国家队","aliases":[]},"club.friendly":{"name":"俱乐部友谊赛","abbreviation":"俱乐部友谊赛","region":"其他地区","aliases":[]},"afc.champions_qual":{"name":"亚冠资格赛","abbreviation":"亚冠资格赛","region":"洲际赛事 / 国家队","aliases":[]},"afc.cup":{"name":"亚冠二级联赛","abbreviation":"亚冠二级联赛","region":"洲际赛事 / 国家队","aliases":[]},"afc.cup_qual":{"name":"亚冠二级资格赛","abbreviation":"亚冠二级资格赛","region":"洲际赛事 / 国家队","aliases":[]},"afc.cupq":{"name":"亚冠二级预选赛","abbreviation":"亚冠二级预选赛","region":"洲际赛事 / 国家队","aliases":[]},"afc.saff.championship":{"name":"南亚锦标赛","abbreviation":"南亚锦标赛","region":"洲际赛事 / 国家队","aliases":[]},"afc.w.asian.cup":{"name":"女足亚洲杯","abbreviation":"女足亚洲杯","region":"洲际赛事 / 国家队","aliases":[]},"aff.championship":{"name":"东南亚锦标赛","abbreviation":"东南亚锦标赛","region":"其他地区","aliases":[]},"arg.3":{"name":"阿丙","abbreviation":"阿丙","region":"南美洲","aliases":[]},"arg.copa":{"name":"阿根廷杯","abbreviation":"阿根廷杯","region":"南美洲","aliases":[]},"arg.copa_de_la_superliga":{"name":"阿根廷超级联赛杯","abbreviation":"阿根廷超级联赛杯","region":"南美洲","aliases":[]},"arg.supercopa":{"name":"阿根廷超级杯","abbreviation":"阿根廷超级杯","region":"南美洲","aliases":[]},"arg.supercopa.internacional":{"name":"阿根廷国际超级杯","abbreviation":"阿根廷国际超级杯","region":"南美洲","aliases":[]},"arg.trofeo_de_la_campeones":{"name":"阿根廷冠军杯","abbreviation":"阿根廷冠军杯","region":"南美洲","aliases":[]},"aus.w.1":{"name":"澳女超","abbreviation":"澳女超","region":"大洋洲","aliases":[]},"bel.promotion.relegation":{"name":"比甲升降级附加赛","abbreviation":"比甲升降级附加赛","region":"欧洲","aliases":[]},"bol.copa":{"name":"玻利维亚杯","abbreviation":"玻利维亚杯","region":"南美洲","aliases":[]},"bol.ply.rel":{"name":"玻利维亚升降级附加赛","abbreviation":"玻利维亚升降级附加赛","region":"南美洲","aliases":[]},"bra.camp.carioca":{"name":"里约州联赛","abbreviation":"里约州联赛","region":"南美洲","aliases":[]},"bra.camp.gaucho":{"name":"高乔州联赛","abbreviation":"高乔州联赛","region":"南美洲","aliases":[]},"bra.camp.mineiro":{"name":"米内罗州联赛","abbreviation":"米内罗州联赛","region":"南美洲","aliases":[]},"bra.camp.paulista":{"name":"圣保罗州联赛","abbreviation":"圣保罗州联赛","region":"南美洲","aliases":[]},"bra.copa_do_brazil":{"name":"巴西杯","abbreviation":"巴西杯","region":"南美洲","aliases":[]},"bra.supercopa_do_brazil":{"name":"巴西超级杯","abbreviation":"巴西超级杯","region":"南美洲","aliases":[]},"caf.championship":{"name":"非洲国家锦标赛","abbreviation":"非洲国家锦标赛","region":"洲际赛事 / 国家队","aliases":[]},"caf.cosafa":{"name":"COSAFA杯","abbreviation":"COSAFA杯","region":"洲际赛事 / 国家队","aliases":[]},"caf.nations_qual":{"name":"非洲杯预选赛","abbreviation":"非洲杯预选赛","region":"洲际赛事 / 国家队","aliases":[]},"caf.w.nations":{"name":"女足非洲杯","abbreviation":"女足非洲杯","region":"洲际赛事 / 国家队","aliases":[]},"campeones.cup":{"name":"南美冠军杯","abbreviation":"南美冠军杯","region":"其他地区","aliases":[]},"can.w.nsl":{"name":"加拿大女足超级联赛","abbreviation":"加拿大女足超级联赛","region":"北美洲","aliases":[]},"chi.1.promotion.relegation":{"name":"智甲升降级附加赛","abbreviation":"智甲升降级附加赛","region":"南美洲","aliases":[]},"chi.copa_chi":{"name":"智利杯","abbreviation":"智利杯","region":"南美洲","aliases":[]},"chi.super_cup":{"name":"智利超级杯","abbreviation":"智利超级杯","region":"南美洲","aliases":[]},"chn.1.promotion.relegation":{"name":"中超升降级附加赛","abbreviation":"中超升降级附加赛","region":"亚洲","aliases":[]},"col.copa":{"name":"哥伦比亚杯","abbreviation":"哥伦比亚杯","region":"南美洲","aliases":[]},"col.superliga":{"name":"哥伦比亚超级联赛","abbreviation":"哥伦比亚超级联赛","region":"南美洲","aliases":[]},"concacaf.central.american.cup":{"name":"中北美中央美洲杯","abbreviation":"中北美中央美洲杯","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.champions_cup":{"name":"中北美冠军杯","abbreviation":"中北美冠军杯","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.confederations_playoff":{"name":"中北美联合会杯附加赛","abbreviation":"中北美联合会杯附加赛","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.gold_qual":{"name":"中北美金杯赛预选赛","abbreviation":"中北美金杯赛预选赛","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.leagues.cup":{"name":"中北美联赛杯","abbreviation":"中北美联赛杯","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.nations.league":{"name":"中北美国家联赛","abbreviation":"中北美国家联赛","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.u23":{"name":"中北美U23锦标赛","abbreviation":"中北美U23锦标赛","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.w.champions_cup":{"name":"女足中北美冠军杯","abbreviation":"女足中北美冠军杯","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.w.gold":{"name":"女足中北美金杯赛","abbreviation":"女足中北美金杯赛","region":"洲际赛事 / 国家队","aliases":[]},"concacaf.womens.championship":{"name":"女足中北美锦标赛","abbreviation":"女足中北美锦标赛","region":"洲际赛事 / 国家队","aliases":[]},"conmebol.america.femenina":{"name":"女足美洲杯","abbreviation":"女足美洲杯","region":"洲际赛事 / 国家队","aliases":[]},"eng.5":{"name":"英议联","abbreviation":"英议联","region":"欧洲","aliases":[]},"eng.charity":{"name":"社区盾","abbreviation":"社区盾","region":"欧洲","aliases":[]},"eng.fa":{"name":"足总杯","abbreviation":"足总杯","region":"欧洲","aliases":["足总杯","英格兰足总杯"]},"eng.fa_qual":{"name":"足总杯资格赛","abbreviation":"足总杯资格赛","region":"欧洲","aliases":[]},"eng.league_cup":{"name":"英格兰联赛杯","abbreviation":"英格兰联赛杯","region":"欧洲","aliases":[]},"eng.trophy":{"name":"英格兰足总锦标","abbreviation":"英格兰足总锦标","region":"欧洲","aliases":[]},"eng.w.1":{"name":"英女超","abbreviation":"英女超","region":"欧洲","aliases":[]},"eng.w.fa":{"name":"女子足总杯","abbreviation":"女子足总杯","region":"欧洲","aliases":[]},"eng.w.league_cup":{"name":"女子联赛杯","abbreviation":"女子联赛杯","region":"欧洲","aliases":[]},"eng.w.promotion.relegation":{"name":"英女超升降级附加赛","abbreviation":"英女超升降级附加赛","region":"欧洲","aliases":[]},"esp.copa_de_la_reina":{"name":"王后杯","abbreviation":"王后杯","region":"欧洲","aliases":[]},"esp.copa_del_rey":{"name":"国王杯","abbreviation":"国王杯","region":"欧洲","aliases":[]},"esp.joan_gamper":{"name":"甘伯杯","abbreviation":"甘伯杯","region":"欧洲","aliases":[]},"esp.super_cup":{"name":"西班牙超级杯","abbreviation":"西班牙超级杯","region":"欧洲","aliases":[]},"esp.w.1":{"name":"西女超","abbreviation":"西女超","region":"欧洲","aliases":[]},"fifa.concacaf.olympicsq":{"name":"中北美奥运预选赛","abbreviation":"中北美奥运预选赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.conmebol.olympicsq":{"name":"南美奥运预选赛","abbreviation":"南美奥运预选赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.friendly.w":{"name":"女子国际友谊赛","abbreviation":"女子国际友谊赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.friendly_u21":{"name":"U21国际友谊赛","abbreviation":"U21国际友谊赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.intercontinental_cup":{"name":"国际足联洲际杯","abbreviation":"国际足联洲际杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.shebelieves":{"name":"SheBelieves杯","abbreviation":"SheBelieves杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.w.champions_cup":{"name":"女足冠军杯","abbreviation":"女足冠军杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.w.concacaf.olympicsq":{"name":"女足中北美奥运预选赛","abbreviation":"女足中北美奥运预选赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.wcq.ply":{"name":"世界杯预选赛附加赛","abbreviation":"世界杯预选赛附加赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.wwcq.ply":{"name":"女足世界杯预选赛附加赛","abbreviation":"女足世界杯预选赛附加赛","region":"洲际赛事 / 国家队","aliases":[]},"fifa.wworldq.uefa":{"name":"女足世界杯欧洲区预选赛","abbreviation":"女足世界杯欧洲区预选赛","region":"洲际赛事 / 国家队","aliases":[]},"fra.1.promotion.relegation":{"name":"法甲升降级附加赛","abbreviation":"法甲升降级附加赛","region":"欧洲","aliases":[]},"fra.coupe_de_france":{"name":"法国杯","abbreviation":"法国杯","region":"欧洲","aliases":[]},"fra.super_cup":{"name":"法国超级杯","abbreviation":"法国超级杯","region":"欧洲","aliases":[]},"fra.w.1":{"name":"法女甲","abbreviation":"法女甲","region":"欧洲","aliases":[]},"friendly.emirates_cup":{"name":"酋长杯","abbreviation":"酋长杯","region":"其他地区","aliases":[]},"ger.2.promotion.relegation":{"name":"德乙升降级附加赛","abbreviation":"德乙升降级附加赛","region":"欧洲","aliases":[]},"ger.dfb_pokal":{"name":"德国杯","abbreviation":"德国杯","region":"欧洲","aliases":[]},"ger.playoff.relegation":{"name":"德甲升降级附加赛","abbreviation":"德甲升降级附加赛","region":"欧洲","aliases":[]},"ger.super_cup":{"name":"德国超级杯","abbreviation":"德国超级杯","region":"欧洲","aliases":[]},"global.arnold.clark_cup":{"name":"阿诺德·克拉克杯","abbreviation":"阿诺德·克拉克杯","region":"其他地区","aliases":[]},"global.club_challenge":{"name":"俱乐部挑战杯","abbreviation":"俱乐部挑战杯","region":"其他地区","aliases":[]},"global.finalissima":{"name":"欧美杯","abbreviation":"欧美杯","region":"其他地区","aliases":[]},"global.gulf_cup":{"name":"海湾杯","abbreviation":"海湾杯","region":"其他地区","aliases":[]},"global.pinatar_cup":{"name":"皮纳塔尔杯","abbreviation":"皮纳塔尔杯","region":"其他地区","aliases":[]},"global.u20.intercontinental_cup":{"name":"U20洲际杯","abbreviation":"U20洲际杯","region":"其他地区","aliases":[]},"global.w.finalissima":{"name":"女足欧美杯","abbreviation":"女足欧美杯","region":"其他地区","aliases":[]},"ind.2":{"name":"印度甲","abbreviation":"印度甲","region":"亚洲","aliases":[]},"ita.coppa_italia":{"name":"意大利杯","abbreviation":"意大利杯","region":"欧洲","aliases":[]},"ita.super_cup":{"name":"意大利超级杯","abbreviation":"意大利超级杯","region":"欧洲","aliases":[]},"jpn.world_challenge":{"name":"日本世界挑战赛","abbreviation":"日本世界挑战赛","region":"亚洲","aliases":[]},"ksa.kings.cup":{"name":"沙特国王杯","abbreviation":"沙特国王杯","region":"亚洲","aliases":[]},"mex.2":{"name":"墨甲","abbreviation":"墨甲","region":"北美洲","aliases":[]},"mex.campeon":{"name":"墨西哥冠军杯","abbreviation":"墨西哥冠军杯","region":"北美洲","aliases":[]},"mex.w.1":{"name":"墨女超","abbreviation":"墨女超","region":"北美洲","aliases":[]},"ned.3.promotion.relegation":{"name":"荷丙升降级附加赛","abbreviation":"荷丙升降级附加赛","region":"欧洲","aliases":[]},"ned.cup":{"name":"荷兰杯","abbreviation":"荷兰杯","region":"欧洲","aliases":[]},"ned.playoff.relegation":{"name":"荷甲升降级附加赛","abbreviation":"荷甲升降级附加赛","region":"欧洲","aliases":[]},"ned.supercup":{"name":"荷兰超级杯","abbreviation":"荷兰超级杯","region":"欧洲","aliases":[]},"ned.w.1":{"name":"荷女甲","abbreviation":"荷女甲","region":"欧洲","aliases":[]},"ned.w.knvb_cup":{"name":"荷兰女子杯","abbreviation":"荷兰女子杯","region":"欧洲","aliases":[]},"nonfifa":{"name":"非国际足联赛事","abbreviation":"非国际足联赛事","region":"其他地区","aliases":[]},"nor.1.promotion.relegation":{"name":"挪超升降级附加赛","abbreviation":"挪超升降级附加赛","region":"欧洲","aliases":[]},"par.1.supercopa":{"name":"巴拉圭超级杯","abbreviation":"巴拉圭超级杯","region":"南美洲","aliases":[]},"por.1.promotion.relegation":{"name":"葡超升降级附加赛","abbreviation":"葡超升降级附加赛","region":"欧洲","aliases":[]},"por.taca.portugal":{"name":"葡萄牙杯","abbreviation":"葡萄牙杯","region":"欧洲","aliases":[]},"rus.1.promotion.relegation":{"name":"俄超升降级附加赛","abbreviation":"俄超升降级附加赛","region":"欧洲","aliases":[]},"sco.1.promotion.relegation":{"name":"苏超升降级附加赛","abbreviation":"苏超升降级附加赛","region":"欧洲","aliases":[]},"sco.2.promotion.relegation":{"name":"苏冠升降级附加赛","abbreviation":"苏冠升降级附加赛","region":"欧洲","aliases":[]},"sco.challenge":{"name":"苏格兰挑战杯","abbreviation":"苏格兰挑战杯","region":"欧洲","aliases":[]},"sco.cis":{"name":"苏格兰联赛杯","abbreviation":"苏格兰联赛杯","region":"欧洲","aliases":[]},"sco.tennents":{"name":"苏格兰足总杯","abbreviation":"苏格兰足总杯","region":"欧洲","aliases":[]},"sco.tennents_qual":{"name":"苏格兰足总杯资格赛","abbreviation":"苏格兰足总杯资格赛","region":"欧洲","aliases":[]},"swe.1.promotion.relegation":{"name":"瑞典超升降级附加赛","abbreviation":"瑞典超升降级附加赛","region":"欧洲","aliases":[]},"uefa.champions_qual":{"name":"欧冠资格赛","abbreviation":"欧冠资格赛","region":"洲际赛事 / 国家队","aliases":[]},"uefa.euro.u19":{"name":"U19欧洲杯","abbreviation":"U19欧洲杯","region":"洲际赛事 / 国家队","aliases":[]},"uefa.euro_u21":{"name":"U21欧洲杯","abbreviation":"U21欧洲杯","region":"洲际赛事 / 国家队","aliases":[]},"uefa.euro_u21_qual":{"name":"U21欧洲杯预选赛","abbreviation":"U21欧洲杯预选赛","region":"洲际赛事 / 国家队","aliases":[]},"uefa.europa.conf_qual":{"name":"欧协联资格赛","abbreviation":"欧协联资格赛","region":"洲际赛事 / 国家队","aliases":[]},"uefa.europa_qual":{"name":"欧联资格赛","abbreviation":"欧联资格赛","region":"洲际赛事 / 国家队","aliases":[]},"uefa.euroq":{"name":"欧洲杯预选赛","abbreviation":"欧洲杯预选赛","region":"洲际赛事 / 国家队","aliases":[]},"uefa.super_cup":{"name":"欧洲超级杯","abbreviation":"欧洲超级杯","region":"洲际赛事 / 国家队","aliases":[]},"uefa.w.europa":{"name":"女足欧联","abbreviation":"女足欧联","region":"洲际赛事 / 国家队","aliases":[]},"uefa.w.nations":{"name":"女足欧国联","abbreviation":"女足欧国联","region":"洲际赛事 / 国家队","aliases":[]},"uefa.wchampions":{"name":"女足欧冠","abbreviation":"女足欧冠","region":"洲际赛事 / 国家队","aliases":[]},"uefa.wchampions_qual":{"name":"女足欧冠资格赛","abbreviation":"女足欧冠资格赛","region":"洲际赛事 / 国家队","aliases":[]},"uefa.weuro":{"name":"女足欧洲杯","abbreviation":"女足欧洲杯","region":"洲际赛事 / 国家队","aliases":[]},"uru.2":{"name":"乌拉圭乙","abbreviation":"乌拉圭乙","region":"南美洲","aliases":[]},"usa.ncaa.m.1":{"name":"NCAA男子足球","abbreviation":"NCAA男子足球","region":"北美洲","aliases":[]},"usa.ncaa.w.1":{"name":"NCAA女子足球","abbreviation":"NCAA女子足球","region":"北美洲","aliases":[]},"usa.nwsl":{"name":"美国女足联赛","abbreviation":"美国女足联赛","region":"北美洲","aliases":[]},"usa.nwsl.cup":{"name":"NWSL挑战杯","abbreviation":"NWSL挑战杯","region":"北美洲","aliases":[]},"usa.open":{"name":"美国公开杯","abbreviation":"美国公开杯","region":"北美洲","aliases":[]},"usa.usl.1":{"name":"USL冠军联赛","abbreviation":"USL冠军联赛","region":"北美洲","aliases":[]},"usa.usl.l1":{"name":"USL甲级联赛","abbreviation":"USL甲级联赛","region":"北美洲","aliases":[]},"usa.usl.l1.cup":{"name":"USL甲级杯","abbreviation":"USL甲级杯","region":"北美洲","aliases":[]},"usa.w.usl.1":{"name":"USL女足超级联赛","abbreviation":"USL女足超级联赛","region":"北美洲","aliases":[]},"fifa.world.u23":{"name":"U23国际赛事","abbreviation":"U23国际赛事","region":"洲际赛事 / 国家队","aliases":[]},"fifa.womens.world":{"name":"女足世界杯","abbreviation":"女足世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.womens.world.u17":{"name":"U17女足世界杯","abbreviation":"U17女足世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.womens.world.u20":{"name":"U20女足世界杯","abbreviation":"U20女足世界杯","region":"洲际赛事 / 国家队","aliases":[]},"fifa.world.cup":{"name":"世界杯","abbreviation":"世界杯","region":"洲际赛事 / 国家队","aliases":["fifaworldcup","worldcup","世界杯"]}},"aliases":{"j1league":"日职联","jleague":"日职联","japanjleague":"日职联","japanesejleague":"日职联","japanj1league":"日职联","j1leaguejapan":"日职联","englishpremierleague":"英超","premierleague":"英超","laliga":"西甲","spanishlaliga":"西甲","seriea":"意甲","bundesliga":"德甲","ligue1":"法甲","eredivisie":"荷甲","primeiraliga":"葡超","scottishpremiership":"苏超","majorleaguesoccer":"美职联","mls":"美职联","uefachampionsleague":"欧冠","championsleague":"欧冠","uefaeuropaleague":"欧联杯","europaleague":"欧联杯","uefaeuropaconferenceleague":"欧协联","uefaconferenceleague":"欧协联","fifaworldcup":"世界杯","worldcup":"世界杯","英超":"英超","西甲":"西甲","意甲":"意甲","德甲":"德甲","法甲":"法甲","欧冠":"欧冠","欧联":"欧联杯","欧协":"欧协联","世界杯":"世界杯","eurochampionship":"欧洲杯","欧洲杯":"欧洲杯","欧国联":"欧国联","uefanationsleague":"欧国联","美洲杯":"美洲杯","copaamerica":"美洲杯","非洲杯":"非洲杯","africacupofnations":"非洲杯","championship":"英冠","英冠":"英冠","leagueone":"英甲","英甲":"英甲","segundadivision":"西乙","西乙":"西乙","意乙":"意乙","serieb":"意乙","2bundesliga":"德乙","德乙":"德乙","ligue2":"法乙","法乙":"法乙","荷甲":"荷甲","葡超":"葡超","比甲":"比甲","jupilerproleague":"比甲","土耳其超级联赛":"土超","土超":"土超","土耳其超":"土超","superlig":"土超","premiership":"苏超","苏格兰超":"苏超","苏超":"苏超","eliteserien":"挪超","挪超":"挪超","allsvenskan":"瑞典超","瑞典超":"瑞典超","奥地利甲":"奥超","奥超":"奥超","奥甲":"奥超","奥地利超级联赛":"奥超","superleague":"瑞士超","瑞士超":"瑞士超","希腊超":"希腊超","superleague1":"希腊超","捷甲":"捷甲","czechliga":"捷甲","日职联":"日职联","日职乙":"日职乙","j2league":"日职乙","韩k联":"韩K联","kleague1":"韩K联","中超":"中超","proleague":"沙特联","沙特联":"沙特联","澳超":"澳超","aleague":"澳超","巴甲":"巴甲","阿职联":"阿甲","ligaprofesionalargentina":"阿甲","阿甲":"阿甲","美职联":"美职联","ligamx":"墨超","墨超":"墨超","解放者杯":"解放者杯","conmebollibertadores":"解放者杯","南俱杯":"南俱杯","conmebolsudamericana":"南俱杯","英格兰超级联赛":"英超","英格兰足球超级联赛":"英超","西班牙甲级联赛":"西甲","西班牙足球甲级联赛":"西甲","意大利甲级联赛":"意甲","德国甲级联赛":"德甲","法国甲级联赛":"法甲","荷兰甲级联赛":"荷甲","葡萄牙超级联赛":"葡超","比利时甲级联赛":"比甲","苏格兰超级联赛":"苏超","沙特职业联赛":"沙特联","美国职业足球大联盟":"美职联","欧洲冠军联赛":"欧冠","欧洲联赛":"欧联杯","欧洲协会联赛":"欧协联","日职":"日职联","日本职业足球甲级联赛":"日职联","日本j联赛":"日职联","j联赛":"日职联","j1联赛":"日职联","日本j1联赛":"日职联","日本职业联赛":"日职联","欧冠杯":"欧冠","中国足球超级联赛":"中超","亚冠":"亚冠","亚冠精英":"亚冠","亚冠联赛":"亚冠","足总杯":"足总杯","英格兰足总杯":"足总杯","美职业":"美职联"},"sourceCategories":["eng.1","esp.1","ita.1","ger.1","fra.1","uefa.champions","uefa.europa","chn.1","jpn.1","afc.champions","eng.fa","usa.1"],"sourceAliases":{"英超":["英超","英格兰超级联赛"],"西甲":["西甲","西班牙甲级联赛"],"意甲":["意甲","意大利甲级联赛"],"德甲":["德甲","德国甲级联赛"],"法甲":["法甲","法国甲级联赛"],"欧冠":["欧冠","欧冠杯","欧洲冠军联赛"],"欧联":["欧联","欧联杯","欧洲联赛"],"中超":["中超","中国足球超级联赛"],"亚冠":["亚冠","亚冠精英","亚冠联赛"],"足总杯":["足总杯","英格兰足总杯"],"美职联":["美职联","美职业","美国职业足球大联盟"],"日职联":["日职联","日职","日本职业足球甲级联赛","日本J联赛","J联赛","J1联赛","J1 League","Japanese J League"]},"leagueNamePrefixes":["english","spanish","german","italian","french","dutch","portuguese","belgian","turkish","scottish","welsh","irish","northern","brazilian","argentine","argentinian","american","mexican","japanese","korean","chinese","australian","saudi","danish","norwegian","swedish","finnish","icelandic","greek","swiss","austrian","czech","polish","russian","ukrainian","romanian","hungarian","croatian","serbian","bulgarian","slovak","slovenian","bosnian","albanian","israeli","cypriot","egyptian","moroccan","tunisian","algerian","nigerian","ghanaian","cameroonian","ivorian","indian","thai","vietnamese","indonesian","malaysian","emirati","qatari","iranian","iraqi","jordanian","uzbek","kazakh","belarusian","canadian","costa","honduran","panamanian","paraguayan","uruguayan","colombian","chilean","peruvian","ecuadorian","bolivian","venezuelan","kenyan","senegalese","south"],"sourceCategoryLabels":{"eng.1":{"id":"英超","name":"英超"},"esp.1":{"id":"西甲","name":"西甲"},"ita.1":{"id":"意甲","name":"意甲"},"ger.1":{"id":"德甲","name":"德甲"},"fra.1":{"id":"法甲","name":"法甲"},"uefa.champions":{"id":"欧冠","name":"欧冠"},"uefa.europa":{"id":"欧联","name":"欧联"},"chn.1":{"id":"中超","name":"中超"},"jpn.1":{"id":"日职联","name":"日职联"},"afc.champions":{"id":"亚冠","name":"亚冠"},"eng.fa":{"id":"足总杯","name":"足总杯"},"usa.1":{"id":"美职联","name":"美职联"}}};
const LEAGUE_CHINESE_NAMES = Object.create(null);
Object.keys(FOOTBALL_LEAGUE_CONFIG.leagues).forEach(function (slug) {
  LEAGUE_CHINESE_NAMES[slug] = FOOTBALL_LEAGUE_CONFIG.leagues[slug].name;
});
Object.keys(FOOTBALL_LEAGUE_CONFIG.aliases).forEach(function (alias) {
  LEAGUE_CHINESE_NAMES[alias] = FOOTBALL_LEAGUE_CONFIG.aliases[alias];
});
const LEAGUE_ALIAS_NAMES = FOOTBALL_LEAGUE_CONFIG.aliases;
const LEAGUES = [{ id: 'all', name: '全部足球' }].concat(
  FOOTBALL_LEAGUE_CONFIG.sourceCategories.map(function (slug) {
    const label = FOOTBALL_LEAGUE_CONFIG.sourceCategoryLabels[slug];
    const league = FOOTBALL_LEAGUE_CONFIG.leagues[slug];
    return label || (league ? { id: league.name, name: league.name } : null);
  }).filter(Boolean)
);
// END GENERATED FOOTBALL LEAGUE DATA
const NON_FOOTBALL = /篮球|男篮|女篮|NBA|CBA|WNBA|NBL|排球|羽毛球|乒乓球|网球|棒球|冰球|橄榄球|手球|拳击|搏击|斯诺克|台球|高尔夫|赛车|电竞/i;

 // 联赛名称统一转换：兼容比分 API slug、英文名称和 88 看球中文名称。
function leagueChineseName(league) {
  if (league == null) return '';
  const value = typeof league === 'string' ? clean(league) :
    clean(league.name || league.abbreviation || league.slug || '');
  const slug = typeof league === 'object' ? clean(league.slug).toLowerCase() : '';
  if (slug && LEAGUE_CHINESE_NAMES[slug]) return LEAGUE_CHINESE_NAMES[slug];
  if (!value) return '';
  if (/[\u4e00-\u9fff]/.test(value)) return value;
  const normalized = value.toLowerCase().replace(/\s+/g, ' ').trim();
  const aliasKey = normalized.replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
  const direct = LEAGUE_CHINESE_NAMES[normalized] || LEAGUE_ALIAS_NAMES[aliasKey];
  if (direct) return direct;
  const separator = normalized.indexOf(' ');
  if (separator > 0) {
    const prefix = normalized.slice(0, separator);
    if (FOOTBALL_LEAGUE_CONFIG.leagueNamePrefixes.indexOf(prefix) >= 0) {
      const remainder = normalized.slice(separator + 1);
      const remainderKey = remainder.replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
      return LEAGUE_CHINESE_NAMES[remainder] || LEAGUE_ALIAS_NAMES[remainderKey] || value;
    }
  }
  return value;
}

function leagueForMatch(value, leagues) {
  const raw = clean(value);
  if (!raw || !Array.isArray(leagues)) return '';
  const direct = leagues.find(function (league) {
    return league && clean(league.slug).toLowerCase() === raw.toLowerCase();
  });
  if (direct) return direct.slug;
  function key(name) { return clean(name).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, ''); }
  const canonical = leagueChineseName(raw), target = key(canonical);
  const found = leagues.find(function (league) {
    return league && [league.name, league.abbreviation, league.slug].some(function (name) {
      return name && (key(leagueChineseName(String(name))) === target || key(name) === key(raw));
    });
  });
  if (found) return found.slug;
  const aliasKey = key(LEAGUE_ALIAS_NAMES[key(raw)] || LEAGUE_ALIAS_NAMES[key(canonical)] || canonical);
  const byAlias = leagues.find(function (league) {
    return league && [league.name, league.abbreviation].some(function (name) {
      return name && key(leagueChineseName(String(name))) === aliasKey;
    });
  });
  return byAlias ? byAlias.slug : '';
}
function clean(v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); }
/// 线路名统一带来源前缀，便于区分线路来自哪个数据网站（JRS / 88 / 咪咕）。
function sourceTaggedName(tag, raw) {
  const n = clean(raw);
  if (!n) return tag + ' · 线路';
  if (n.indexOf(tag) === 0) return n;
  return tag + ' · ' + n;
}
function fail(code, message) { throw host.error(code, message); }
function decodeHTML(v) {
  return String(v || '').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
    .replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCharCode(parseInt(n, 16)); });
}
function textOf(html) {
  return decodeHTML(String(html || '').replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}
function classTexts(html, className) {
  const source = String(html || ''), out = [], open = /<([a-z0-9]+)\b([^>]*)>/gi;
  let m;
  while ((m = open.exec(source)) !== null) {
    const attr = /\bclass\s*=\s*(['"])(.*?)\1/i.exec(m[2]);
    if (!attr || attr[2].split(/\s+/).indexOf(className) < 0) continue;
    const close = new RegExp('</' + m[1] + '\s*>', 'ig');
    close.lastIndex = open.lastIndex;
    const end = close.exec(source);
    if (!end) continue;
    const value = textOf(source.slice(open.lastIndex, end.index));
    if (value) out.push(value);
  }
  return out;
}
function targetListRows(html) {
  // 兼容旧版规则 .list-group .group-game-item；赛事卡片可能是 div 而非 li。
  const source = String(html || ''), rows = [], re = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
  let m;
  while ((m = re.exec(source)) !== null) {
    const cls = /\bclass\s*=\s*(['"])(.*?)\1/i.exec(m[2]);
    if (!cls) continue;
    const classes = cls[2].split(/\s+/);
    // Keep date-group headers in document order. Previously only game rows were
    // returned, so parseMatches could never read live-list-group-time dates.
    if (classes.indexOf('group-game-item') < 0 && classes.indexOf('live-list-group-time') < 0) continue;
    const tag = m[1], token = new RegExp('</?' + tag + '[^>]*>', 'ig');
    token.lastIndex = m.index;
    let depth = 0, t, finish = -1;
    while ((t = token.exec(source)) !== null) {
      if (/^<\//.test(t[0])) depth--;
      else if (!/\/>$/.test(t[0])) depth++;
      if (depth === 0) { finish = token.lastIndex; break; }
    }
    if (finish > m.index) rows.push({ classes: classes, html: source.slice(m.index, finish), start: m.index, end: finish });
  }
  return rows;
}
function classBlocks(html, className) {
  const source = String(html || ''), out = [], open = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
  let m;
  while ((m = open.exec(source)) !== null) {
    const attr = /\bclass\s*=\s*(['"])(.*?)\1/i.exec(m[2]);
    if (!attr || attr[2].split(/\s+/).indexOf(className) < 0) continue;
    const tag = m[1], token = new RegExp('</?' + tag + '[^>]*>', 'ig');
    token.lastIndex = m.index;
    let depth = 0, t, finish = -1;
    while ((t = token.exec(source)) !== null) {
      if (/^<\//.test(t[0])) depth--;
      else if (!/\/>$/.test(t[0])) depth++;
      if (depth === 0) { finish = token.lastIndex; break; }
    }
    if (finish > m.index) out.push(source.slice(m.index, finish));
  }
  return out;
}
function imageFromBlock(block) {
  const m = /<img\b[^>]*?\bsrc\s*=\s*(['"])(.*?)\1/i.exec(String(block || ''));
  return m ? m[2].replace(/&amp;/g, '&').trim() : '';
}
function teamLogos(rowHtml) {
  const named = classBlocks(rowHtml, 'team-name');
  const home = classBlocks(rowHtml, 'home-team');
  const away = classBlocks(rowHtml, 'away-team');
  const namedPair = named.length >= 2 ? named.slice(0, 2) : [];
  const namedLogos = namedPair.map(imageFromBlock);
  if (namedLogos.length === 2 && namedLogos.every(Boolean)) return namedLogos;
  if (home.length && away.length) {
    const teamPair = [imageFromBlock(home[0]), imageFromBlock(away[0])];
    if (teamPair.some(Boolean)) return teamPair;
  }
  return namedLogos;
}
function scoreFromRow(rowHtml) {
  const names = ['game-score', 'category-game-score', 'score'];
  for (let i = 0; i < names.length; i++) {
    const values = classTexts(rowHtml, names[i]);
    if (!values.length) continue;
    const m = /(?:^|\s)(\d{1,2})\s*[-:：]\s*(\d{1,2})(?:\s|$)/.exec(' ' + values[0] + ' ');
    if (m) return { home: Number(m[1]), away: Number(m[2]) };
  }
  return null;
}
function parseMatches(html, fallbackLeague, forceFallbackLeague) {
  const rows = targetListRows(html), matches = [];
  const trustedLeague = clean(fallbackLeague);
  let currentDate = '';
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.classes.indexOf('live-list-group-time') >= 0) {
      const dm = /(\d{4})-(\d{2})-(\d{2})/.exec(textOf(row.html));
      currentDate = dm ? dm[1] + '-' + dm[2] + '-' + dm[3] : '';
      continue;
    }
    if (row.classes.indexOf('group-game-item') < 0) continue;
    const rowLeague = (classTexts(row.html, 'game-type')[0] || classTexts(row.html, 'd-none')[0] || '').replace(/联赛/g, '').trim();
    // On a league-specific page the route itself is authoritative. Some 88 card
    // templates expose the first hidden team label through .d-none, not league.
    const rowTeams = classTexts(row.html, 'team-name');
    const rowHome = rowTeams[0] || classTexts(row.html, 'home-team')[0] || '';
    const rowAway = rowTeams[1] || classTexts(row.html, 'away-team')[0] || '';
    const rowLeagueIsTeam = rowLeague && (rowLeague === rowHome || rowLeague === rowAway);
    const league = forceFallbackLeague && trustedLeague ? trustedLeague :
      (trustedLeague && (!rowLeague || rowLeagueIsTeam) ? trustedLeague : rowLeague);
    if (!league || NON_FOOTBALL.test(league)) continue;
    const idMatch = /\bdata-id\s*=\s*(['"])(\d+)\1/i.exec(row.html) ||
      /href\s*=\s*(['"])\/live\/(\d+)\/play\1/i.exec(row.html);
    const matchId = idMatch ? idMatch[2] : '';
    const teamNames = classTexts(row.html, 'team-name');
    const teams = teamNames.length >= 2 ? teamNames.slice(0, 2) :
      classTexts(row.html, 'home-team').concat(classTexts(row.html, 'away-team'));
    if (!/^\d+$/.test(matchId) || teams.length < 2) continue;
    const logos = teamLogos(row.html);
    const score = scoreFromRow(row.html);
    const timeText = classTexts(row.html, 'category-game-time')[0] || '';
    const tm = /(\d{1,2}:\d{2})/.exec(timeText);
    const link = /<a\b[^>]*href\s*=\s*(['"])\/live\/\d+\/play\1[^>]*>([\s\S]*?)<\/a>/i.exec(row.html);
    const label = link ? textOf(link[2]) : '';
    let status = 'upcoming';
    if (/已结束|完场|完赛|比赛结束|回看|赛后|\bFT\b/i.test(label)) status = 'finished';
    else if (/取消/.test(label)) status = 'cancelled';
    else if (/腰斩/.test(label)) status = 'abandoned';
    else if (/延期|推迟/.test(label)) status = 'postponed';
    else if (/直播|进行|半场|加时|点球/.test(label)) status = 'live';
    // Only read explicitly named match-clock fields; kickoff time is not elapsed time.
    const clockClasses = ['game-minute', 'match-minute', 'live-minute', 'game-progress',
      'game-status', 'match-status', 'category-game-status', 'live-status'];
    let clockText = '';
    for (let ci = 0; ci < clockClasses.length && !clockText; ci++) {
      clockText = classTexts(row.html, clockClasses[ci])[0] || '';
    }
    if (!clockText && status === 'live') clockText = label;
    const clockMatch = status === 'live'
      ? /(?:^|[^0-9])(\d{1,3}(?:\+\d{1,2})?)(?:\s*['′’]|\s*分钟|\s*分)?(?:$|\s)/.exec(clockText)
      : null;
    const elapsedTime = clockMatch && Number(clockMatch[1].split('+')[0]) <= 130 ? clockMatch[1] : '';
    matches.push({ id: matchId, league: league, home: teams[0], away: teams[1],
      homeLogo: logos[0] || '', awayLogo: logos[1] || '',
      homeScore: score ? score.home : null, awayScore: score ? score.away : null,
      kickoff: tm ? tm[1] : '', date: currentDate, status: status, elapsedTime: elapsedTime });
  }
  const seen = Object.create(null);
  return matches.filter(function (m) {
    if (seen[m.id]) return false;
    seen[m.id] = true;
    return true;
  });
}
async function requestText(url, referer, timeoutMs) {
  // JRS/88 按 IP 拦截（挂 VPN 或境外 IP 直接拦），CF 验证弹窗过不去也无意义；
  // 关掉宿主 CF 弹窗，挑战页原样返回后快速失败，自动换域名/来源。
  const res = await host.http.request({
    url: url,
    headers: { 'User-Agent': UA, 'Referer': referer || ORIGIN + '/',
      'Accept': 'text/html,application/json, text/plain, */*', 'Accept-Language': 'zh-CN,zh;q=0.9' },
    timeout: timeoutMs || 25000,
    cloudflare: 'off'
  });
  if (!res || res.status < 200 || res.status >= 300) {
    fail(res && res.status === 404 ? 'E_NOT_FOUND' : 'E_HTTP',
      '88看球请求失败：HTTP ' + (res ? res.status : 0));
  }
  return String(res.body == null ? '' : res.body);
}
async function loadMatches() {
  const html = await requestText(ORIGIN + '/', ORIGIN + '/');
  const rawRows = targetListRows(html);
  const items = parseMatches(html);
  // Diagnostic only: capture the actual homepage card fields and nearby group context.
  // This is intentionally bounded so device logs remain readable.
  const samples = rawRows.filter(function (row) {
    return row.classes.indexOf('group-game-item') >= 0;
  }).slice(0, 8).map(function (row) {
    const opening = /^<[^>]+>/.exec(row.html);
    const attrs = opening ? opening[0] : '';
    const dataAttrs = {};
    const attrRe = /\b(data-[a-z0-9_-]+)\s*=\s*(['"])(.*?)\2/gi;
    let am;
    while ((am = attrRe.exec(attrs)) !== null) dataAttrs[am[1]] = am[3].slice(0, 120);
    const start = Math.max(0, row.start - 1800);
    const context = html.slice(start, row.start);
    const contextClasses = [];
    const classRe = /\bclass\s*=\s*(['"])(.*?)\1/gi;
    let cm;
    while ((cm = classRe.exec(context)) !== null) {
      const value = cm[2].split(/\s+/).filter(Boolean);
      if (value.length && contextClasses.indexOf(value.slice(0, 5).join('.')) < 0) {
        contextClasses.push(value.slice(0, 5).join('.'));
      }
    }
    return {
      classes: row.classes,
      data: dataAttrs,
      gameType: classTexts(row.html, 'game-type').slice(0, 2),
      hidden: classTexts(row.html, 'd-none').slice(0, 3),
      teamNames: classTexts(row.html, 'team-name').slice(0, 2),
      homeTeam: classTexts(row.html, 'home-team').slice(0, 1),
      awayTeam: classTexts(row.html, 'away-team').slice(0, 1),
      logos: teamLogos(row.html),
      contextClasses: contextClasses.slice(-8),
      precedingText: textOf(context).slice(-180)
    };
  });
  host.log('足球直播首页赛事结构诊断：' + JSON.stringify({
    rawRowCount: rawRows.length, parsedCount: items.length, samples: samples
  }));
  if (!items.length) {
    const classes = ['group-game-item','game-type','team-name','d-none','btn'];
    const counts = {};
    const attrs = html.match(/\bclass\s*=\s*(['"])(.*?)\1/gi) || [];
    for (let i = 0; i < classes.length; i++) {
      counts[classes[i]] = 0;
      for (let j = 0; j < attrs.length; j++) {
        const value = attrs[j].replace(/^class\s*=\s*(['"])/i, '').replace(/(['"])$/,'');
        if (value.split(/\s+/).indexOf(classes[i]) >= 0) counts[classes[i]]++;
      }
    }
    const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    const scripts = [], sr = /<script\b[^>]*\bsrc\s*=\s*(['"])(.*?)\1/gi;
    let sm;
    while ((sm = sr.exec(html)) !== null && scripts.length < 6) scripts.push(sm[2]);
    host.log('足球直播诊断：' + JSON.stringify({length:html.length,title:title ? textOf(title[1]).slice(0,80) : '',classes:counts,scripts:scripts}));
    fail('E_PARSE', '首页未识别到赛事，已记录页面结构诊断日志');
  }
  host.log('足球直播：首页识别到 ' + items.length + ' 场赛事');
  return items;
}
function discoverFootballLeaguePaths(html) {
  const source = String(html || ''), paths = [], seen = Object.create(null);
  const re = /<a\b([^>]*?)href\s*=\s*(['"])(\/match\/\d+\/live(?:\?[^'"]*)?)\2([^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(source)) !== null) {
    const label = textOf(m[5]).replace(/直播|赛事|联赛/g, '').trim();
    const path = m[3].split('?')[0];
    if (!label || NON_FOOTBALL.test(label) || seen[path]) continue;
    const known = Object.values(FOOTBALL_LEAGUE_CONFIG.leagues).some(function (league) {
      return league && league.name &&
        (label.indexOf(league.name) >= 0 || league.name.indexOf(label) >= 0);
    }) || Object.values(FOOTBALL_LEAGUE_CONFIG.sourceAliases).some(function (aliases) {
      return aliases.some(function (alias) {
        return label.indexOf(alias) >= 0 || alias.indexOf(label) >= 0;
      });
    });
    const footballLike = known || /足球|联赛|杯赛|Premier|La Liga|Serie A|Bundesliga|Ligue|Eredivisie|MLS/i.test(label);
    if (!footballLike) continue;
    seen[path] = true;
    paths.push({ path: path, name: label });
  }
  return paths;
}
function leaguePathFromHtml(html, leagueId) {
  const names = FOOTBALL_LEAGUE_CONFIG.sourceAliases[leagueId] || [leagueId];
  const re = /<a\b([^>]*?)href\s*=\s*(['"])(\/match\/\d+\/live(?:\?[^'"]*)?)\2([^>]*)>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const label = textOf(m[5]).replace(/直播|赛事|联赛/g, '').trim();
    if (!label) continue;
    for (let i = 0; i < names.length; i++) {
      if (label.indexOf(names[i]) >= 0 || names[i].indexOf(label) >= 0) {
        return m[3].split('?')[0];
      }
    }
  }
  return '';
}
function matchItem(m) {
  const time = [m.date, m.kickoff].filter(Boolean).join(' ');
  const homeName = teamChineseName(m.home), awayName = teamChineseName(m.away);
  const leagueName = leagueChineseName({ slug: m.apiLeague, name: m.league }) || m.league;
  const scoreVisible = m.status === 'live' || m.status === 'finished';
  const status = m.status === 'live' ? '直播中' : m.status === 'finished' ? '已结束' :
    m.status === 'postponed' ? '延期' : m.status === 'cancelled' ? '已取消' :
    m.status === 'abandoned' ? '腰斩' : '未开始';
  return { id: m.id, title: homeName + ' vs ' + awayName, remarks: status,
    desc: [leagueName, time].filter(Boolean).join(' · '),
    liveMatch: {
      home: { name: homeName, logo: m.homeLogo || undefined },
      away: { name: awayName, logo: m.awayLogo || undefined },
      // 赛前接口可能把初始比分返回为 0-0；只有比赛开始或结束后才传比分。
      homeScore: scoreVisible && Number.isInteger(m.homeScore) ? m.homeScore : undefined,
      awayScore: scoreVisible && Number.isInteger(m.awayScore) ? m.awayScore : undefined,
      status: m.status === 'live' ? 'live' : m.status === 'finished' ? 'finished' : 'scheduled',
      date: m.date || undefined,
      kickoff: m.kickoff || undefined,
      league: leagueName || undefined,
      round: m.round || undefined,
      // 比赛分钟只通过 elapsedTime 传递，避免 API statusText 内含分钟时重复显示。
      statusText: m.status === 'live' ? '进行中' : m.status === 'finished' ? '完场' :
        m.status === 'postponed' ? '延期' : m.status === 'cancelled' ? '已取消' : '未开赛',
      elapsedTime: m.elapsedTime || undefined,
      apiLeague: m.apiLeague || undefined,
      apiEventId: m.apiEventId || undefined,
      sourceMatchId: m.sourceMatchId || undefined,
      apiStatusText: m.apiStatusText || undefined
    }
  };
}
function decodeBase64Utf8(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let input = String(value || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  input += '='.repeat((4 - input.length % 4) % 4);
  let bytes = '';
  for (let i = 0; i < input.length; i += 4) {
    const a = alphabet.indexOf(input[i]), b = alphabet.indexOf(input[i + 1]);
    const c = input[i + 2] === '=' ? 0 : alphabet.indexOf(input[i + 2]);
    const d = input[i + 3] === '=' ? 0 : alphabet.indexOf(input[i + 3]);
    if (a < 0 || b < 0 || c < 0 || d < 0) fail('E_PARSE', '88看球线路清单 Base64 格式错误');
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    bytes += String.fromCharCode((n >> 16) & 255);
    if (input[i + 2] !== '=') bytes += String.fromCharCode((n >> 8) & 255);
    if (input[i + 3] !== '=') bytes += String.fromCharCode(n & 255);
  }
  let encoded = '';
  for (let j = 0; j < bytes.length; j++) encoded += '%' + ('0' + bytes.charCodeAt(j).toString(16)).slice(-2);
  try { return decodeURIComponent(encoded); }
  catch (_) { fail('E_PARSE', '88看球线路清单 UTF-8 解码失败'); }
}
function parseSourceList(raw) {
  let envelope;
  try { envelope = JSON.parse(raw); }
  catch (_) {
    host.log('足球直播线路诊断：' + JSON.stringify({ responseLength: String(raw || '').length, json: false }));
    fail('E_PARSE', '88看球线路接口没有返回有效 JSON');
  }
  let payload = envelope && envelope.data;
  const diag = {
    responseLength: String(raw || '').length,
    envelopeKeys: envelope && typeof envelope === 'object' ? Object.keys(envelope).slice(0, 12) : [],
    dataType: payload === null ? 'null' : typeof payload,
    dataLength: typeof payload === 'string' ? payload.length : 0,
    dataLooksWrapped: typeof payload === 'string' ? payload.length > 8 : false
  };
  if (typeof payload === 'string') {
    const wrapped = payload.length > 8 ? payload.slice(6, -2) : '';
    if (!wrapped) {
      host.log('足球直播线路诊断：' + JSON.stringify(diag));
      fail('E_PARSE', '88看球线路数据为空');
    }
    try { payload = JSON.parse(decodeBase64Utf8(wrapped)); }
    catch (e) {
      diag.decodeError = clean(e && e.message ? e.message : e).slice(0, 100);
      host.log('足球直播线路诊断：' + JSON.stringify(diag));
      fail('E_PARSE', '88看球线路数据解码失败，请查看线路诊断日志');
    }
  }
  const links = payload && Array.isArray(payload.links) ? payload.links : [];
  const validLinks = links.filter(function (item) {
    return item && typeof item === 'object' && clean(item.name) && clean(item.url);
  });
  diag.payloadType = payload === null ? 'null' : typeof payload;
  diag.payloadKeys = payload && typeof payload === 'object' ? Object.keys(payload).slice(0, 12) : [];
  diag.linksType = Array.isArray(links) ? 'array' : typeof links;
  diag.linksCount = links.length;
  diag.validLinksCount = validLinks.length;
  diag.firstLinkKeys = validLinks.length ? Object.keys(validLinks[0]).slice(0, 12) : [];
  diag.firstUrlShape = validLinks.length ? safeUrlShape(validLinks[0].url) : null;
  host.log('足球直播线路诊断：' + JSON.stringify(diag));
  if (!validLinks.length) fail('E_NOT_FOUND', '这场比赛暂时没有可识别的公开线路');
  return validLinks;
}
function hostOf(url) {
  const m = /^https?:\/\/([^/:?#]+)/i.exec(String(url || ''));
  return m ? m[1].toLowerCase() : '';
}
function safeUrlShape(rawUrl) {
  const url = clean(rawUrl);
  const host = hostOf(url) || (url.indexOf('//') === 0 ? hostOf('https:' + url) : '');
  const pathMatch = /^https?:\/\/[^/?#]+([^?#]*)/i.exec(url);
  const path = pathMatch ? pathMatch[1] : '';
  const queryMatch = /\?([^#]*)/.exec(url);
  const queryKeys = [];
  if (queryMatch) {
    const parts = queryMatch[1].split('&');
    for (let i = 0; i < parts.length; i++) {
      const eq = parts[i].indexOf('=');
      const key = (eq < 0 ? parts[i] : parts[i].slice(0, eq)).toLowerCase();
      if (key && queryKeys.indexOf(key) < 0) queryKeys.push(key);
    }
  }
  return {
    length: url.length,
    protocol: /^https:\/\//i.test(url) ? 'https' : /^http:\/\//i.test(url) ? 'http' : url.indexOf('//') === 0 ? 'protocol-relative' : 'other',
    host: host || 'unknown',
    pathKind: /\.m3u8(?:$|[?#])/i.test(url) ? 'm3u8' : /\/m3u8\.html(?:$|[?#])/i.test(url) ? 'player-page' : 'other',
    queryKeys: queryKeys
  };
}
function isAllowedMediaHost(host) {
  const h = clean(host).toLowerCase();
  // Exact hosts and observed CDN subdomains.
  return /(?:^|\.)ooo0ooo\.top$/.test(h) ||
    /(?:^|\.)71edge\.com$/.test(h) ||
    /(?:^|\.)njscwh\.com$/.test(h) ||
    /(?:^|\.)hztx2020\.com$/.test(h) ||
    h === 'rtmpcdn.com' || h === 'www.rtmpcdn.com' ||
    h === 'spl.tiyucdn.com' || h === 'hls.szsummer.cn' ||
    h === 'hlsz.yjjcfw.com' || /(?:^|\.)yjjcfw\.com$/.test(h) ||
    /(?:^|\.)hunbiad\.cn$/.test(h) ||
    /(?:^|\.)gkykp\.com$/.test(h) ||
    /(?:^|\.)qdpengsen\.com$/.test(h) ||
    h === 'play.aarray.cn' || h === 'pul-tenm.gkykp.com';
}
function isAllowedJrsDecodedMedia(url) {
  const value = clean(url);
  // Only recognised sportsteam decode results may use this exception.
  // Require HTTPS, an HLS path, and the observed 123kq.live domain suffix.
  if (!/^https:\/\/[a-z0-9.-]+\//i.test(value) ||
      !/\.m3u8(?:[?#]|$)/i.test(value)) return false;
  return /(?:^|\.)123kq\.live$/.test(hostOf(value));
}
async function hlsFromLink(rawUrl) {
  let url = clean(rawUrl);
  if (!url) return null;
  // 88看球线路可能返回 //host/path 或 http 地址，统一为 HTTPS。
  if (url.indexOf('//') === 0) url = 'https:' + url;
  if (/^http:\/\//i.test(url)) url = url.replace(/^http:/i, 'https:');
  if (!/^https:\/\//i.test(url)) return null;

  function acceptedMedia(media, referer, allowJrsDecodedCdn) {
    const value = clean(media).split('#')[0].replace(/^http:\/\//i, 'https://');
    if (!/^https:\/\//i.test(value) || !/\.m3u8(?:[?#]|$)/i.test(value)) return null;
    const h = hostOf(value);
    if (!isAllowedMediaHost(h) && !(allowJrsDecodedCdn && isAllowedJrsDecodedMedia(value))) return null;
    return { url: value, referer: referer || ORIGIN + '/' };
  }

  const direct = acceptedMedia(url, ORIGIN + '/');
  if (direct) return direct;

  const sports = await resolveSportsTeam(url);
  if (sports) {
    // Keep the exception scoped to media decoded from a recognised sportsteam page.
    // Direct URLs and 88-player wrappers continue using the global CDN allowlist.
    const resolvedSports = acceptedMedia(sports.url, sports.referer, true);
    if (resolvedSports) {
      if (!isAllowedMediaHost(hostOf(sports.url))) {
        host.log('足球直播：sportsteam 解密媒体命中 JRS 专用 CDN 规则：' + JSON.stringify(safeUrlShape(sports.url)));
      }
      return resolvedSports;
    }
    host.log('足球直播：sportsteam 解密成功，但媒体地址未通过现有 CDN 白名单：' + JSON.stringify(safeUrlShape(sports.url)));
  }

  const playerHost = hostOf(url);
  // 88 看球有多种包装路径（不只有 /m3u8.html）；只提取明确的媒体参数，
  // 最终仍由 acceptedMedia 的 HTTPS + CDN 白名单校验，不执行网页脚本。
  if (playerHost !== '88player.top' && !playerHost.endsWith('.88player.top')) return null;
  const wrappedMedia = extract88PlayerMedia(url);
  if (wrappedMedia) {
    const resolved = acceptedMedia(wrappedMedia, url);
    if (resolved) return resolved;
  }

  return null;
}

// JRKAN / sportsteam 播放器公开页面解析：读取 encodedStr，Base64 解码后执行 XXTEA 解密。
// 不执行播放器页面脚本，不跟随 iframe 任意跳转；最终媒体地址仍由 acceptedMedia 白名单校验。
function decodeBase64Bytes(value) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let input = String(value || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s/g, '');
  input += '='.repeat((4 - input.length % 4) % 4);
  const out = [];
  for (let i = 0; i < input.length; i += 4) {
    const a = alphabet.indexOf(input[i]), b = alphabet.indexOf(input[i + 1]);
    const c = input[i + 2] === '=' ? 0 : alphabet.indexOf(input[i + 2]);
    const d = input[i + 3] === '=' ? 0 : alphabet.indexOf(input[i + 3]);
    if (a < 0 || b < 0 || c < 0 || d < 0) fail('E_PARSE', '播放器 encodedStr Base64 格式错误');
    const n = (a << 18) | (b << 12) | (c << 6) | d;
    out.push((n >>> 16) & 255);
    if (input[i + 2] !== '=') out.push((n >>> 8) & 255);
    if (input[i + 3] !== '=') out.push(n & 255);
  }
  return out;
}
function bytesToUtf8(bytes) {
  let encoded = '';
  for (let i = 0; i < bytes.length; i++) encoded += '%' + ('0' + (bytes[i] & 255).toString(16)).slice(-2);
  try { return decodeURIComponent(encoded); }
  catch (_) {
    // 保留可诊断的 ASCII 内容；无效 UTF-8 不应导致脚本崩溃。
    return bytes.map(function (b) { return b >= 32 && b < 127 ? String.fromCharCode(b) : ''; }).join('');
  }
}
function xxteaDecryptBase64(encoded) {
  const bytes = decodeBase64Bytes(encoded);
  if (!bytes.length || bytes.length % 4 !== 0) fail('E_PARSE', '播放器加密数据长度无效');
  const words = [];
  for (let i = 0; i < bytes.length; i += 4) {
    words.push((bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16) | (bytes[i + 3] << 24)) >>> 0);
  }
  if (words.length < 2) fail('E_PARSE', '播放器加密数据长度不足');
  const keyText = 'ABCDEFGHIJKLMNOPQRSTUVWX';
  const key = [];
  for (let k = 0; k < 16; k += 4) {
    key.push((keyText.charCodeAt(k) | (keyText.charCodeAt(k + 1) << 8) |
      (keyText.charCodeAt(k + 2) << 16) | (keyText.charCodeAt(k + 3) << 24)) >>> 0);
  }
  const n = words.length, delta = 0x9E3779B9;
  let rounds = 6 + Math.floor(52 / n), sum = (rounds * delta) >>> 0;
  let y = words[0], z;
  while (sum !== 0) {
    const e = (sum >>> 2) & 3;
    for (let p = n - 1; p > 0; p--) {
      z = words[p - 1];
      const mix = ((((z >>> 5) ^ (y << 2)) + ((y >>> 3) ^ (z << 4))) ^
        ((sum ^ y) + (key[(p & 3) ^ e] ^ z))) >>> 0;
      words[p] = (words[p] - mix) >>> 0;
      y = words[p];
    }
    z = words[n - 1];
    const mix0 = ((((z >>> 5) ^ (y << 2)) + ((y >>> 3) ^ (z << 4))) ^
      ((sum ^ y) + (key[e] ^ z))) >>> 0;
    words[0] = (words[0] - mix0) >>> 0;
    y = words[0];
    sum = (sum - delta) >>> 0;
  }
  const output = [];
  for (let j = 0; j < words.length; j++) {
    const w = words[j];
    output.push(w & 255, (w >>> 8) & 255, (w >>> 16) & 255, (w >>> 24) & 255);
  }
  return bytesToUtf8(output).replace(/\0+$/g, '').trim();
}
function playerPageInfo(rawUrl) {
  const raw = clean(rawUrl);
  const m = /^https?:\/\/([^/?#]+)(\/play\/(?:steam([A-Za-z0-9_-]+)\.html|(wen|pao|mgxl|wlive)\/?))(?:\?([^#]*))?/i.exec(raw);
  if (!m) return null;
  const host = m[1].toLowerCase();
  const allowed = ['play.sportsteam356.com','play.sportsteam368.com','m.sportsteam53.com','m.jw1104.com','play.jgdhds.com'];
  if (allowed.indexOf(host) < 0) return null;
  if (m[3]) return { host: host, path: m[2], type: 'steam', id: m[3] };
  const query = m[5] || '', params = query.split('&');
  let id = '';
  for (let i = 0; i < params.length; i++) {
    const eq = params[i].indexOf('=');
    if (eq < 0 || params[i].slice(0, eq).toLowerCase() !== 'id') continue;
    try { id = decodeURIComponent(params[i].slice(eq + 1).replace(/\+/g, '%20')); }
    catch (_) { id = params[i].slice(eq + 1); }
    break;
  }
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(id)) return null;
  return { host: host, path: m[2] + '?id=' + encodeURIComponent(id) + '&id2=', type: m[4].toLowerCase(), id: id };
}
async function resolveSportsTeam(rawUrl) {
  const info = playerPageInfo(rawUrl);
  if (!info) return null;
  const hosts = [info.host, 'play.sportsteam356.com', 'play.sportsteam368.com',
    'm.sportsteam53.com', 'm.jw1104.com'];
  const seen = Object.create(null);
  let lastStatus = 0;
  for (let i = 0; i < hosts.length; i++) {
    const h = hosts[i];
    if (seen[h]) continue;
    seen[h] = true;
    let html = '';
    let pageOrigin = 'https://' + h;
    try {
      html = await requestText(pageOrigin + info.path, pageOrigin + '/');
    } catch (e) {
      lastStatus = clean(e && e.message ? e.message : e).slice(0, 100);
    }
    // 部分播放器域（sportsteam368 / m.sportsteam53 / jgdhds 等）的设备侧 HTTPS 握手失败，
    // 但 HTTP 页面可公开访问。HTTP 仅用于读取播放器配置；解出的媒体地址仍必须是 HTTPS 且命中 CDN 白名单。
    if (!html) {
      pageOrigin = 'http://' + h;
      try { html = await requestText(pageOrigin + info.path, pageOrigin + '/'); }
      catch (e) { lastStatus = clean(e && e.message ? e.message : e).slice(0, 100); }
    }
    if (!html) continue;
    // steam<ID>.html 是赛事线路详情页：读取 data-play，再按 wen/pao/mgxl 优先级解析。
    if (info.type === 'steam') {
      const channels = [], re = /data-play\s*=\s*(['"])(\/play\/[^'"]+)\1[^>]*>[\s\S]*?<strong[^>]*>([^<]*)<\/strong>/gi;
      let cm;
      while ((cm = re.exec(html)) !== null) {
        const path = cm[2].replace(/&amp;/g, '&');
        const typeMatch = /^\/play\/(wen|pao|mgxl|wlive)\/?\?id=([A-Za-z0-9_-]{1,128})/i.exec(path);
        if (typeMatch) channels.push({ type: typeMatch[1].toLowerCase(), id: typeMatch[2], path: path, name: clean(cm[3]) });
      }
      const order = { wen: 0, pao: 1, mgxl: 2, wlive: 3 };
      channels.sort(function (a, b) { return order[a.type] - order[b.type]; });
      host.log('足球直播赛事线路页：' + JSON.stringify({ host: h, steamId: info.id, pageLength: html.length, channels: channels.length, types: channels.map(function (c) { return c.type; }) }));
      for (let ci = 0; ci < channels.length; ci++) {
        const resolvedChannel = await resolveSportsTeam('https://' + h + channels[ci].path);
        if (resolvedChannel) return resolvedChannel;
      }
      continue;
    }
    const match = /encodedStr\s*=\s*(['"])([A-Za-z0-9+/_=-]{24,})\1/i.exec(html);
    if (!match) {
      host.log('足球直播播放器诊断：' + JSON.stringify({
        type: info.type, host: h, pageLength: html.length,
        encodedStrFound: false, pageTitle: (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [,''])[1].slice(0,80)
      }));
      continue;
    }
    let decoded = '';
    try { decoded = xxteaDecryptBase64(match[2]); }
    catch (e) {
      host.log('足球直播播放器解密失败：' + JSON.stringify({
        type: info.type, host: h, encodedLength: match[2].length,
        error: clean(e && e.message ? e.message : e).slice(0,100)
      }));
      continue;
    }
    let media = '';
    try {
      const json = JSON.parse(decoded);
      if (json && typeof json.url === 'string') media = json.url;
    } catch (_) {}
    if (!media) {
      const normalized = decoded.replace(/\\\//g, '/');
      const urls = normalized.match(/https?:\/\/[^"'\\s<>]+/ig) || [];
      for (let j = 0; j < urls.length; j++) {
        const candidate = urls[j].replace(/[),;]+$/g, '');
        if (/\.m3u8(?:[?#]|$)/i.test(candidate)) { media = candidate; break; }
      }
    }
    host.log('足球直播播放器解析：' + JSON.stringify({
      type: info.type, host: h, encodedLength: match[2].length,
      decodedLength: decoded.length, mediaFound: !!media,
      mediaShape: media ? safeUrlShape(media) : null
    }));
    if (media) return { url: media, referer: pageOrigin + '/' };
  }
  if (lastStatus) host.log('足球直播播放器备用域请求诊断：' + lastStatus);
  return null;
}


// jrs 赛程里的 `getPlayUrl("line1", "<steamId>")` 对应 sportsteam 赛事页：
// `/play/steam<steamId>.html` 返回全部直播线路（含 mgxl/wlive/wen/pao），复用上面的解析器。
const JRS_PLAYER_BASES = ['https://play.sportsteam356.com', 'https://m.sportsteam53.com',
  'http://play.sportsteam368.com', 'http://m.jw1104.com'];
function jrsChannelLines(html, base) {
  const channels = [];
  const re = /data-play\s*=\s*(['"])(\/play\/[^'"]+)\1[^>]*>[\s\S]*?<strong[^>]*>([^<]*)<\/strong>/gi;
  let cm;
  while ((cm = re.exec(html)) !== null) {
    const path = cm[2].replace(/&amp;/g, '&');
    const typeMatch = /^\/play\/(wen|pao|mgxl|wlive)\/?\?id=([A-Za-z0-9_-]{1,128})/i.exec(path);
    if (!typeMatch) continue;
    channels.push({ name: clean(cm[3]) || ('线路 ' + (channels.length + 1)), url: base + path });
  }
  return channels;
}
// 详情线路短缓存：getChannels 取过一次后，resolve 直接复用，不再重复请求详情页。
const DETAIL_LINES_CACHE_MS = 300000;
const detailLinesCache = Object.create(null);
const detailLinesInflight = Object.create(null);
function cachedDetailLines(key, loader) {
  const cached = detailLinesCache[key];
  if (cached && Date.now() - cached.at < DETAIL_LINES_CACHE_MS) return Promise.resolve(cached.items);
  if (detailLinesInflight[key]) return detailLinesInflight[key];
  const task = (async function () {
    const items = await loader();
    if (items && items.length) {
      detailLinesCache[key] = { at: Date.now(), items: items };
      const keys = Object.keys(detailLinesCache);
      if (keys.length > 60) {
        keys.sort(function (a, b) { return detailLinesCache[a].at - detailLinesCache[b].at; });
        for (let i = 0; i < keys.length - 60; i++) delete detailLinesCache[keys[i]];
      }
    }
    return items;
  })();
  detailLinesInflight[key] = task;
  return task.then(function (items) {
    delete detailLinesInflight[key];
    return items;
  }, function (error) {
    delete detailLinesInflight[key];
    throw error;
  });
}
let jrsLastGoodBase = '';
async function jrsDetailLines(steamId) {
  return cachedDetailLines('jrs:' + clean(steamId), function () { return jrsDetailLinesFresh(steamId); });
}
async function jrsDetailLinesFresh(steamId) {
  // idj1 的 host.http 是同步阻塞调用，Promise 并行竞速实际串行执行，
  // 四个域名全请求一遍要叠加四次耗时。改为逐个试、上次成功域名排最前，
  // 第一个解析出线路立即返回；只有失败/无线路才换下一个域名。
  const bases = JRS_PLAYER_BASES.slice();
  if (jrsLastGoodBase) {
    const idx = bases.indexOf(jrsLastGoodBase);
    if (idx > 0) { bases.splice(idx, 1); bases.unshift(jrsLastGoodBase); }
  }
  for (let i = 0; i < bases.length; i++) {
    const base = bases[i];
    let channels = [];
    try {
      const html = await requestText(base + '/play/steam' + steamId + '.html', base + '/', 8000);
      channels = jrsChannelLines(html, base);
      host.log('足球直播 jrs 线路解析：' + JSON.stringify({
        steamId: steamId, base: base, pageLength: html.length, channels: channels.length,
        names: channels.map(function (c) { return c.name; })
      }));
    } catch (e) {
      host.log('足球直播 jrs 赛事页失败：' + JSON.stringify({
        steamId: steamId, base: base, error: clean(e && e.message ? e.message : e).slice(0, 120)
      }));
    }
    if (channels.length) {
      jrsLastGoodBase = base;
      return channels;
    }
  }
  return [];
}
/// 插件设置里的「直播来源」：auto（jrs 优先，88 回退）/ jrs（仅 jrs）/ 88（仅 88）。
/// 仅用于测试 jrs 链路，默认 auto 不影响其他分支。
function sourceMode() {
  const value = clean(host.settings && host.settings.source);
  if (value === '仅 jrs') return 'jrs';
  if (value === '仅 88') return '88';
  return 'auto';
}

// jrs 赛程索引：只用于把 ESPN / 赛程信息匹配到 sportsteam 赛事页（steamId），不请求比分。
const JRS_INDEX_URL = 'https://im-imgs-bucket.oss-accelerate.aliyuncs.com/index.js';
const JRS_INDEX_CACHE_MS = 600000;
let jrsIndexCache = { at: 0, items: [] };
let jrsIndexInflight = null;
function jrsDecodeWrites(raw) {
  let output = '', m;
  // document.write 的参数里可能拼接 getPlayUrl(...)，因此按首个 `');` 结束，而不是只允许纯字符串。
  const re = /document\.write\('([\s\S]*?)'\);/g;
  while ((m = re.exec(raw)) !== null) {
    output += m[1].replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  return output;
}
function jrsParseIndex(raw) {
  const html = jrsDecodeWrites(String(raw || ''));
  const blocks = html.match(/<ul class="item play[^"]*"[^>]*data-lid="[^"]+"[\s\S]*?<\/ul>/gi) || [];
  const items = [];
  for (let i = 0; i < blocks.length; i++) {
    const text = blocks[i];
    const lid = (/data-lid="([^"]+)"/i.exec(text) || [])[1] || '';
    const parts = lid.split(',');
    // data-lid = "<matchId>,<sportId>,<id2>"，只保留足球。
    if (parts.length < 2 || parts[1] !== '1' || !parts[0]) continue;
    const league = decodeHTML(((/<li class="lab_events"[^>]*>[\s\S]*?<span class="name">([^<]+)<\/span>/i.exec(text) || [])[1] || '')).trim();
    const time = ((/<li class="lab_time">([^<]+)<\/li>/i.exec(text) || [])[1] || '').trim();
    const home = decodeHTML(((/<li class="lab_team_home"[\s\S]*?<strong class="name">([^<]*)<\/strong>/i.exec(text) || [])[1] || '')).trim();
    const away = decodeHTML(((/<li class="lab_team_away"[\s\S]*?<strong class="name">([^<]*)<\/strong>/i.exec(text) || [])[1] || '')).trim();
    const steamId = ((/getPlayUrl\("line\d+",\s*"(\d+)"\)/i.exec(text) || [])[1] || '');
    if (!home || !away) continue;
    items.push({ id: parts[0], league: league, time: time, home: home, away: away, steamId: steamId });
  }
  return items;
}
async function jrsIndex() {
  const now = Date.now();
  if (now - jrsIndexCache.at < JRS_INDEX_CACHE_MS) return jrsIndexCache.items;
  if (jrsIndexInflight) return jrsIndexInflight;
  jrsIndexInflight = (async function () {
    try {
      const raw = await requestText(JRS_INDEX_URL + '?_=' + now, ORIGIN + '/');
      const items = jrsParseIndex(raw);
      jrsIndexCache = { at: Date.now(), items: items };
      host.log('足球直播 jrs 赛程索引：' + JSON.stringify({ matches: items.length, withSteamId: items.filter(function (x) { return x.steamId; }).length }));
      return items;
    } finally { jrsIndexInflight = null; }
  })();
  return jrsIndexInflight;
}
function jrsKickoffSlot(text) {
  const m = /^(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2})$/.exec(clean(text));
  if (!m) return null;
  return { month: Number(m[1]), day: Number(m[2]), hour: Number(m[3]), minute: Number(m[4]) };
}
/// 用 App 传入的 liveMatch（ESPN 或 jrs 均可）在 jrs 赛程里找唯一一场比赛。
/// 正常场次按同日、15 分钟和单队命中匹配；日期偏移 1–2 天时按双队或单队+同联赛匹配，歧义时拒绝。
function jrsFindMatch(items, liveMatch, slug, diagnostics) {
  const diag = diagnostics || {};
  function finish(reason, extra) {
    diag.reason = reason;
    if (extra) Object.keys(extra).forEach(function (key) { diag[key] = extra[key]; });
    return null;
  }
  if (!Array.isArray(items) || !items.length || !liveMatch || !liveMatch.home || !liveMatch.away) return finish('invalid-input');
  const home = clean(liveMatch.home.name), away = clean(liveMatch.away.name);
  if (!home || !away) return finish('missing-team-name');
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(liveMatch.matchDate));
  const kickoffMatch = /^(\d{1,2}):(\d{2})$/.exec(clean(liveMatch.kickoff));
  if (!dateMatch) return finish('missing-or-invalid-date');
  const targetMinutes = kickoffMatch ? Number(kickoffMatch[1]) * 60 + Number(kickoffMatch[2]) : null;
  const leagueName = leagueChineseName({ slug: clean(slug || ''), name: clean(liveMatch.league) });
  const targetDate = Date.UTC(Number(dateMatch[1]), Number(dateMatch[2]) - 1, Number(dateMatch[3]));
  const inspected = [], candidates = [];
  items.forEach(function (item) {
    if (!item || !item.home || !item.away) return;
    const apiLeagueContext = clean(slug || liveMatch.league);
    const homeToHome = sameTeamNameInCompetition(home, item.home, apiLeagueContext, item.league);
    const homeToAway = sameTeamNameInCompetition(home, item.away, apiLeagueContext, item.league);
    const awayToHome = sameTeamNameInCompetition(away, item.home, apiLeagueContext, item.league);
    const awayToAway = sameTeamNameInCompetition(away, item.away, apiLeagueContext, item.league);
    const homeHit = homeToHome || homeToAway, awayHit = awayToHome || awayToAway;
    if (!homeHit && !awayHit) return;
    const slot = jrsKickoffSlot(item.time);
    let sourceDayDelta = null;
    if (slot) {
      // JRS index omits the year. Resolve month/day to the nearest year around ESPN's date.
      const years = [Number(dateMatch[1]) - 1, Number(dateMatch[1]), Number(dateMatch[1]) + 1];
      let bestDay = null, bestDistance = Infinity;
      years.forEach(function (year) {
        const candidateDate = Date.UTC(year, slot.month - 1, slot.day);
        const distance = Math.abs(candidateDate - targetDate);
        if (distance < bestDistance) { bestDistance = distance; bestDay = candidateDate; }
      });
      if (bestDay !== null) sourceDayDelta = Math.round((bestDay - targetDate) / 86400000);
    }
    const dualTeam = homeHit && awayHit;
    const direction = dualTeam ? ((homeToHome && awayToAway) ? 'home-away' : 'away-home') :
      (homeHit ? 'home-team-only' : 'away-team-only');
    const leagueMatch = !!(leagueName && item.league &&
      (leagueName.toLowerCase() === item.league.toLowerCase() ||
       leagueName.toLowerCase().indexOf(item.league.toLowerCase()) >= 0 ||
       item.league.toLowerCase().indexOf(leagueName.toLowerCase()) >= 0));
    let timeDelta = null;
    if (slot && targetMinutes !== null && sourceDayDelta !== null) {
      timeDelta = Math.abs(sourceDayDelta * 1440 + slot.hour * 60 + slot.minute - targetMinutes);
    }
    const normalMatch = sourceDayDelta === 0 && timeDelta !== null &&
      timeDelta <= 15 && (homeHit || awayHit);
    // A postponed/shifted fixture can move 1–2 calendar days. Accept either both
    // teams, or one team backed by the same league; ESPN need not expose a postponed flag.
    const shiftedDateMatch = sourceDayDelta !== null && Math.abs(sourceDayDelta) <= 2 &&
      (dualTeam || ((homeHit || awayHit) && leagueMatch));
    const matchType = normalMatch ? (dualTeam ? 'normal-both-teams-time' : 'normal-one-team-time') :
      (shiftedDateMatch ? (dualTeam ? 'shifted-both-teams' : 'shifted-one-team-league') : '');
    const record = {
      id: clean(item.id || item.steamId), home: clean(item.home), away: clean(item.away),
      league: clean(item.league), time: clean(item.time), direction: direction,
      dualTeam: !!dualTeam, dateDeltaDays: sourceDayDelta, timeDeltaMinutes: timeDelta,
      leagueMatch: leagueMatch, matchType: matchType
    };
    inspected.push(record);
    if (normalMatch || shiftedDateMatch) candidates.push({ item: item, record: record });
  });
  diag.candidateCount = candidates.length;
  diag.inspected = inspected.slice(0, 12);
  if (!candidates.length) return finish('no-qualified-team-date-candidate', {
    inspectedCount: inspected.length, normalWindowMinutes: 15, shiftedDateWindowDays: 2
  });
  candidates.forEach(function (candidate) {
    const r = candidate.record;
    candidate.score = (r.dualTeam ? 100 : 50) + (r.leagueMatch ? 20 : 0) +
      (r.dateDeltaDays === 0 ? 15 : 0) +
      (r.timeDeltaMinutes !== null ? Math.max(0, 15 - Math.min(15, r.timeDeltaMinutes)) : 0) -
      (Math.abs(r.dateDeltaDays || 0) * 2);
  });
  candidates.sort(function (a, b) { return b.score - a.score; });
  if (candidates.length > 1 && candidates[0].score === candidates[1].score) {
    return finish('ambiguous-candidates', { topScore: candidates[0].score });
  }
  if (!candidates[0].record.dualTeam && candidates.length > 1 &&
      candidates[0].score - candidates[1].score < 10) {
    return finish('ambiguous-single-team-candidates', { topScore: candidates[0].score });
  }
  diag.reason = 'matched';
  diag.matchDirection = candidates[0].record.direction;
  diag.matchType = candidates[0].record.matchType;
  diag.timeDeltaMinutes = candidates[0].record.timeDeltaMinutes;
  diag.dateDeltaDays = candidates[0].record.dateDeltaDays;
  diag.selectedId = clean(candidates[0].item.id || candidates[0].item.steamId);
  return candidates[0].item;
}
function jrsLinesFromChannels(channels) {
  return channels.map(function (channel, index) {
    return { id: 'jrs-line-' + (index + 1), name: sourceTaggedName('JRS', channel.name),
      episodes: [{ id: 'jrs:' + channel.url, name: sourceTaggedName('JRS', channel.name) }] };
  });
}
function jrsTitle(matchInfo) {
  if (!matchInfo || !matchInfo.home || !matchInfo.away) return '足球赛事';
  const home = teamChineseName(clean(matchInfo.home.name)) || clean(matchInfo.home.name);
  const away = teamChineseName(clean(matchInfo.away.name)) || clean(matchInfo.away.name);
  const league = leagueChineseName({ slug: '', name: clean(matchInfo.league) });
  return [home + ' vs ' + away, league].filter(Boolean).join(' · ');
}



// worldcup26.ir 免费比分 API。只用于赛事数据；88看球 ID 仍是唯一播放线路 ID。
const SCORE_API = 'https://worldcup26.ir/get/soccer';
let scoreLeagueCache = { at: 0, items: [] };
let scoreLeagueInflight = null;
const scoreBoardCache = Object.create(null);
const scoreBoardInflight = Object.create(null);
const SCORE_CACHE_MS = 30000;
function scoreDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(value));
  if (m) return m[1] + m[2] + m[3];
  return apiDateParts(new Date().toISOString()).date.replace(/-/g, '');
}
function scoreDateOffset(offset) {
  const d = new Date(Date.now() + Number(offset || 0) * 86400000);
  return apiDateParts(d.toISOString()).date.replace(/-/g, '');
}
function apiDateParts(value) {
  const raw = clean(value);
  // API 的纯日期是赛事日历日期，不做时区换算。
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return { date: raw, kickoff: '', source: 'date-only' };
  // 带 Z/偏移的值按真实时间戳解析，并统一按中国观赛时区展示。
  // API 返回不带时区的日期时间时，按 UTC 解释，避免随设备所在地区改变比赛日。
  const hasZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
  const normalized = hasZone ? raw : (/[T ]\d{2}:\d{2}/.test(raw) ? raw.replace(' ', 'T') + 'Z' : raw);
  const d = new Date(normalized);
  if (!isFinite(d.getTime())) return { date: raw.slice(0, 10), kickoff: '', source: 'unparsed' };
  // 不依赖 Intl 时区数据库；固定转换为 UTC+8，避免 iOS JavaScriptCore 回退到 UTC。
  const shanghai = new Date(d.getTime() + 8 * 60 * 60 * 1000);
  const pad = function (n) { return ('0' + n).slice(-2); };
  return {
    date: shanghai.getUTCFullYear() + '-' + pad(shanghai.getUTCMonth() + 1) + '-' + pad(shanghai.getUTCDate()),
    kickoff: pad(shanghai.getUTCHours()) + ':' + pad(shanghai.getUTCMinutes()),
    source: hasZone ? 'timestamp-with-zone' : 'timestamp-assumed-utc'
  };
}
async function scoreJson(url) {
  const res = await host.http.request({ url: url,
    headers: { 'Accept': 'application/json', 'User-Agent': UA },
    timeout: 12000, cloudflare: 'off' });
  if (!res || res.status < 200 || res.status >= 300) throw new Error('比分 API HTTP ' + (res ? res.status : 0));
  if (res.body && typeof res.body === 'object') return res.body;
  return JSON.parse(String(res.body || '{}'));
}
function scoreLeagueSlug(value) {
  const raw = clean(value).replace(/^\/+|\/+$/g, '');
  return /^[a-z0-9][a-z0-9.-]{1,63}$/i.test(raw) && !/^\d+$/.test(raw) ? raw : '';
}
function scoreLeagueRecord(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const nested = raw.league && typeof raw.league === 'object' ? raw.league :
    (raw.competition && typeof raw.competition === 'object' ? raw.competition : {});
  const slug = scoreLeagueSlug(raw.slug || raw.leagueSlug || raw.league_slug ||
    raw.path || raw.key || nested.slug || nested.leagueSlug || nested.league_slug ||
    raw.id || nested.id);
  const name = clean(raw.name || raw.displayName || raw.display_name ||
    raw.leagueName || raw.league_name || raw.title || raw.shortName ||
    nested.name || nested.displayName || nested.display_name ||
    nested.leagueName || nested.league_name || nested.title || nested.shortName);
  const abbreviation = clean(raw.abbreviation || raw.shortName || raw.short_name ||
    raw.code || nested.abbreviation || nested.shortName || nested.short_name || nested.code);
  if (!slug || slug.indexOf('.') < 0 || slug === 'season' || (!name && !abbreviation)) return null;
  return { slug: slug, name: name, abbreviation: abbreviation,
    country: clean(raw.country || raw.countryName || raw.country_name || nested.country || nested.countryName),
    kind: clean(raw.kind || raw.type || nested.kind || nested.type),
    logo: clean(raw.logo || raw.logos && raw.logos[0] && (raw.logos[0].href || raw.logos[0].url) || nested.logo || ''),
    coverage: raw.coverage && typeof raw.coverage === 'object' ? raw.coverage : null };
}
function collectScoreLeagues(value, output, depth) {
  if (!value || depth > 6) return;
  if (Array.isArray(value)) {
    value.forEach(function (item) { collectScoreLeagues(item, output, depth + 1); });
    return;
  }
  if (typeof value !== 'object') return;
  const row = scoreLeagueRecord(value);
  if (row) output.push(row);
  const containers = ['leagues', 'items', 'competitions', 'competition', 'data', 'results',
    'response', 'entries', 'records', 'list', 'content'];
  const known = Object.create(null);
  for (let i = 0; i < containers.length; i++) {
    const key = containers[i];
    known[key] = true;
    const child = value[key];
    if (child && typeof child === 'object') collectScoreLeagues(child, output, depth + 1);
  }
  // Some catalog responses are keyed by slug instead of returning a leagues array.
  Object.keys(value).forEach(function (key) {
    const child = value[key];
    if (known[key] || !child || typeof child !== 'object' || Array.isArray(child) ||
        !/^[a-z0-9][a-z0-9.-]{1,63}$/i.test(key)) return;
    const keyed = {};
    Object.keys(child).forEach(function (field) { keyed[field] = child[field]; });
    if (!keyed.slug && !keyed.id) keyed.slug = key;
    const row = scoreLeagueRecord(keyed);
    if (row) output.push(row);
  });
}
async function scoreLeagues() {
  // 联赛目录直接由 ESPN league slug → 中文名称映射表生成。
  // 不再请求 worldcup26.ir/leagues，避免第三方目录缺项导致 FIFA 青年赛事被拦截。
  if (Date.now() - scoreLeagueCache.at < 600000 && scoreLeagueCache.items.length) return scoreLeagueCache.items;
  const items = Object.keys(LEAGUE_CHINESE_NAMES)
    .filter(function (slug) {
      // 只把 ESPN 实际 league slug 当作接口路径；英文/中文别名仅用于展示匹配。
      return /^[a-z0-9]+(?:\.[a-z0-9]+)+$/i.test(slug) && slug !== 'j.league';
    })
    .map(function (slug) {
      return { slug: slug, name: LEAGUE_CHINESE_NAMES[slug], abbreviation: '', country: '', kind: 'soccer' };
    });
  scoreLeagueCache = { at: Date.now(), items: items };
  host.log('足球直播 ESPN 联赛映射表：' + JSON.stringify({
    mappedCount: items.length,
    youth: items.filter(function (item) { return /^fifa\.world\.u(17|20|23)$/.test(item.slug); }).map(function (item) { return item.slug; })
  }));
  return items;
}
async function loadScoreboardEvents(slug, date) {
  const key = slug + '|' + date;
  const cached = scoreBoardCache[key];
  if (cached && Date.now() - cached.at < SCORE_CACHE_MS) return cached.events;
  if (scoreBoardInflight[key]) return scoreBoardInflight[key];
  const task = (async function () {
    const data = await scoreJson(SCORE_API + '/' + encodeURIComponent(slug) + '/scoreboard?dates=' + date);
    const events = scoreboardEvents(data);
    scoreBoardCache[key] = { at: Date.now(), events: events };
    return events;
  })();
  scoreBoardInflight[key] = task;
  try { return await task; }
  finally { delete scoreBoardInflight[key]; }
}
// BEGIN GENERATED FOOTBALL TEAM DATA — edit data/football-team-names-zh.json instead.
const TEAM_CHINESE_NAMES = {
  "arsenal": "阿森纳",
  "astonvilla": "阿斯顿维拉",
  "bournemouth": "伯恩茅斯",
  "brentford": "布伦特福德",
  "brighton": "布莱顿",
  "brightonandhovealbion": "布莱顿",
  "burnley": "伯恩利",
  "chelsea": "切尔西",
  "crystalpalace": "水晶宫",
  "everton": "埃弗顿",
  "fulham": "富勒姆",
  "leedsunited": "利兹联",
  "liverpool": "利物浦",
  "manchestercity": "曼城",
  "manchesterunited": "曼联",
  "newcastleunited": "纽卡斯尔联",
  "nottinghamforest": "诺丁汉森林",
  "sunderland": "桑德兰",
  "tottenhamhotspur": "托特纳姆热刺",
  "westhamunited": "西汉姆联",
  "wolves": "狼队",
  "wolverhamptonwanderers": "狼队",
  "ipswichtown": "伊普斯维奇",
  "leicestercity": "莱斯特城",
  "barcelona": "巴塞罗那",
  "realmadrid": "皇家马德里",
  "atleticomadrid": "马德里竞技",
  "elche": "埃尔切",
  "girona": "赫罗纳",
  "sevilla": "塞维利亚",
  "valencia": "瓦伦西亚",
  "villarreal": "比利亚雷亚尔",
  "realbetis": "皇家贝蒂斯",
  "athleticclub": "毕尔巴鄂竞技",
  "realsociedad": "皇家社会",
  "osasuna": "奥萨苏纳",
  "celtavigo": "塞尔塔",
  "getafe": "赫塔费",
  "mallorca": "马略卡",
  "espanyol": "西班牙人",
  "alaves": "阿拉维斯",
  "rayovallecano": "巴列卡诺",
  "laspalmas": "拉斯帕尔马斯",
  "valladolid": "巴拉多利德",
  "leganes": "莱加内斯",
  "bayernmunich": "拜仁慕尼黑",
  "bayern": "拜仁慕尼黑",
  "borussiadortmund": "多特蒙德",
  "dortmund": "多特蒙德",
  "rbleipzig": "莱比锡",
  "bayerleverkusen": "勒沃库森",
  "leverkusen": "勒沃库森",
  "eintrachtfrankfurt": "法兰克福",
  "stuttgart": "斯图加特",
  "hoffenheim": "霍芬海姆",
  "wolfsburg": "沃尔夫斯堡",
  "freiburg": "弗赖堡",
  "mainz": "美因茨",
  "augsburg": "奥格斯堡",
  "werderbremen": "云达不来梅",
  "unionberlin": "柏林联合",
  "borussiamonchengladbach": "门兴格拉德巴赫",
  "schalke04": "沙尔克04",
  "hamburg": "汉堡",
  "juventus": "尤文图斯",
  "inter": "国际米兰",
  "intermilan": "国际米兰",
  "milan": "AC米兰",
  "acmilan": "AC米兰",
  "napoli": "那不勒斯",
  "roma": "罗马",
  "lazio": "拉齐奥",
  "atalanta": "亚特兰大",
  "fiorentina": "佛罗伦萨",
  "bologna": "博洛尼亚",
  "torino": "都灵",
  "udinese": "乌迪内斯",
  "genoa": "热那亚",
  "cagliari": "卡利亚里",
  "lecce": "莱切",
  "sassuolo": "萨索洛",
  "parma": "帕尔马",
  "como": "科莫",
  "empoli": "恩波利",
  "venezia": "威尼斯",
  "parissaintgermain": "巴黎圣日耳曼",
  "psg": "巴黎圣日耳曼",
  "marseille": "马赛",
  "lyon": "里昂",
  "monaco": "摩纳哥",
  "lille": "里尔",
  "rennes": "雷恩",
  "nice": "尼斯",
  "lens": "朗斯",
  "strasbourg": "斯特拉斯堡",
  "toulouse": "图卢兹",
  "nantes": "南特",
  "reims": "兰斯",
  "montpellier": "蒙彼利埃",
  "brest": "布雷斯特",
  "lorient": "洛里昂",
  "saintetienne": "圣埃蒂安",
  "ajax": "阿贾克斯",
  "psv": "埃因霍温",
  "psveindhoven": "埃因霍温",
  "feyenoord": "费耶诺德",
  "twente": "特温特",
  "azalkmaar": "阿尔克马尔",
  "benfica": "本菲卡",
  "porto": "波尔图",
  "sportingcp": "葡萄牙体育",
  "celtic": "凯尔特人",
  "rangers": "格拉斯哥流浪者",
  "norwichcity": "诺维奇",
  "middlesbrough": "米德尔斯堡",
  "sheffieldunited": "谢菲联",
  "sheffieldwednesday": "谢菲尔德星期三",
  "westbromwichalbion": "西布罗姆维奇",
  "stokecity": "斯托克城",
  "blackburnrovers": "布莱克本",
  "queensparkrangers": "女王公园巡游者",
  "watford": "沃特福德",
  "derbycounty": "德比郡",
  "portsmouth": "朴茨茅斯",
  "swansea": "斯旺西",
  "cardiffcity": "卡迪夫城",
  "bristolcity": "布里斯托城",
  "millwall": "米尔沃尔",
  "prestonnorthend": "普雷斯顿",
  "oxfordunited": "牛津联",
  "lutontown": "卢顿",
  "coventrycity": "考文垂",
  "hullcity": "赫尔城",
  "intermiami": "迈阿密国际",
  "losangelesfc": "洛杉矶FC",
  "losangelesgalaxy": "洛杉矶银河",
  "stlouiscity": "圣路易斯城",
  "nagoyagrampus": "名古屋鲸八",
  "avispafukuoka": "福冈黄蜂",
  "seattlesounders": "西雅图海湾人",
  "atlantaunited": "亚特兰大联",
  "newyorkcityfc": "纽约城",
  "newyorkredbulls": "纽约红牛",
  "afghanistan": "阿富汗",
  "albania": "阿尔巴尼亚",
  "algeria": "阿尔及利亚",
  "americansamoa": "美属萨摩亚",
  "andorra": "安道尔",
  "angola": "安哥拉",
  "anguilla": "安圭拉",
  "antiguaandbarbuda": "安提瓜和巴布达",
  "argentina": "阿根廷",
  "armenia": "亚美尼亚",
  "aruba": "阿鲁巴",
  "australia": "澳大利亚",
  "austria": "奥地利",
  "azerbaijan": "阿塞拜疆",
  "bahamas": "巴哈马",
  "bahrain": "巴林",
  "bangladesh": "孟加拉国",
  "barbados": "巴巴多斯",
  "belarus": "白俄罗斯",
  "belgium": "比利时",
  "belize": "伯利兹",
  "benin": "贝宁",
  "bermuda": "百慕大",
  "bhutan": "不丹",
  "bolivia": "玻利维亚",
  "bonaire": "博奈尔",
  "bosniaandherzegovina": "波黑",
  "botswana": "博茨瓦纳",
  "brazil": "巴西",
  "britishvirginislands": "英属维尔京群岛",
  "brunei": "文莱",
  "bulgaria": "保加利亚",
  "burkinafaso": "布基纳法索",
  "burundi": "布隆迪",
  "cambodia": "柬埔寨",
  "cameroon": "喀麦隆",
  "canada": "加拿大",
  "capeverde": "佛得角",
  "caymanislands": "开曼群岛",
  "centralafricanrepublic": "中非",
  "chad": "乍得",
  "chile": "智利",
  "china": "中国",
  "chinesetaipei": "中国台北",
  "colombia": "哥伦比亚",
  "comoros": "科摩罗",
  "congo": "刚果",
  "cookislands": "库克群岛",
  "costarica": "哥斯达黎加",
  "croatia": "克罗地亚",
  "cuba": "古巴",
  "curacao": "库拉索",
  "cyprus": "塞浦路斯",
  "czechia": "捷克",
  "czechrepublic": "捷克",
  "denmark": "丹麦",
  "djibouti": "吉布提",
  "dominica": "多米尼克",
  "dominicanrepublic": "多米尼加",
  "drcongo": "刚果民主共和国",
  "ecuador": "厄瓜多尔",
  "egypt": "埃及",
  "elsalvador": "萨尔瓦多",
  "england": "英格兰",
  "equatorialguinea": "赤道几内亚",
  "eritrea": "厄立特里亚",
  "estonia": "爱沙尼亚",
  "eswatini": "斯威士兰",
  "ethiopia": "埃塞俄比亚",
  "faroeislands": "法罗群岛",
  "fiji": "斐济",
  "finland": "芬兰",
  "france": "法国",
  "frenchguiana": "法属圭亚那",
  "gabon": "加蓬",
  "gambia": "冈比亚",
  "georgia": "格鲁吉亚",
  "germany": "德国",
  "ghana": "加纳",
  "gibraltar": "直布罗陀",
  "greece": "希腊",
  "grenada": "格林纳达",
  "guadeloupe": "瓜德罗普",
  "guam": "关岛",
  "guatemala": "危地马拉",
  "guinea": "几内亚",
  "guineabissau": "几内亚比绍",
  "guyana": "圭亚那",
  "haiti": "海地",
  "honduras": "洪都拉斯",
  "hongkong": "中国香港",
  "hungary": "匈牙利",
  "iceland": "冰岛",
  "india": "印度",
  "indonesia": "印度尼西亚",
  "iran": "伊朗",
  "iraq": "伊拉克",
  "ireland": "爱尔兰",
  "israel": "以色列",
  "italy": "意大利",
  "ivorycoast": "科特迪瓦",
  "jamaica": "牙买加",
  "japan": "日本",
  "jordan": "约旦",
  "kazakhstan": "哈萨克斯坦",
  "kenya": "肯尼亚",
  "kosovo": "科索沃",
  "kuwait": "科威特",
  "kyrgyzstan": "吉尔吉斯斯坦",
  "laos": "老挝",
  "latvia": "拉脱维亚",
  "lebanon": "黎巴嫩",
  "lesotho": "莱索托",
  "liberia": "利比里亚",
  "libya": "利比亚",
  "liechtenstein": "列支敦士登",
  "lithuania": "立陶宛",
  "luxembourg": "卢森堡",
  "macau": "中国澳门",
  "madagascar": "马达加斯加",
  "malawi": "马拉维",
  "malaysia": "马来西亚",
  "maldives": "马尔代夫",
  "mali": "马里",
  "malta": "马耳他",
  "martinique": "马提尼克",
  "mauritania": "毛里塔尼亚",
  "mauritius": "毛里求斯",
  "mexico": "墨西哥",
  "moldova": "摩尔多瓦",
  "mongolia": "蒙古",
  "montenegro": "黑山",
  "montserrat": "蒙特塞拉特",
  "morocco": "摩洛哥",
  "mozambique": "莫桑比克",
  "myanmar": "缅甸",
  "namibia": "纳米比亚",
  "nepal": "尼泊尔",
  "netherlands": "荷兰",
  "newcaledonia": "新喀里多尼亚",
  "newzealand": "新西兰",
  "nicaragua": "尼加拉瓜",
  "niger": "尼日尔",
  "nigeria": "尼日利亚",
  "northkorea": "朝鲜",
  "northmacedonia": "北马其顿",
  "northernireland": "北爱尔兰",
  "norway": "挪威",
  "oman": "阿曼",
  "pakistan": "巴基斯坦",
  "palestine": "巴勒斯坦",
  "panama": "巴拿马",
  "papuanewguinea": "巴布亚新几内亚",
  "paraguay": "巴拉圭",
  "peru": "秘鲁",
  "philippines": "菲律宾",
  "poland": "波兰",
  "portugal": "葡萄牙",
  "puertorico": "波多黎各",
  "qatar": "卡塔尔",
  "romania": "罗马尼亚",
  "russia": "俄罗斯",
  "rwanda": "卢旺达",
  "samoa": "萨摩亚",
  "sanmarino": "圣马力诺",
  "saotomeandprincipe": "圣多美和普林西比",
  "saudiarabia": "沙特阿拉伯",
  "scotland": "苏格兰",
  "senegal": "塞内加尔",
  "serbia": "塞尔维亚",
  "seychelles": "塞舌尔",
  "sierraleone": "塞拉利昂",
  "singapore": "新加坡",
  "sintmaarten": "荷属圣马丁",
  "slovakia": "斯洛伐克",
  "slovenia": "斯洛文尼亚",
  "solomonislands": "所罗门群岛",
  "somalia": "索马里",
  "southafrica": "南非",
  "southkorea": "韩国",
  "southsudan": "南苏丹",
  "spain": "西班牙",
  "srilanka": "斯里兰卡",
  "stkittsandnevis": "圣基茨和尼维斯",
  "stlucia": "圣卢西亚",
  "stvincentandthegrenadines": "圣文森特和格林纳丁斯",
  "sudan": "苏丹",
  "suriname": "苏里南",
  "sweden": "瑞典",
  "switzerland": "瑞士",
  "syria": "叙利亚",
  "tahiti": "塔希提",
  "tajikistan": "塔吉克斯坦",
  "tanzania": "坦桑尼亚",
  "thailand": "泰国",
  "timorleste": "东帝汶",
  "togo": "多哥",
  "tonga": "汤加",
  "trinidadandtobago": "特立尼达和多巴哥",
  "tunisia": "突尼斯",
  "turkey": "土耳其",
  "turkmenistan": "土库曼斯坦",
  "turksandcaicos": "特克斯和凯科斯群岛",
  "uganda": "乌干达",
  "ukraine": "乌克兰",
  "unitedarabemirates": "阿联酋",
  "unitedstates": "美国",
  "uruguay": "乌拉圭",
  "usvirginislands": "美属维尔京群岛",
  "uzbekistan": "乌兹别克斯坦",
  "vanuatu": "瓦努阿图",
  "venezuela": "委内瑞拉",
  "vietnam": "越南",
  "wales": "威尔士",
  "yemen": "也门",
  "zambia": "赞比亚",
  "zimbabwe": "津巴布韦",
  "phnompenhcrown": "金边皇冠",
  "shanghaiport": "上海海港",
  "shanghaishenhua": "上海申花",
  "shandongtaishan": "山东泰山",
  "chengdurongcheng": "成都蓉城",
  "beijingguoan": "北京国安",
  "tianjinjinmentiger": "天津津门虎",
  "zhejiangfc": "浙江队",
  "henanfc": "河南队",
  "qingdaohainiu": "青岛海牛",
  "qingdaowestcoast": "青岛西海岸",
  "yunnanyukun": "云南玉昆",
  "dalianyingbo": "大连英博",
  "chongqingtonglianglong": "重庆铜梁龙",
  "shenzhenpengcity": "深圳新鹏城",
  "wuhantownsthree": "武汉三镇",
  "meizhouhakka": "梅州客家",
  "levante": "莱万特",
  "malaga": "马拉加",
  "racingsantander": "桑坦德竞技",
  "deportivolacoruna": "拉科鲁尼亚",
  "frosinone": "弗罗西诺内",
  "monza": "蒙扎",
  "fckoln": "科隆",
  "koln": "科隆",
  "elversberg": "埃尔弗斯贝格",
  "paderborn": "帕德博恩",
  "angers": "昂热",
  "auxerre": "欧塞尔",
  "lehavre": "勒阿弗尔",
  "lemans": "勒芒",
  "parisfc": "巴黎FC",
  "troyes": "特鲁瓦",
  "parisfootballclub": "巴黎FC",
  "liaoningtieren": "辽宁铁人",
  "newenglandrevolution": "新英格兰革命",
  "columbuscrew": "哥伦布机员",
  "bengalurufc": "班加罗尔",
  "chennaiyinfc": "清奈泰坦",
  "churchillbrothers": "丘吉尔兄弟",
  "eastbengal": "东孟加拉",
  "fcgoa": "果阿",
  "interkashi": "喀什国际",
  "keralablasters": "喀拉拉爆破手",
  "mohunbagansupergiant": "莫亨巴根超级巨人",
  "mumbaicityfc": "孟买城",
  "northeastunitedfc": "东北联",
  "odishafc": "奥里萨",
  "punjabfc": "旁遮普",
  "sportingclubdelhi": "德里体育俱乐部",
  "alhilal": "利雅得新月",
  "alnassr": "利雅得胜利",
  "alqadsiah": "卡迪西亚",
  "alahli": "吉达国民",
  "alittihad": "吉达联合",
  "neomsc": "尼奥姆",
  "alshabab": "利雅得青年",
  "alettifaq": "达曼协作",
  "alkholood": "阿尔科鲁德",
  "alkhaleej": "赛哈特海湾",
  "diriyah": "迪里耶",
  "alfayha": "费哈",
  "alhazem": "哈森姆",
  "alriyadh": "利雅得",
  "alfaisaly": "费萨里",
  "alfateh": "哈萨征服",
  "altaawoun": "布赖代合作",
  "abha": "艾卜哈",
  "aldiriyah": "迪里耶",
  "energiecottbus": "科特布斯",
  "holsteinkiel": "荷尔斯泰因",
  "1nurnberg": "纽伦堡",
  "vflosnabruck": "奥斯纳布吕克",
  "stpauli": "圣保利",
  "herthaberlin": "柏林赫塔",
  "karlsruher": "卡尔斯鲁厄",
  "dynamodresden": "德累斯顿",
  "arminiabielefeld": "比勒菲尔德",
  "birminghamcity": "伯明翰",
  "southampton": "南安普顿",
  "fenerbahce": "费内巴切",
  "galatasaray": "加拉塔萨雷",
  "trabzonspor": "特拉布宗体育",
  "kasimpasa": "卡斯帕萨",
  "goztepe": "哥兹塔比",
  "amedsfk": "阿梅德体育",
  "konyaspor": "科尼亚",
  "eyupspor": "埃于普体育",
  "istanbulbasaksehir": "巴沙克谢希尔",
  "erzurumbb": "埃尔祖鲁姆体育",
  "telstar": "特尔斯达",
  "willemii": "威廉二世",
  "cdsabadell": "萨瓦德尔",
  "clermontfoot": "克莱蒙",
  "vancouverwhitecaps": "温哥华白浪",
  "sydney": "悉尼FC",
  "perthglory": "珀斯光荣",
  "wellingtonphoenix": "惠灵顿凤凰",
  "auckland": "奥克兰FC",
  "brisbaneroar": "布里斯班狮吼",
  "westernsydneywanderers": "西悉尼流浪者",
  "melbournecity": "墨尔本城",
  "melbournevictory": "墨尔本胜利",
  "kyotosanga": "京都不死鸟",
  "fagianookayama": "冈山绿雉",
  "jefunitedichiharachiba": "千叶市原",
  "cerezoosaka": "大阪樱花",
  "sanfreccehiroshima": "广岛三箭",
  "mitohollyhock": "水户蜀葵",
  "tokyo": "FC东京",
  "vvarennagasaki": "长崎航海",
  "urawareddiamonds": "浦和红钻",
  "shimizuspulse": "清水心跳",
  "visselkobe": "神户胜利船",
  "yokohamafmarinos": "横滨水手",
  "kashimaantlers": "鹿岛鹿角",
  "gambaosaka": "大阪钢巴",
  "kawasakifrontale": "川崎前锋",
  "kashiwareysol": "柏太阳神",
  "machidazelvia": "町田泽维亚",
  "tokyoverdy": "东京绿茵",
  "volosnfc": "沃洛斯NPS",
  "levadiakos": "莱瓦贾科斯",
  "farulconstanta": "法鲁尔",
  "arges": "阿格斯",
  "csikszereda": "FK米耶尔库雷亚丘克",
  "boltonwanderers": "博尔顿",
  "charltonathletic": "查尔顿",
  "lincolncity": "林肯城",
  "wrexham": "雷克瑟姆",
  "albacete": "阿尔瓦塞特",
  "tenerife": "特内里费",
  "realoviedo": "皇家奥维耶多",
  "cadiz": "加的斯",
  "sportinggijon": "希洪竞技",
  "castellon": "卡斯特利翁",
  "granada": "格拉纳达",
  "celtafortuna": "塞尔塔B队",
  "eldense": "埃尔登塞",
  "1heidenheim1846": "海登海姆",
  "heidenheim": "海登海姆",
  "tsveintrachtbraunschweig": "不伦瑞克",
  "eintrachtbraunschweig": "不伦瑞克",
  "braunschweig": "不伦瑞克",
  "hannover96": "汉诺威96",
  "kaiserslautern": "凯泽斯劳滕",
  "darmstadt98": "达姆施塔特",
  "darmstadt": "达姆施塔特",
  "spvgggreutherfurth": "菲尔特",
  "greutherfurth": "菲尔特",
  "catanzaro": "卡坦扎罗",
  "arezzo": "阿雷佐",
  "palermo": "巴勒莫",
  "virtusentella": "恩特拉",
  "necnijmegen": "奈梅亨",
  "adodenhaag": "海牙",
  "cambuur": "坎布尔",
  "groningen": "格罗宁根",
  "goaheadeagles": "前进之鹰",
  "peczwolle": "兹沃勒",
  "cdnacional": "马德拉国民",
  "moreirense": "莫雷拉人",
  "estrela": "阿马多拉之星",
  "maritimo": "马里迪莫",
  "santaclara": "圣克拉拉",
  "vitoriadeguimaraes": "吉马良斯胜利",
  "rioave": "里奥阿维",
  "famalicao": "法马利康",
  "aberdeen": "阿伯丁",
  "heartofmidlothian": "哈茨",
  "genclerbirligi": "青年联合",
  "corum": "乔鲁姆",
  "samsunspor": "萨姆松体育",
  "gaziantep": "加济安泰普",
  "besiktas": "贝西克塔斯",
  "caykurrizespor": "里泽体育",
  "kocaelispor": "科贾埃利体育",
  "standardliege": "标准列日",
  "anderlecht": "安德莱赫特",
  "sinttruidense": "圣特雷登",
  "kortrijk": "科特赖克",
  "brugge": "布鲁日",
  "westerlo": "韦斯特洛",
  "kaagent": "根特",
  "adelaideunited": "阿德莱德联",
  "newcastlejets": "纽卡斯尔喷气机",
  "macarthur": "麦克阿瑟",
  "centralcoastmariners": "中央海岸水手",
  "olympiacos": "奥林匹亚科斯",
  "panetolikos": "帕纳多里科斯",
  "panathinaikos": "帕纳辛奈科斯",
  "iraklis": "伊拉克利斯",
  "oficrete": "OFI克里特",
  "kalamata": "卡拉马塔",
  "aris": "阿里斯",
  "aekathens": "雅典AEK"
};
const TEAM_MATCH_ALIASES = {
  "staderennais": "rennes",
  "rennes": "rennes",
  "雷恩": "rennes",
  "toulousefc": "toulouse",
  "toulouse": "toulouse",
  "图卢兹": "toulouse",
  "曼联": "manchesterunited",
  "曼彻斯特联": "manchesterunited",
  "manutd": "manchesterunited",
  "曼城": "manchestercity",
  "曼彻斯特城": "manchestercity",
  "mancity": "manchestercity",
  "利兹": "leedsunited",
  "利兹联": "leedsunited",
  "leeds": "leedsunited",
  "伊普斯维奇": "ipswichtown",
  "伊普斯维奇镇": "ipswichtown",
  "ipswich": "ipswichtown",
  "布莱顿霍夫阿尔比恩": "brighton",
  "brightonhovealbion": "brighton",
  "brightonandhovealbion": "brighton",
  "纽卡斯尔": "newcastleunited",
  "纽卡斯尔联": "newcastleunited",
  "newcastle": "newcastleunited",
  "热刺": "tottenhamhotspur",
  "托特纳姆热刺": "tottenhamhotspur",
  "tottenham": "tottenhamhotspur",
  "spurs": "tottenhamhotspur",
  "赫尔": "hullcity",
  "赫尔城": "hullcity",
  "hull": "hullcity",
  "诺丁汉森林": "nottinghamforest",
  "nottmforest": "nottinghamforest",
  "巴黎": "parissaintgermain",
  "国米": "inter",
  "国际米兰": "inter",
  "intermilan": "inter",
  "lafc": "losangelesfc",
  "losangeles": "losangelesfc",
  "losangelesfootballclub": "losangelesfc",
  "洛杉矶": "losangelesfc",
  "stlcity": "stlouiscity",
  "saintlouiscity": "stlouiscity",
  "圣路易斯城": "stlouiscity",
  "ac米兰": "milan",
  "acmilan": "milan",
  "皇马": "realmadrid",
  "巴萨": "barcelona",
  "马竞": "atleticomadrid",
  "atleticodemadrid": "atleticomadrid",
  "毕尔巴鄂": "athleticclub",
  "狼队": "wolves",
  "wolverhamptonwanderers": "wolves",
  "拜仁": "bayernmunich",
  "多特": "borussiadortmund",
  "莱比锡红牛": "rbleipzig",
  "葡萄牙体育": "sportingcp",
  "迈阿密国际": "intermiami",
  "色格拉布鲁日": "cerclebrugge",
  "cerclebruggeksv": "cerclebrugge",
  "梅赫伦": "mechelen",
  "kvmechelen": "mechelen",
  "mechelen": "mechelen",
  "machidazelvia": "machidazelvia",
  "町田泽维亚": "machidazelvia",
  "町田泽維亞": "machidazelvia",
  "町田泽维亚队": "machidazelvia",
  "tokyoverdy1969": "tokyoverdy",
  "tokyoverdy": "tokyoverdy",
  "东京绿茵": "tokyoverdy",
  "東京綠茵": "tokyoverdy",
  "东京verdy": "tokyoverdy",
  "皇家安特卫普": "royalantwerp",
  "royalantwerpfc": "royalantwerp",
  "圣吉罗斯联合": "unionsg",
  "unionstgilloise": "unionsg",
  "manunited": "manchesterunited",
  "manchesterutd": "manchesterunited",
  "考文垂城": "coventrycity",
  "manchesterunitedfc": "manchesterunited",
  "manchesterunitedfootballclub": "manchesterunited",
  "manchestercityfc": "manchestercity",
  "newcastleutd": "newcastleunited",
  "newcastleunitedfc": "newcastleunited",
  "spursfc": "tottenhamhotspur",
  "tottenhamhotspurfc": "tottenhamhotspur",
  "westham": "westhamunited",
  "westhamfc": "westhamunited",
  "wolvesfc": "wolves",
  "wolverhampton": "wolves",
  "brightonhove": "brighton",
  "brightonandhove": "brighton",
  "nottingham": "nottinghamforest",
  "forest": "nottinghamforest",
  "psg": "parissaintgermain",
  "parissg": "parissaintgermain",
  "parisfc": "parisfc",
  "intermilano": "inter",
  "internazionale": "inter",
  "fcinter": "inter",
  "bayernmuenchen": "bayernmunich",
  "bayernmunchen": "bayernmunich",
  "bvb": "borussiadortmund",
  "athleticbilbao": "athleticclub",
  "athleticdebilbao": "athleticclub",
  "atletico": "atleticomadrid",
  "sportinglisbon": "sportingcp",
  "sportingclubeportugal": "sportingcp",
  "ajaxamsterdam": "ajax",
  "afcajax": "ajax",
  "nycfc": "newyorkcityfc",
  "newyorkcity": "newyorkcityfc",
  "nyredbulls": "newyorkredbulls",
  "newyorkredbull": "newyorkredbulls",
  "nagoyagrampus": "nagoyagrampus",
  "nagoyagrampuseight": "nagoyagrampus",
  "名古屋鲸八": "nagoyagrampus",
  "名古屋鲸鱼": "nagoyagrampus",
  "名古屋鲸": "nagoyagrampus",
  "avispafukuoka": "avispafukuoka",
  "avispa": "avispafukuoka",
  "machida": "machidazelvia",
  "福冈黄蜂": "avispafukuoka",
  "福岡黃蜂": "avispafukuoka",
  "phnompenh": "phnompenhcrown",
  "phnompenhcrown": "phnompenhcrown",
  "phnompenhcrownfc": "phnompenhcrown",
  "金边皇冠": "phnompenhcrown",
  "金边皇冠足球俱乐部": "phnompenhcrown",
  "阿根廷": "argentina",
  "巴西": "brazil",
  "英格兰": "england",
  "法国": "france",
  "德国": "germany",
  "西班牙": "spain",
  "葡萄牙": "portugal",
  "意大利": "italy",
  "荷兰": "netherlands",
  "比利时": "belgium",
  "日本": "japan",
  "韩国": "southkorea",
  "南韩": "southkorea",
  "朝鲜": "northkorea",
  "中国": "china",
  "中国国家队": "china",
  "中国男足": "china",
  "国足": "china",
  "中国队": "china",
  "chinapr": "china",
  "prchina": "china",
  "chinafootballteam": "china",
  "中国台北": "chinesetaipei",
  "中国香港": "hongkong",
  "中国澳门": "macau",
  "美国": "unitedstates",
  "美国队": "unitedstates",
  "usa": "unitedstates",
  "usmnt": "unitedstates",
  "unitedstatesmnt": "unitedstates",
  "韩国队": "southkorea",
  "korearepublic": "southkorea",
  "republicofkorea": "southkorea",
  "iran": "iran",
  "ir": "iran",
  "iriran": "iran",
  "koreadpr": "northkorea",
  "koreademocraticpeoplesrepublic": "northkorea",
  "congodr": "drcongo",
  "democraticrepublicofcongo": "drcongo",
  "cotedivoire": "ivorycoast",
  "drcongo": "drcongo",
  "congodemocraticrepublic": "drcongo",
  "congokinshasa": "drcongo",
  "congobrazzaville": "congo",
  "uae": "unitedarabemirates",
  "unitedarabemirates": "unitedarabemirates",
  "turkiye": "turkey",
  "czechrepublic": "czechia",
  "ivorycoast": "ivorycoast",
  "republicofireland": "ireland",
  "irelandrepublic": "ireland",
  "northernireland": "northernireland",
  "bosnia": "bosniaandherzegovina",
  "bosniaherzegovina": "bosniaandherzegovina",
  "capeverdeislands": "capeverde",
  "cabo verde": "capeverde",
  "curacao": "curacao",
  "fyrom": "northmacedonia",
  "macedonia": "northmacedonia",
  "swaziland": "eswatini",
  "burma": "myanmar",
  "easttimor": "timorleste",
  "holland": "netherlands",
  "scotland": "scotland",
  "wales": "wales",
  "eng": "england",
  "arg": "argentina",
  "bra": "brazil",
  "fra": "france",
  "ger": "germany",
  "esp": "spain",
  "ita": "italy",
  "por": "portugal",
  "ned": "netherlands",
  "bel": "belgium",
  "jpn": "japan",
  "kor": "southkorea",
  "chn": "china",
  "上海海港": "shanghaiport",
  "上海上港": "shanghaiport",
  "shanghaiport": "shanghaiport",
  "上海申花": "shanghaishenhua",
  "shanghaishenhua": "shanghaishenhua",
  "山东泰山": "shandongtaishan",
  "shandongtaishan": "shandongtaishan",
  "成都蓉城": "chengdurongcheng",
  "chengdurongcheng": "chengdurongcheng",
  "北京国安": "beijingguoan",
  "beijingguoan": "beijingguoan",
  "天津津门虎": "tianjinjinmentiger",
  "tianjinjinmentiger": "tianjinjinmentiger",
  "浙江队": "zhejiangfc",
  "浙江": "zhejiangfc",
  "zhejiang": "zhejiangfc",
  "zhejiangfc": "zhejiangfc",
  "河南队": "henanfc",
  "河南": "henanfc",
  "henan": "henanfc",
  "henanfc": "henanfc",
  "青岛海牛": "qingdaohainiu",
  "qingdaohainiu": "qingdaohainiu",
  "青岛西海岸": "qingdaowestcoast",
  "qingdaowestcoast": "qingdaowestcoast",
  "云南玉昆": "yunnanyukun",
  "yunnanyukun": "yunnanyukun",
  "大连英博": "dalianyingbo",
  "dalianyingbo": "dalianyingbo",
  "重庆铜梁龙": "chongqingtonglianglong",
  "chongqingtonglianglong": "chongqingtonglianglong",
  "深圳新鹏城": "shenzhenpengcity",
  "深圳鹏城": "shenzhenpengcity",
  "shenzhenpengcity": "shenzhenpengcity",
  "武汉三镇": "wuhantownsthree",
  "wuhantownsthree": "wuhantownsthree",
  "梅州客家": "meizhouhakka",
  "meizhouhakka": "meizhouhakka",
  "考文垂": "coventrycity",
  "coventry": "coventrycity",
  "coventrycityfc": "coventrycity",
  "莱万特": "levante",
  "levanteud": "levante",
  "马拉加": "malaga",
  "malagacf": "malaga",
  "桑坦德竞技": "racingsantander",
  "racingsantander": "racingsantander",
  "拉科鲁尼亚": "deportivolacoruna",
  "deportivodelacoruna": "deportivolacoruna",
  "deportivo": "deportivolacoruna",
  "弗罗西诺内": "frosinone",
  "frosinonecalcio": "frosinone",
  "蒙扎": "monza",
  "acmonza": "monza",
  "威尼斯": "venezia",
  "veneziafc": "venezia",
  "科隆": "koln",
  "fckoln": "koln",
  "1fckoln": "koln",
  "1koln": "koln",
  "cologne": "koln",
  "埃尔弗斯贝格": "elversberg",
  "svelversberg": "elversberg",
  "tsghoffenheim": "hoffenheim",
  "bayer04leverkusen": "bayerleverkusen",
  "sportfreiburg": "freiburg",
  "hamburger": "hamburg",
  "1fsvmainz05": "mainz",
  "fsvmainz05": "mainz",
  "1unionberlin": "unionberlin",
  "stadebrestois29": "brest",
  "losclille": "lille",
  "olympiquelyonnais": "lyon",
  "olympiquedemarseille": "marseille",
  "ogcnice": "nice",
  "asmonaco": "monaco",
  "strasbourgalace": "strasbourg",
  "stadrennais": "rennes",
  "帕德博恩": "paderborn",
  "scpaderborn": "paderborn",
  "paderborn07": "paderborn",
  "昂热": "angers",
  "angerssco": "angers",
  "欧塞尔": "auxerre",
  "ajauxerre": "auxerre",
  "勒阿弗尔": "lehavre",
  "lehavreac": "lehavre",
  "勒芒": "lemans",
  "lemansfc": "lemans",
  "巴黎FC": "parisfc",
  "parisfootballclub": "parisfc",
  "特鲁瓦": "troyes",
  "estactroyes": "troyes",
  "辽宁铁人": "liaoningtieren",
  "liaoning": "liaoningtieren",
  "liaoningtierenfc": "liaoningtieren",
  "newenglandrevolution": "newenglandrevolution",
  "newengland": "newenglandrevolution",
  "newenglandrev": "newenglandrevolution",
  "新英格兰革命": "newenglandrevolution",
  "columbuscrew": "columbuscrew",
  "columbus": "columbuscrew",
  "哥伦布机员": "columbuscrew",
  "vfbstuttgart": "stuttgart",
  "07elversberg": "elversberg",
  "sv07elversberg": "elversberg",
  "埃尔沃斯贝格": "elversberg",
  "bengalurufc": "bengalurufc",
  "bengaluru": "bengalurufc",
  "班加罗尔fc": "bengalurufc",
  "chennaiyinfc": "chennaiyinfc",
  "chennaiyin": "chennaiyinfc",
  "清奈泰坦": "chennaiyinfc",
  "钦奈因": "chennaiyinfc",
  "churchillbrothersfc": "churchillbrothers",
  "churchillbrothers": "churchillbrothers",
  "丘吉尔兄弟": "churchillbrothers",
  "eastbengalfc": "eastbengal",
  "eastbengal": "eastbengal",
  "东孟加拉": "eastbengal",
  "fcgoa": "fcgoa",
  "goa": "fcgoa",
  "果阿": "fcgoa",
  "interkashifc": "interkashi",
  "interkashi": "interkashi",
  "喀什国际": "interkashi",
  "keralablastersfc": "keralablasters",
  "keralablasters": "keralablasters",
  "喀拉拉爆破手": "keralablasters",
  "mohunbagansupergiant": "mohunbagansupergiant",
  "mohunbagansg": "mohunbagansupergiant",
  "mohunbagan": "mohunbagansupergiant",
  "莫亨巴根超级巨人": "mohunbagansupergiant",
  "莫亨巴根": "mohunbagansupergiant",
  "mumbaicityfc": "mumbaicityfc",
  "mumbaicity": "mumbaicityfc",
  "孟买城": "mumbaicityfc",
  "northeastunitedfc": "northeastunitedfc",
  "northeastunited": "northeastunitedfc",
  "东北联": "northeastunitedfc",
  "odishafc": "odishafc",
  "odisha": "odishafc",
  "奥里萨": "odishafc",
  "punjabfc": "punjabfc",
  "punjab": "punjabfc",
  "旁遮普": "punjabfc",
  "sportingclubdelhi": "sportingclubdelhi",
  "scdelhi": "sportingclubdelhi",
  "delhi": "sportingclubdelhi",
  "德里体育俱乐部": "sportingclubdelhi",
  "德里sc": "sportingclubdelhi",
  "bengalurufootballclub": "bengalurufc",
  "班加罗尔": "bengalurufc",
  "chennai": "chennaiyinfc",
  "chennaiyinfootballclub": "chennaiyinfc",
  "清奈": "chennaiyinfc",
  "钦奈": "chennaiyinfc",
  "eastbengalclub": "eastbengal",
  "goafc": "fcgoa",
  "keralablaster": "keralablasters",
  "keralablasterfc": "keralablasters",
  "atkmohunbagan": "mohunbagansupergiant",
  "northeastunitedfootballclub": "northeastunitedfc",
  "punjabfootballclub": "punjabfc",
  "sportingclubdelhifc": "sportingclubdelhi",
  "delhifc": "sportingclubdelhi",
  "德里": "sportingclubdelhi",
  "利雅得新月": "alhilal",
  "希拉尔": "alhilal",
  "新月": "alhilal",
  "alhilal": "alhilal",
  "hilal": "alhilal",
  "利雅得胜利": "alnassr",
  "艾纳斯": "alnassr",
  "胜利": "alnassr",
  "alnassr": "alnassr",
  "nassr": "alnassr",
  "卡迪西亚": "alqadsiah",
  "卡迪西亚俱乐部": "alqadsiah",
  "阿尔卡迪西亚": "alqadsiah",
  "alqadsiah": "alqadsiah",
  "qadsiah": "alqadsiah",
  "吉达国民": "alahli",
  "吉达阿赫利": "alahli",
  "阿尔阿赫利": "alahli",
  "阿赫利": "alahli",
  "alahli": "alahli",
  "吉达联合": "alittihad",
  "伊蒂哈德": "alittihad",
  "吉达伊蒂哈德": "alittihad",
  "alittihad": "alittihad",
  "尼奥姆": "neomsc",
  "新未来城": "neomsc",
  "新未来城体育": "neomsc",
  "neom": "neomsc",
  "neomsc": "neomsc",
  "利雅得青年": "alshabab",
  "利雅得青年人": "alshabab",
  "沙巴布": "alshabab",
  "alshabab": "alshabab",
  "达曼协作": "alettifaq",
  "伊蒂法克": "alettifaq",
  "达曼伊蒂法克": "alettifaq",
  "alettifaq": "alettifaq",
  "阿尔科鲁德": "alkholood",
  "科鲁德": "alkholood",
  "alkholood": "alkholood",
  "赛哈特海湾": "alkhaleej",
  "海湾": "alkhaleej",
  "阿尔 khaleej": "alkhaleej",
  "alkhaleej": "alkhaleej",
  "迪里耶": "diriyah",
  "阿尔迪里耶": "diriyah",
  "diriyah": "diriyah",
  "费哈": "alfayha",
  "阿尔费哈": "alfayha",
  "alfayha": "alfayha",
  "哈森姆": "alhazem",
  "阿尔哈森姆": "alhazem",
  "alhazem": "alhazem",
  "利雅得体育": "alriyadh",
  "利雅得俱乐部": "alriyadh",
  "alriyadh": "alriyadh",
  "费萨里": "alfaisaly",
  "阿尔费萨里": "alfaisaly",
  "alfaisaly": "alfaisaly",
  "哈萨征服": "alfateh",
  "阿尔法特赫": "alfateh",
  "alfateh": "alfateh",
  "布赖代合作": "altaawoun",
  "布雷代合作": "altaawoun",
  "塔亚文": "altaawoun",
  "altaawoun": "altaawoun",
  "艾卜哈": "abha",
  "阿卜哈": "abha",
  "abha": "abha",
  "塞哈特海湾": "alkhaleej",
  "云达不莱梅": "werderbremen",
  "科特布斯": "energiecottbus",
  "荷尔斯泰因": "holsteinkiel",
  "纽伦堡": "1nurnberg",
  "奥斯纳布吕克": "vflosnabruck",
  "圣保利": "stpauli",
  "柏林赫塔": "herthaberlin",
  "卡尔斯鲁厄": "karlsruher",
  "德累斯顿": "dynamodresden",
  "比勒菲尔德": "arminiabielefeld",
  "vflwolfsburg": "wolfsburg",
  "沃尔夫斯堡": "wolfsburg",
  "西布罗姆维奇": "westbromwichalbion",
  "谢菲联": "sheffieldunited",
  "伯明翰": "birminghamcity",
  "南安普顿": "southampton",
  "费内巴切": "fenerbahce",
  "加拉塔萨雷": "galatasaray",
  "特拉布宗体育": "trabzonspor",
  "卡斯帕萨": "kasimpasa",
  "哥兹塔比": "goztepe",
  "阿梅德体育": "amedsfk",
  "科尼亚": "konyaspor",
  "埃于普体育": "eyupspor",
  "巴沙克谢希尔": "istanbulbasaksehir",
  "埃尔祖鲁姆体育": "erzurumbb",
  "特尔斯达": "telstar",
  "威廉二世": "willemii",
  "萨瓦德尔": "cdsabadell",
  "克莱蒙": "clermontfoot",
  "温哥华白浪": "vancouverwhitecaps",
  "悉尼": "sydney",
  "珀斯光荣": "perthglory",
  "惠灵顿凤凰": "wellingtonphoenix",
  "奥克兰": "auckland",
  "布里斯班狮吼": "brisbaneroar",
  "西悉尼流浪者": "westernsydneywanderers",
  "墨尔本城": "melbournecity",
  "墨尔本胜利": "melbournevictory",
  "京都不死鸟": "kyotosanga",
  "冈山绿雉": "fagianookayama",
  "千叶市原": "jefunitedichiharachiba",
  "大阪樱花": "cerezoosaka",
  "广岛三箭": "sanfreccehiroshima",
  "水户蜀葵": "mitohollyhock",
  "东京": "tokyo",
  "长崎航海": "vvarennagasaki",
  "浦和红钻": "urawareddiamonds",
  "清水心跳": "shimizuspulse",
  "神户胜利船": "visselkobe",
  "横滨水手": "yokohamafmarinos",
  "鹿岛鹿角": "kashimaantlers",
  "大阪钢巴": "gambaosaka",
  "川崎前锋": "kawasakifrontale",
  "柏太阳神": "kashiwareysol",
  "沃洛斯nps": "volosnfc",
  "莱瓦贾科斯": "levadiakos",
  "法鲁尔": "farulconstanta",
  "阿格斯": "arges",
  "米耶尔库雷亚丘克": "csikszereda",
  "aldiriyah": "diriyah",
  "博尔顿": "boltonwanderers",
  "bolton": "boltonwanderers",
  "查尔顿": "charltonathletic",
  "charlton": "charltonathletic",
  "林肯城": "lincolncity",
  "lincoln": "lincolncity",
  "雷克瑟姆": "wrexham",
  "布里斯托城": "bristolcity",
  "布里斯托尔城": "bristolcity",
  "谢菲尔德联": "sheffieldunited",
  "西布朗": "westbromwichalbion",
  "swanseacity": "swansea",
  "奥维耶多": "realoviedo",
  "希洪": "sportinggijon",
  "汉诺威": "hannover96",
  "凯泽": "kaiserslautern",
  "维尔图斯恩特拉": "virtusentella",
  "兹沃勒PEC": "peczwolle",
  "莫雷伦斯": "moreirense",
  "埃斯特雷拉": "estrela",
  "维多利亚吉马良斯": "vitoriadeguimaraes",
  "法马利高": "famalicao",
  "萨姆松": "samsunspor",
  "里泽": "caykurrizespor",
  "布鲁日俱乐部": "brugge",
  "阿德莱德": "adelaideunited",
  "中央海岸": "centralcoastmariners",
  "AEK": "aekathens"
};
const FIVE_LEAGUE_ALIASES = {
  "arsenal": [
    "Arsenal",
    "阿森纳"
  ],
  "astonvilla": [
    "Aston Villa",
    "阿斯顿维拉"
  ],
  "bournemouth": [
    "AFC Bournemouth",
    "Bournemouth",
    "伯恩茅斯"
  ],
  "brentford": [
    "Brentford",
    "布伦特福德"
  ],
  "brighton": [
    "Brighton & Hove Albion",
    "Brighton and Hove Albion",
    "布莱顿",
    "布莱顿霍夫阿尔比恩"
  ],
  "chelsea": [
    "Chelsea",
    "切尔西"
  ],
  "coventrycity": [
    "Coventry City",
    "Coventry",
    "考文垂"
  ],
  "crystalpalace": [
    "Crystal Palace",
    "水晶宫"
  ],
  "everton": [
    "Everton",
    "埃弗顿"
  ],
  "fulham": [
    "Fulham",
    "富勒姆"
  ],
  "hullcity": [
    "Hull City",
    "Hull",
    "赫尔城"
  ],
  "ipswichtown": [
    "Ipswich Town",
    "Ipswich",
    "伊普斯维奇",
    "伊普斯维奇镇"
  ],
  "leedsunited": [
    "Leeds United",
    "Leeds",
    "利兹",
    "利兹联"
  ],
  "liverpool": [
    "Liverpool",
    "利物浦"
  ],
  "manchestercity": [
    "Manchester City",
    "Man City",
    "Man. City",
    "MCI",
    "曼城",
    "曼彻斯特城"
  ],
  "manchesterunited": [
    "Manchester United",
    "Man United",
    "Man Utd",
    "曼联",
    "曼彻斯特联"
  ],
  "newcastleunited": [
    "Newcastle United",
    "Newcastle",
    "Newcastle Utd",
    "纽卡斯尔",
    "纽卡斯尔联"
  ],
  "nottinghamforest": [
    "Nottingham Forest",
    "Nottm Forest",
    "Forest",
    "诺丁汉森林",
    "森林"
  ],
  "sunderland": [
    "Sunderland",
    "桑德兰"
  ],
  "tottenhamhotspur": [
    "Tottenham Hotspur",
    "Tottenham",
    "Spurs",
    "热刺",
    "托特纳姆热刺"
  ],
  "alaves": [
    "Deportivo Alaves",
    "Deportivo Alavés",
    "Alaves",
    "Alavés",
    "阿拉维斯"
  ],
  "athleticclub": [
    "Athletic Club",
    "Athletic Bilbao",
    "Athletic de Bilbao",
    "毕尔巴鄂",
    "毕尔巴鄂竞技"
  ],
  "atleticomadrid": [
    "Atletico Madrid",
    "Atlético Madrid",
    "Atletico de Madrid",
    "Atlético de Madrid",
    "马竞",
    "马德里竞技"
  ],
  "osasuna": [
    "CA Osasuna",
    "Osasuna",
    "奥萨苏纳"
  ],
  "celtavigo": [
    "Celta",
    "Celta Vigo",
    "RC Celta",
    "塞尔塔",
    "维戈塞尔塔"
  ],
  "elche": [
    "Elche CF",
    "Elche",
    "埃尔切"
  ],
  "barcelona": [
    "FC Barcelona",
    "Barcelona",
    "Barça",
    "巴萨",
    "巴塞罗那"
  ],
  "getafe": [
    "Getafe CF",
    "Getafe",
    "赫塔费",
    "赫塔菲"
  ],
  "levante": [
    "Levante UD",
    "Levante",
    "莱万特"
  ],
  "malaga": [
    "Malaga CF",
    "Málaga CF",
    "Malaga",
    "Málaga",
    "马拉加"
  ],
  "racingsantander": [
    "Racing Santander",
    "Real Racing Club",
    "R. Racing Club",
    "桑坦德竞技",
    "桑坦德"
  ],
  "rayovallecano": [
    "Rayo Vallecano",
    "巴列卡诺"
  ],
  "deportivolacoruna": [
    "Deportivo",
    "Deportivo La Coruna",
    "Deportivo La Coruña",
    "Deportivo de La Coruna",
    "RC Deportivo",
    "拉科鲁尼亚"
  ],
  "espanyol": [
    "RCD Espanyol",
    "RCD Espanyol de Barcelona",
    "Espanyol",
    "西班牙人"
  ],
  "realbetis": [
    "Real Betis",
    "Betis",
    "皇家贝蒂斯",
    "贝蒂斯"
  ],
  "realmadrid": [
    "Real Madrid",
    "皇马",
    "皇家马德里"
  ],
  "realsociedad": [
    "Real Sociedad",
    "皇家社会"
  ],
  "sevilla": [
    "Sevilla FC",
    "Sevilla",
    "塞维利亚"
  ],
  "valencia": [
    "Valencia CF",
    "Valencia",
    "瓦伦西亚"
  ],
  "villarreal": [
    "Villarreal CF",
    "Villarreal",
    "比利亚雷亚尔"
  ],
  "milan": [
    "AC Milan",
    "Milan",
    "AC米兰",
    "米兰"
  ],
  "roma": [
    "AS Roma",
    "Roma",
    "罗马"
  ],
  "atalanta": [
    "Atalanta BC",
    "Atalanta",
    "亚特兰大"
  ],
  "bologna": [
    "Bologna FC 1909",
    "Bologna",
    "博洛尼亚"
  ],
  "cagliari": [
    "Cagliari Calcio",
    "Cagliari",
    "卡利亚里"
  ],
  "como": [
    "Como 1907",
    "Como",
    "科莫"
  ],
  "fiorentina": [
    "ACF Fiorentina",
    "Fiorentina",
    "佛罗伦萨"
  ],
  "frosinone": [
    "Frosinone Calcio",
    "Frosinone",
    "弗罗西诺内"
  ],
  "genoa": [
    "Genoa CFC",
    "Genoa",
    "热那亚"
  ],
  "inter": [
    "Internazionale",
    "Inter Milan",
    "Inter Milano",
    "FC Internazionale Milano",
    "Inter",
    "国米",
    "国际米兰"
  ],
  "juventus": [
    "Juventus FC",
    "Juventus",
    "尤文",
    "尤文图斯"
  ],
  "lazio": [
    "SS Lazio",
    "Lazio",
    "拉齐奥"
  ],
  "lecce": [
    "US Lecce",
    "Lecce",
    "莱切"
  ],
  "monza": [
    "AC Monza",
    "Monza",
    "蒙扎"
  ],
  "napoli": [
    "SSC Napoli",
    "Napoli",
    "那不勒斯"
  ],
  "parma": [
    "Parma Calcio 1913",
    "Parma",
    "帕尔马"
  ],
  "sassuolo": [
    "US Sassuolo Calcio",
    "Sassuolo",
    "萨索洛"
  ],
  "torino": [
    "Torino FC",
    "Torino",
    "都灵"
  ],
  "udinese": [
    "Udinese Calcio",
    "Udinese",
    "乌迪内斯"
  ],
  "venezia": [
    "Venezia FC",
    "Venezia",
    "威尼斯"
  ],
  "koln": [
    "1. FC Köln",
    "1 FC Koln",
    "FC Köln",
    "FC Koln",
    "Cologne",
    "科隆"
  ],
  "hoffenheim": [
    "TSG Hoffenheim",
    "Hoffenheim",
    "霍芬海姆"
  ],
  "bayerleverkusen": [
    "Bayer 04 Leverkusen",
    "Bayer Leverkusen",
    "Leverkusen",
    "勒沃库森"
  ],
  "bayernmunich": [
    "Bayern Munich",
    "Bayern München",
    "Bayern Muenchen",
    "拜仁",
    "拜仁慕尼黑"
  ],
  "borussiadortmund": [
    "Borussia Dortmund",
    "Dortmund",
    "BVB",
    "多特",
    "多特蒙德"
  ],
  "borussiamonchengladbach": [
    "Borussia Mönchengladbach",
    "Borussia Monchengladbach",
    "Borussia M'gladbach",
    "Gladbach",
    "门兴",
    "门兴格拉德巴赫"
  ],
  "eintrachtfrankfurt": [
    "Eintracht Frankfurt",
    "Frankfurt",
    "法兰克福"
  ],
  "augsburg": [
    "FC Augsburg",
    "Augsburg",
    "奥格斯堡"
  ],
  "schalke04": [
    "FC Schalke 04",
    "Schalke 04",
    "Schalke",
    "沙尔克04"
  ],
  "mainz": [
    "FSV Mainz 05",
    "Mainz 05",
    "Mainz",
    "美因茨",
    "美因茨05"
  ],
  "hamburg": [
    "Hamburger SV",
    "Hamburg SV",
    "Hamburg",
    "汉堡"
  ],
  "rbleipzig": [
    "RB Leipzig",
    "Leipzig",
    "莱比锡",
    "莱比锡红牛"
  ],
  "freiburg": [
    "SC Freiburg",
    "Freiburg",
    "弗赖堡"
  ],
  "paderborn": [
    "SC Paderborn 07",
    "Paderborn 07",
    "Paderborn",
    "帕德博恩"
  ],
  "elversberg": [
    "SV Elversberg",
    "Elversberg",
    "埃尔弗斯贝格",
    "埃尔沃斯贝格"
  ],
  "unionberlin": [
    "1. FC Union Berlin",
    "Union Berlin",
    "柏林联合"
  ],
  "stuttgart": [
    "VfB Stuttgart",
    "Stuttgart",
    "斯图加特"
  ],
  "werderbremen": [
    "Werder Bremen",
    "Bremen",
    "云达不来梅"
  ],
  "angers": [
    "Angers SCO",
    "Angers",
    "昂热"
  ],
  "auxerre": [
    "AJ Auxerre",
    "Auxerre",
    "欧塞尔"
  ],
  "troyes": [
    "ESTAC Troyes",
    "Troyes",
    "特鲁瓦"
  ],
  "lehavre": [
    "Le Havre AC",
    "Le Havre",
    "勒阿弗尔"
  ],
  "lemans": [
    "Le Mans FC",
    "Le Mans",
    "勒芒"
  ],
  "lens": [
    "RC Lens",
    "Lens",
    "朗斯"
  ],
  "lille": [
    "LOSC Lille",
    "Lille OSC",
    "Lille",
    "里尔"
  ],
  "lorient": [
    "FC Lorient",
    "Lorient",
    "洛里昂"
  ],
  "lyon": [
    "Olympique Lyonnais",
    "Lyon",
    "里昂"
  ],
  "marseille": [
    "Olympique de Marseille",
    "Marseille",
    "马赛"
  ],
  "monaco": [
    "AS Monaco",
    "Monaco",
    "摩纳哥"
  ],
  "nice": [
    "OGC Nice",
    "Nice",
    "尼斯"
  ],
  "parisfc": [
    "Paris FC",
    "巴黎FC"
  ],
  "parissaintgermain": [
    "Paris Saint-Germain",
    "Paris SG",
    "PSG",
    "巴黎圣日耳曼",
    "大巴黎"
  ],
  "rennes": [
    "Stade Rennais",
    "Rennes",
    "雷恩"
  ],
  "strasbourg": [
    "RC Strasbourg Alsace",
    "Strasbourg Alsace",
    "Strasbourg",
    "斯特拉斯堡"
  ],
  "toulouse": [
    "Toulouse FC",
    "Toulouse",
    "图卢兹"
  ],
  "brest": [
    "Stade Brestois 29",
    "Stade Brestois",
    "Brest",
    "布雷斯特"
  ],
  "newenglandrevolution": [
    "New England Revolution",
    "New England",
    "New England Rev",
    "新英格兰革命"
  ],
  "columbuscrew": [
    "Columbus Crew",
    "Columbus",
    "哥伦布机员"
  ]
};
const TEAM_CHINESE_TO_KEY = Object.create(null);
Object.keys(TEAM_CHINESE_NAMES).forEach(function (key) {
  const chinese = TEAM_CHINESE_NAMES[key];
  if (chinese && !TEAM_CHINESE_TO_KEY[chinese]) TEAM_CHINESE_TO_KEY[chinese] = key;
});
// END GENERATED FOOTBALL TEAM DATA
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
// 只写入无冲突或已有明确同义关系的别名；保留前面已有的人工高优先级映射。
Object.keys(FIVE_LEAGUE_ALIASES).forEach(function (canonical) {
  FIVE_LEAGUE_ALIASES[canonical].forEach(function (alias) {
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
// 从赛事联赛上下文提取年龄组；只识别明确标注的 U15-U23。
function leagueAgeGroup(value) {
  const raw = clean(value).toLowerCase();
  const match = /(?:^|[^a-z0-9])(?:u|under)[\s._-]*(15|16|17|18|19|20|21|22|23)(?=$|[^0-9])/i.exec(raw);
  return match ? match[1] : '';
}
function sameTeamNameInCompetition(apiName, sourceName, apiLeague, sourceLeague) {
  const apiAge = teamAgeGroup(apiName).age || leagueAgeGroup(apiLeague);
  const sourceAge = teamAgeGroup(sourceName).age || leagueAgeGroup(sourceLeague);
  if (apiAge || sourceAge) {
    if (!apiAge || !sourceAge || apiAge !== sourceAge) return false;
    return sameTeamName(teamAgeGroup(apiName).base, teamAgeGroup(sourceName).base);
  }
  return sameTeamName(apiName, sourceName);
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

// 首页球队名称本地化：只查插件内映射表，不访问 JRS/88/咪咕或 ESPN 网络接口。
function confirmedTeamChineseName(value) {
  const raw = clean(value);
  if (!raw) return '';
  const group = teamAgeGroup(raw);
  const base = group.base;
  const key = canonicalTeamBase(base);
  const chinese = TEAM_CHINESE_NAMES[key];
  if (chinese) return chinese + (group.age ? 'U' + group.age : '');
  if (/[\u4e00-\u9fff]/.test(base)) return base + (group.age ? 'U' + group.age : '');
  return '';
}
function localizeTeamsPayload(teams) {
  const input = Array.isArray(teams) ? teams.slice(0, 500) : [];
  const localized = [];
  const seen = Object.create(null);
  input.forEach(function (team) {
    if (!team || typeof team !== 'object') return;
    const id = clean(team.id).slice(0, 160);
    const name = clean(team.name).slice(0, 160);
    const shortName = clean(team.shortName).slice(0, 120);
    const abbreviation = clean(team.abbreviation).slice(0, 40);
    if (!id || !name || seen[id]) return;
    seen[id] = true;
    const chineseName = confirmedTeamChineseName(name) ||
      confirmedTeamChineseName(shortName) || confirmedTeamChineseName(abbreviation);
    if (!chineseName) return;
    localized.push({
      id: id,
      chineseName: chineseName,
      confirmed: true,
      source: 'football-team-map'
    });
  });
  return { teams: localized, mappedCount: localized.length, inputCount: input.length };
}
function scoreboardEvents(payload, depth) {
  const level = Number(depth) || 0;
  if (!payload || level > 6) return [];
  if (Array.isArray(payload)) return payload;
  if (typeof payload !== 'object') return [];
  const arrays = ['events', 'items', 'matches', 'fixtures', 'results', 'response'];
  for (let i = 0; i < arrays.length; i++) {
    if (Array.isArray(payload[arrays[i]])) return payload[arrays[i]];
  }
  const nested = ['data', 'scoreboard', 'content', 'result'];
  for (let j = 0; j < nested.length; j++) {
    if (payload[nested[j]] && typeof payload[nested[j]] === 'object') {
      const found = scoreboardEvents(payload[nested[j]], level + 1);
      if (found.length) return found;
    }
  }
  if (Array.isArray(payload.leagues)) {
    const out = [];
    payload.leagues.forEach(function (league) {
      if (!league) return;
      const found = scoreboardEvents(league.events || league.items || league.matches || [], level + 1);
      out.push.apply(out, found);
    });
    return out;
  }
  return [];
}
function apiEventTeams(event) {
  const comp = event && event.competitions && event.competitions[0];
  const competitors = comp && Array.isArray(comp.competitors) ? comp.competitors :
    (event && Array.isArray(event.competitors) ? event.competitors : []);
  let home = null, away = null;
  competitors.forEach(function (c) {
    if (c.homeAway === 'home') home = c;
    if (c.homeAway === 'away') away = c;
  });
  if (!home && competitors.length > 0) home = competitors[0];
  if (!away && competitors.length > 1) away = competitors[1];
  function team(c) {
    const t = c && c.team || {};
    const logos = t.logos || c && c.logos || [];
    return {
      name: clean(t.displayName || t.name || t.shortDisplayName || c && (c.displayName || c.name)),
      score: c && c.score != null && /^\d+$/.test(String(c.score)) ? Number(c.score) : null,
      logo: clean(t.logo || (logos[0] && (logos[0].href || logos[0].url)) || c && c.logo || '')
    };
  }
  return { home: team(home), away: team(away) };
}
function apiEventStatus(event) {
  const competition = event && event.competitions && event.competitions[0] || {};
  // ESPN summary 的 header 有时把状态放在 competition.status，而不是 event.status。
  const rootStatus = event && event.status || {};
  const rootState = clean(rootStatus.type && rootStatus.type.state || rootStatus.state);
  const status = rootState ? rootStatus : (competition.status || rootStatus);
  const type = status.type || {};
  const state = clean(type.state || status.state).toLowerCase();
  const detail = clean(type.detail || type.shortDetail || type.description || status.displayClock);
  let elapsed = clean(status.displayClock);
  if (/^\d{1,3}:\d{2}$/.test(elapsed)) elapsed = String(parseInt(elapsed.split(':')[0], 10)) + "'";
  if (!elapsed && Number(status.clock) > 0) elapsed = Math.floor(Number(status.clock) / 60) + "'";
  if (!elapsed) {
    const minute = /(\d{1,3})\s*['′’]?/.exec(detail);
    if (minute && (detail.indexOf("'") >= 0 || detail.indexOf('′') >= 0 || detail.indexOf('’') >= 0)) elapsed = minute[1] + "'";
  }
  return {
    status: state === 'in' ? 'live' : state === 'post' || type.completed ? 'finished' : state === 'pre' ? 'upcoming' : '',
    elapsedTime: elapsed,
    statusText: detail || (state === 'in' ? '进行中' : state === 'post' ? '已结束' : '')
  };
}
function findApiEvent(match, events) {
  for (let i = 0; i < events.length; i++) {
    const e = events[i], teams = apiEventTeams(e);
    if (!teams.home.name || !teams.away.name) continue;
    const direct = sameTeamName(match.home, teams.home.name) && sameTeamName(match.away, teams.away.name);
    const reverse = sameTeamName(match.home, teams.away.name) && sameTeamName(match.away, teams.home.name);
    if (!direct && !reverse) continue;
    const apiDate = clean(e.date).slice(0, 10), matchDate = clean(match.date);
    if (apiDate && matchDate && apiDate !== matchDate) {
      const a = Date.parse(apiDate + 'T00:00:00Z'), b = Date.parse(matchDate + 'T00:00:00Z');
      if (isFinite(a) && isFinite(b) && Math.abs(a - b) > 86400000) continue;
    }
    return { event: e, teams: reverse ? { home: teams.away, away: teams.home } : teams };
  }
  return null;
}
const apiFixtureCache = Object.create(null);
const API_FIXTURE_CACHE_MS = 600000;
const apiFixtureInflight = Object.create(null);
let apiAllMatchesCache = { at: 0, items: [] };
let apiAllMatchesInflight = null;
let sourceIndexCache = { at: 0, items: [] };
let sourceIndexInflight = null;
const API_ALL_MATCHES_CACHE_MS = 30000;
// 88 赛事索引与比分无关，延长缓存以避免每次进入详情都重新抓取 12 个分类页。
const SOURCE_INDEX_CACHE_MS = 900000;
const apiMatchCache = Object.create(null);
function apiMatchFromEvent(event, league) {
  const teams = apiEventTeams(event);
  if (!teams.home.name || !teams.away.name) return null;
  const dateCandidates = [event.date, event.dateUtc, event.startDate].filter(Boolean);
  const preciseDate = dateCandidates.find(function (value) {
    return /[T ]\d{2}:\d{2}/.test(clean(value));
  });
  const when = apiDateParts(preciseDate || dateCandidates[0] || '');
  const state = apiEventStatus(event);
  const id = clean(event.id || event.uid || event.eventId || '');
  if (!id) return null;
  const competition = event.competitions && event.competitions[0] || {};
  return {
    id: 'api:' + league.slug + ':' + id,
    sourceMatchId: '',
    apiEventId: id,
    apiLeague: league.slug,
    league: clean(league.name || league.abbreviation || league.slug),
    home: teams.home.name, away: teams.away.name,
    homeLogo: teams.home.logo || '', awayLogo: teams.away.logo || '',
    homeScore: teams.home.score, awayScore: teams.away.score,
    date: when.date, kickoff: when.kickoff,
    status: state.status || 'upcoming',
    elapsedTime: state.elapsedTime || '',
    apiStatusText: state.statusText || '',
    round: clean(event.season && event.season.name || competition.name || '')
  };
}
async function apiFixturesForLeague(league) {
  const cacheKey = league.slug;
  const cached = apiFixtureCache[cacheKey];
  if (cached && Date.now() - cached.at < API_FIXTURE_CACHE_MS) return cached.matches;
  if (apiFixtureInflight[cacheKey]) return apiFixtureInflight[cacheKey];
  const task = (async function () {
    // API may bucket fixtures by UTC or competition-local date. Fetch a wider
    // window, then retain only the device-local calendar day.
    const today = scoreDate();
    const yesterday = scoreDateOffset(-1), from = yesterday, to = scoreDateOffset(1);
    const fromIso = from.slice(0, 4) + '-' + from.slice(4, 6) + '-' + from.slice(6, 8);
    const toIso = to.slice(0, 4) + '-' + to.slice(4, 6) + '-' + to.slice(6, 8);
    const todayIso = today.slice(0, 4) + '-' + today.slice(4, 6) + '-' + today.slice(6, 8);
    const yesterdayIso = yesterday.slice(0, 4) + '-' + yesterday.slice(4, 6) + '-' + yesterday.slice(6, 8);
    const url = SCORE_API + '/' + encodeURIComponent(league.slug) +
      '/fixtures?from=' + from + '&to=' + to + '&status=all&page=1&limit=200';
    const data = await scoreJson(url);
    const events = scoreboardEvents(data);
    const matches = events.map(function (event) { return apiMatchFromEvent(event, league); })
      .filter(function (match) {
        return !!match && !!match.date &&
          (match.date === todayIso || (match.date === yesterdayIso && match.status === 'live'));
      });
    apiFixtureCache[cacheKey] = { at: Date.now(), matches: matches };
    const dateSamples = events.slice(0, 12).map(function (event) {
      const candidates = {
        date: clean(event.date),
        dateUtc: clean(event.dateUtc),
        startDate: clean(event.startDate)
      };
      const parsed = {};
      Object.keys(candidates).forEach(function (key) {
        if (candidates[key]) parsed[key] = apiDateParts(candidates[key]);
      });
      const selected = apiMatchFromEvent(event, league);
      const teams = apiEventTeams(event);
      return {
        home: teams.home.name, away: teams.away.name,
        raw: candidates, parsed: parsed,
        selectedDate: selected && selected.date,
        selectedKickoff: selected && selected.kickoff,
        status: selected && selected.status
      };
    });
    host.log('足球直播赛程窗口：' + JSON.stringify({
      league: league.slug, returned: events.length, inWindow: matches.length,
      from: fromIso, to: toIso, localToday: todayIso, localYesterday: yesterdayIso,
      retainedLivePreviousDay: matches.filter(function (match) {
        return match.date === yesterdayIso && match.status === 'live';
      }).length,
      deviceTimeZone: (function () {
        try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; }
        catch (_) { return ''; }
      })(),
      dateSamples: dateSamples
    }));
    return matches;
  })();
  apiFixtureInflight[cacheKey] = task;
  try { return await task; }
  finally { delete apiFixtureInflight[cacheKey]; }
}
function matchStatusRank(match) {
  const status = clean(match && match.status).toLowerCase();
  if (status === 'live' || status === 'in') return 0;
  if (status === 'upcoming' || status === 'scheduled' || status === 'pre') return 1;
  // 延期、取消、腰斩及未知状态放在未开始赛事之后，但不能压过已完场赛事。
  if (status === 'finished' || status === 'complete' || status === 'completed' || status === 'post') return 3;
  return 2;
}
function sortMatchesByStatus(matches) {
  return (Array.isArray(matches) ? matches : []).slice().sort(function (a, b) {
    const delta = matchStatusRank(a) - matchStatusRank(b);
    if (delta) return delta;
    return (clean(a && a.date) + ' ' + clean(a && a.kickoff))
      .localeCompare(clean(b && b.date) + ' ' + clean(b && b.kickoff));
  });
}
async function loadApiMatches(leagueSlug, scoreWindow) {
  const isAll = !leagueSlug || leagueSlug === 'all';
  const windowOffset = Math.max(0, Math.floor(Number(scoreWindow && scoreWindow.offset) || 0));
  const rawLimit = scoreWindow && scoreWindow.limit;
  const windowLimit = rawLimit == null ? Infinity : Math.max(0, Math.floor(Number(rawLimit) || 0));
  const scopeKey = windowOffset + ':' + (isFinite(windowLimit) ? windowLimit : 'all');
  if (isAll && apiAllMatchesCache.scope === scopeKey &&
      Date.now() - apiAllMatchesCache.at < API_ALL_MATCHES_CACHE_MS) return apiAllMatchesCache.items;
  if (isAll && apiAllMatchesInflight) return apiAllMatchesInflight;
  const task = (async function () {
  const leagues = await scoreLeagues();
  const selected = leagueSlug && leagueSlug !== 'all'
    ? leagues.filter(function (league) { return league.slug === leagueSlug; }) : leagues;
  if (leagueSlug && leagueSlug !== 'all' && !selected.length) return [];
  const results = [];
  // Fetch more leagues concurrently to avoid serial batches dominating cold-start time.
  // Keep a conservative cap so the public API is not flooded by dozens of requests.
  for (let i = 0; i < selected.length; i += 15) {
    const batch = selected.slice(i, i + 15);
    const loaded = await Promise.all(batch.map(async function (league) {
      try { return await apiFixturesForLeague(league); }
      catch (e) {
        host.log('足球直播 API 赛程读取失败：' + league.slug + ' ' + clean(e && e.message ? e.message : e));
        return [];
      }
    }));
    loaded.forEach(function (items) { results.push.apply(results, items); });
  }
  // 先按首页/当前分类的展示顺序排序，再只刷新当前可见窗口内的实时比分。
  // 完整赛程仍然保留，避免为了提速而丢失后续分页赛事。
  const sortedResults = sortMatchesByStatus(results);
  results.length = 0;
  results.push.apply(results, sortedResults);
  const scoreTargets = results.slice(windowOffset, isFinite(windowLimit) ? windowOffset + windowLimit : undefined);
  // Refresh live matches using their own match date, including unfinished matches carried over from yesterday.
  const today = scoreDate(), yesterday = scoreDateOffset(-1);
  const todayIso = today.slice(0, 4) + '-' + today.slice(4, 6) + '-' + today.slice(6, 8);
  const yesterdayIso = yesterday.slice(0, 4) + '-' + yesterday.slice(4, 6) + '-' + yesterday.slice(6, 8);
  const liveQueries = Object.create(null);
  scoreTargets.forEach(function (match) {
    if (match.status === 'live' && match.apiLeague &&
        (match.date === todayIso || match.date === yesterdayIso)) {
      const date = scoreDate(match.date);
      liveQueries[match.apiLeague + '|' + date] = { slug: match.apiLeague, date: date };
    }
  });
  const liveKeys = Object.keys(liveQueries);
  for (let i = 0; i < liveKeys.length; i += 8) {
    const batch = liveKeys.slice(i, i + 8);
    await Promise.all(batch.map(async function (key) {
      const query = liveQueries[key], slug = query.slug, date = query.date;
      try {
        const events = await loadScoreboardEvents(slug, date);
        const league = selected.find(function (item) { return item.slug === slug; }) ||
          leagues.find(function (item) { return item.slug === slug; });
        const fresh = events.map(function (event) { return apiMatchFromEvent(event, league); })
          .filter(function (match) {
            return !!match && (match.date === todayIso ||
              (match.date === yesterdayIso && match.status === 'live'));
          });
        fresh.forEach(function (next) {
          const index = results.findIndex(function (old) { return old.apiLeague === next.apiLeague &&
            old.apiEventId === next.apiEventId; });
          if (index >= 0) results[index] = next;
          else results.push(next);
        });
      } catch (e) {
        host.log('足球直播 API 实时比分刷新失败：' + slug + ' ' + date + ' ' +
          clean(e && e.message ? e.message : e));
      }
    }));
  }
  const seen = Object.create(null), unique = [];
  results.forEach(function (match) {
    if (seen[match.id]) return;
    seen[match.id] = true;
    unique.push(match);
    apiMatchCache[match.id] = match;
  });
  const sortedUnique = sortMatchesByStatus(unique);
  unique.length = 0;
  unique.push.apply(unique, sortedUnique);
  if (isAll) apiAllMatchesCache = { at: Date.now(), items: unique, scope: scopeKey };
  return unique;
  })();
  if (isAll) apiAllMatchesInflight = task;
  try { return await task; }
  finally { if (isAll) apiAllMatchesInflight = null; }
}
function mergeApiMatchSnapshot(target, fresh) {
  if (!target || !fresh || target.apiEventId !== fresh.apiEventId ||
      target.apiLeague !== fresh.apiLeague) return target;
  const sourceMatchId = target.sourceMatchId || fresh.sourceMatchId || '';
  // Summary 快照可能没有 date/startDate，不能让空值抹掉赛程缓存中的有效日期和开赛时间。
  const preservedDate = clean(fresh.date) || clean(target.date);
  const preservedKickoff = clean(fresh.kickoff) || clean(target.kickoff);
  // 详情 summary 偶尔缺少状态字段，解析结果会退回 upcoming；不能把已开赛/完场状态倒退。
  const oldStatus = clean(target.status).toLowerCase();
  const newStatus = clean(fresh.status).toLowerCase();
  const preserveStatus = oldStatus === 'finished'
    ? newStatus !== 'finished'
    : oldStatus === 'live' && (!newStatus || newStatus === 'upcoming');
  Object.keys(fresh).forEach(function (key) {
    if (key === 'sourceMatchId' && sourceMatchId) return;
    if (key === 'date' || key === 'kickoff') return;
    if (key === 'status' && preserveStatus) return;
    target[key] = fresh[key];
  });
  target.date = preservedDate;
  target.kickoff = preservedKickoff;
  target.sourceMatchId = sourceMatchId;
  apiMatchCache[target.id] = target;
  // Keep every in-memory view coherent: fixture cache, all-matches cache and
  // the detail lookup must point at the same refreshed event snapshot.
  Object.keys(apiFixtureCache).forEach(function (key) {
    const entry = apiFixtureCache[key];
    if (!entry || !Array.isArray(entry.matches)) return;
    entry.matches.forEach(function (item) {
      if (item && item.apiLeague === target.apiLeague && item.apiEventId === target.apiEventId) {
        Object.assign(item, target);
      }
    });
  });
  if (Array.isArray(apiAllMatchesCache.items)) {
    apiAllMatchesCache.items.forEach(function (item) {
      if (item && item.apiLeague === target.apiLeague && item.apiEventId === target.apiEventId) {
        Object.assign(item, target);
      }
    });
  }
  return target;
}
async function refreshApiMatchForDetail(match, league) {
  if (!match || !league || !match.apiEventId) return match;
  const date = scoreDate(match.date), cacheKey = league.slug + '|' + date;
  let refreshed = false;
  // Detail must not trust the 10-minute fixture cache or 30-second scoreboard
  // cache: a match can change from pre-game to live while its detail is open.
  try {
    const data = await scoreJson(SCORE_API + '/' + encodeURIComponent(league.slug) +
      '/scoreboard?dates=' + date);
    const events = scoreboardEvents(data);
    const found = findApiEvent(match, events);
    if (found) {
      const fresh = apiMatchFromEvent(found.event, league);
      if (fresh) {
        mergeApiMatchSnapshot(match, fresh);
        scoreBoardCache[cacheKey] = { at: Date.now(), events: events };
        refreshed = true;
        host.log('足球直播详情比分强制刷新：' + JSON.stringify({
          eventId: match.apiEventId, status: match.status,
          score: [match.homeScore, match.awayScore], source: 'scoreboard'
        }));
      }
    }
  } catch (e) {
    host.log('足球直播详情比分刷新失败：' + clean(e && e.message ? e.message : e));
  }
  // Scoreboard may omit an event during API transitions. The event summary is
  // an exact-ID fallback; validate its teams before allowing it to overwrite.
  if (!refreshed) {
    try {
      const summary = await scoreJson(SCORE_API + '/' + encodeURIComponent(league.slug) +
        '/summary?event=' + encodeURIComponent(match.apiEventId));
      const source = summary && (summary.header || summary);
      if (source && typeof source === 'object') {
        const eventLike = {};
        Object.keys(source).forEach(function (key) { eventLike[key] = source[key]; });
        if (!eventLike.id) eventLike.id = match.apiEventId;
        const verified = findApiEvent(match, [eventLike]);
        if (verified) {
          const fresh = apiMatchFromEvent(eventLike, league);
          if (fresh) {
            mergeApiMatchSnapshot(match, fresh);
            refreshed = true;
            host.log('足球直播详情比分强制刷新：' + JSON.stringify({
              eventId: match.apiEventId, status: match.status,
              score: [match.homeScore, match.awayScore], source: 'summary'
            }));
          }
        }
      }
    } catch (e) {
      host.log('足球直播详情赛事摘要刷新失败：' + clean(e && e.message ? e.message : e));
    }
  }
  if (!refreshed) host.log('足球直播详情比分未取得新快照：' + JSON.stringify({
    eventId: match.apiEventId, league: league.slug, date: date
  }));
  return match;
}
function validSourceMatchId(value) { return /^\d+$/.test(clean(value)); }
function standardLeagueId(value) {
  const raw = clean(value);
  if (!raw) return '';
  const canonical = leagueChineseName(raw);
  return clean(canonical || raw).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}
function build88LeagueMapping(paths, scoreLeagueRecords) {
  const records = Array.isArray(scoreLeagueRecords) ? scoreLeagueRecords : [];
  return (paths || []).map(function (entry) {
    const idMatch = /\/match\/(\d+)\/live/.exec(clean(entry && entry.path));
    const espnLeagueId = leagueForMatch(entry && entry.name, records);
    const espnLeague = records.find(function (league) { return league.slug === espnLeagueId; });
    return {
      espnLeagueId: espnLeagueId || '',
      standardLeagueId: espnLeague ? standardLeagueId(espnLeague.slug) : standardLeagueId(entry && entry.name),
      sourceLeagueId: idMatch ? idMatch[1] : '',
      sourceLeagueName: clean(entry && entry.name)
    };
  }).filter(function (item) { return !!item.sourceLeagueId; });
}
async function get88SourceIndex() {
  if (Date.now() - sourceIndexCache.at < SOURCE_INDEX_CACHE_MS) return sourceIndexCache.items;
  if (sourceIndexInflight) return sourceIndexInflight;
  sourceIndexInflight = (async function () {
    const homeHtml = await requestText(ORIGIN + '/', ORIGIN + '/');
    const homeItems = parseMatches(homeHtml, '88直播源', true);
    const paths = discoverFootballLeaguePaths(homeHtml);
    let scoreLeagueRecords = [];
    try { scoreLeagueRecords = await scoreLeagues(); }
    catch (e) { host.log('足球直播 ESPN 联赛目录读取失败，暂用名称匹配：' + clean(e && e.message ? e.message : e)); }
    const leagueMappings = build88LeagueMapping(paths, scoreLeagueRecords);
    const mappingByPathId = Object.create(null);
    leagueMappings.forEach(function (mapping) {
      mappingByPathId[mapping.sourceLeagueId] = mapping;
    });
    const merged = homeItems.slice();
    let fetchedPages = 0, failedPages = 0;
    for (let i = 0; i < paths.length; i += 5) {
      const batch = paths.slice(i, i + 5);
      const pages = await Promise.all(batch.map(async function (entry) {
        try {
          const html = await requestText(ORIGIN + entry.path, ORIGIN + '/');
          const pageIdMatch = /\/match\/(\d+)\/live/.exec(entry.path);
          const mapping = pageIdMatch && mappingByPathId[pageIdMatch[1]];
          return parseMatches(html, entry.name, true).map(function (match) {
            match.sourceLeagueId = mapping ? mapping.sourceLeagueId : (pageIdMatch ? pageIdMatch[1] : '');
            match.sourceLeagueName = entry.name;
            match.sourceLeagueSlug = mapping ? mapping.espnLeagueId : '';
            match.standardLeagueId = mapping ? mapping.standardLeagueId : standardLeagueId(entry.name);
            return match;
          });
        } catch (e) {
          failedPages++;
          host.log('足球直播 88联赛页读取失败：' + JSON.stringify({
            league: entry.name, path: entry.path,
            error: clean(e && e.message ? e.message : e).slice(0, 120)
          }));
          return [];
        }
      }));
      pages.forEach(function (items) { fetchedPages++; merged.push.apply(merged, items); });
    }
    const byId = Object.create(null), items = [];
    merged.forEach(function (match) {
      if (!match || !validSourceMatchId(match.id)) return;
      const existing = byId[match.id];
      if (!existing) { byId[match.id] = match; items.push(match); return; }
      // 首页卡片可能没有联赛字段；用联赛页的权威归属补齐，避免去重时丢失映射。
      ['sourceLeagueId','sourceLeagueName','sourceLeagueSlug','standardLeagueId'].forEach(function (key) {
        if (!existing[key] && match[key]) existing[key] = match[key];
      });
    });
    host.log('足球直播 ESPN↔88联赛映射：' + JSON.stringify({
      discovered88Leagues: paths.length,
      mappedLeagues: leagueMappings.filter(function (item) { return !!item.espnLeagueId; }).length,
      unmapped88Leagues: leagueMappings.filter(function (item) { return !item.espnLeagueId; }).map(function (item) { return item.sourceLeagueName; }).slice(0, 20),
      sample: leagueMappings.slice(0, 12)
    }));
    host.log('足球直播 88赛事索引构建：' + JSON.stringify({
      homepageMatches: homeItems.length, discoveredLeaguePages: paths.length,
      fetchedLeaguePages: fetchedPages, failedLeaguePages: failedPages,
      mergedUniqueMatches: items.length,
      mappedMatchCount: items.filter(function (item) { return !!item.sourceLeagueSlug; }).length,
      // Keep J1-specific samples, but do not rely only on a successful ESPN↔88
      // league mapping: an unmapped Japanese page must still be visible in diagnostics.
      j1TeamSample: items.filter(function (item) {
        return item.sourceLeagueSlug === 'jpn.1' || /日职|日職|日本|j.?1|japan/i.test(clean(item.sourceLeagueName) + ' ' + clean(item.league));
      }).slice(0, 20).map(function (item) {
        return { id: item.id, home: item.home, away: item.away, league: item.league,
          sourceLeagueName: item.sourceLeagueName || '', sourceLeagueId: item.sourceLeagueId || '',
          sourceLeagueSlug: item.sourceLeagueSlug || '', date: item.date, kickoff: item.kickoff };
      }),
      // Always expose a small raw team sample and explicit team-name hits. This
      // distinguishes "88 has no J1 fixtures" from "the parser missed team labels".
      sourceTeamSample: items.slice(0, 24).map(function (item) {
        return { id: item.id, home: item.home, away: item.away, league: item.league,
          sourceLeagueName: item.sourceLeagueName || '', date: item.date, kickoff: item.kickoff };
      }),
      teamSearchSample: items.filter(function (item) {
        return /川崎|大阪钢巴|大阪ガンバ|kawasaki|gamba/i.test(clean(item.home) + ' ' + clean(item.away));
      }).slice(0, 20).map(function (item) {
        return { id: item.id, home: item.home, away: item.away, league: item.league,
          sourceLeagueName: item.sourceLeagueName || '', sourceLeagueId: item.sourceLeagueId || '',
          sourceLeagueSlug: item.sourceLeagueSlug || '', date: item.date, kickoff: item.kickoff };
      }),
      j1LeaguePages: paths.filter(function (item) {
        return /日职|日職|日本|j.?1|japan/i.test(item.name);
      }).map(function (item) { return { name: item.name, path: item.path }; }),
      leaguePageSample: paths.slice(0, 20).map(function (item) { return item.name; })
    }));
    sourceIndexCache = { at: Date.now(), items: items };
    return items;
  })();
  try { return await sourceIndexInflight; }
  finally { sourceIndexInflight = null; }
}
function normalizedLeagueToken(value) {
  const raw = clean(value);
  if (!raw) return '';
  const chinese = leagueChineseName(raw);
  return clean(chinese || raw).toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g, '');
}
// Explicitly confirmed exception for a J1 fixture omitted from 88's discoverable league index.
// Keep this registry narrow: ESPN event ID + league + exact teams + calendar date must all match.
const EXPLICIT_88_FIXTURE_MAP = {
  '401877524': { league: 'jpn.1', date: '2026-11-29', home: 'machidazelvia', away: 'tokyoverdy', sourceId: '133147' }
};
function explicit88SourceId(apiMatch) {
  if (!apiMatch) return '';
  const eventId = clean(apiMatch.apiEventId || '').replace(/^api:/, '');
  const mapping = EXPLICIT_88_FIXTURE_MAP[eventId];
  if (!mapping) return '';
  if (clean(apiMatch.apiLeague) !== mapping.league || clean(apiMatch.date) !== mapping.date) return '';
  if (normalizeTeamName(apiMatch.home) !== mapping.home || normalizeTeamName(apiMatch.away) !== mapping.away) return '';
  return mapping.sourceId;
}
function find88SourceMatch(apiMatch, sourceMatches, diagnostics) {
  const diag = diagnostics || {};
  diag.sourceCount = Array.isArray(sourceMatches) ? sourceMatches.length : 0;
  diag.invalidSource = 0; diag.teamMismatch = 0; diag.dateMismatch = 0;
  diag.kickoffMismatch = 0; diag.teamCandidates = 0; diag.ambiguous = false;
  diag.leagueMatched = 0; diag.leagueConflict = 0; diag.leagueIdMismatch = 0;
  diag.apiAgeGroup = leagueAgeGroup(apiMatch && (apiMatch.apiLeague || apiMatch.league));
  diag.apiChineseTeams = apiMatch ? [teamChineseName(apiMatch.home), teamChineseName(apiMatch.away)] : [];
  diag.apiNormalizedTeams = apiMatch ? [
    normalizeTeamName(teamChineseName(apiMatch.home)) + (diag.apiAgeGroup && !teamAgeGroup(apiMatch.home).age ? 'u' + diag.apiAgeGroup : ''),
    normalizeTeamName(teamChineseName(apiMatch.away)) + (diag.apiAgeGroup && !teamAgeGroup(apiMatch.away).age ? 'u' + diag.apiAgeGroup : '')
  ] : [];
  if (!apiMatch || !apiMatch.home || !apiMatch.away) { diag.reason = 'invalid-api-teams'; return null; }
  const apiLeague = normalizedLeagueToken(apiMatch.league || apiMatch.apiLeague);
  const candidates = [];
  (sourceMatches || []).forEach(function (source) {
    if (!source || !/^\d+$/.test(clean(source.id))) { diag.invalidSource++; return; }
    const apiCompetition = clean(apiMatch.apiLeague || apiMatch.league);
    const sourceCompetition = clean(source.sourceLeagueName || source.sourceLeagueSlug || source.league);
    if (!diag.sourceTeamSamples) diag.sourceTeamSamples = [];
    if (diag.sourceTeamSamples.length < 8) diag.sourceTeamSamples.push({
      league: sourceCompetition, home: clean(source.home), away: clean(source.away),
      normalizedHome: normalizeTeamName(source.home), normalizedAway: normalizeTeamName(source.away),
      ageGroup: leagueAgeGroup(sourceCompetition) || teamAgeGroup(source.home).age || teamAgeGroup(source.away).age || ''
    });
    const apiHomeChinese = teamChineseName(apiMatch.home), apiAwayChinese = teamChineseName(apiMatch.away);
    const apiHomeToHome = sameTeamNameInCompetition(apiHomeChinese, source.home, apiCompetition, sourceCompetition);
    const apiHomeToAway = sameTeamNameInCompetition(apiHomeChinese, source.away, apiCompetition, sourceCompetition);
    const apiAwayToHome = sameTeamNameInCompetition(apiAwayChinese, source.home, apiCompetition, sourceCompetition);
    const apiAwayToAway = sameTeamNameInCompetition(apiAwayChinese, source.away, apiCompetition, sourceCompetition);
    const homeHit = apiHomeToHome || apiHomeToAway, awayHit = apiAwayToHome || apiAwayToAway;
    const dualTeam = homeHit && awayHit, direct = dualTeam && apiHomeToHome && apiAwayToAway;
    const teamHitCount = dualTeam ? 2 : (homeHit || awayHit ? 1 : 0);
    const direction = dualTeam ? (direct ? 'home-away' : 'away-home') :
      (homeHit ? 'home-team-only' : awayHit ? 'away-team-only' : 'no-team-match');
    if (teamHitCount) diag.teamCandidates++; else diag.teamMismatch++;
    let score = (dualTeam ? 100 : teamHitCount ? 50 : 0) + (dualTeam && direct ? 8 : 0);
    let dayDiff = null, kickoffDiff = null, timezoneDateFallback = false;
    if (source.date && apiMatch.date) {
      const sourceDay = Date.parse(source.date.slice(0, 10) + 'T00:00:00Z');
      const apiDay = Date.parse(apiMatch.date.slice(0, 10) + 'T00:00:00Z');
      dayDiff = isFinite(sourceDay) && isFinite(apiDay) ? Math.round((apiDay - sourceDay) / 86400000) : null;
      if (dayDiff === 0) score += 18;
      else if (dayDiff !== null) diag.dateMismatch++;
    }
    if (source.kickoff && apiMatch.kickoff) {
      const a = /^(\d{1,2}):(\d{2})$/.exec(source.kickoff);
      const b = /^(\d{1,2}):(\d{2})$/.exec(apiMatch.kickoff);
      if (a && b) {
        const am = Number(a[1]) * 60 + Number(a[2]), bm = Number(b[1]) * 60 + Number(b[2]);
        const rawDiff = Math.abs(am - bm);
        kickoffDiff = Math.min(rawDiff, 1440 - rawDiff);
        if (kickoffDiff <= (teamHitCount === 1 ? 15 : 180)) score += Math.max(0, 18 - Math.floor(kickoffDiff / 10));
        else diag.kickoffMismatch++;
      }
    }
    const sourceLeague = normalizedLeagueToken(source.sourceLeagueName || source.league);
    const sourceLeagueSlug = clean(source.sourceLeagueSlug);
    let leagueRelation = 'unknown';
    if (apiMatch.apiLeague && sourceLeagueSlug) {
      if (clean(apiMatch.apiLeague) !== sourceLeagueSlug) {
        // ESPN 与 88 的联赛目录 ID 不一定同源。
        // 单队命中仍可在同日、近似相同开球时间且候选唯一时确认；联赛冲突只作为降权因素。
        diag.leagueIdMismatch++;
        leagueRelation = 'id-conflict';
        score -= 12;
      } else {
        score += 24; leagueRelation = 'mapped-id'; diag.leagueMatched++;
      }
    } else if (apiLeague && sourceLeague && sourceLeague !== normalizedLeagueToken('88直播源')) {
      if (apiLeague === sourceLeague) { score += 8; leagueRelation = 'same-name'; diag.leagueMatched++; }
      else { score -= 5; leagueRelation = 'different-name'; diag.leagueConflict++; }
    }
    const apiKickoff = /^(\d{1,2}):(\d{2})$/.exec(clean(apiMatch.kickoff));
    const earlyKickoff = apiKickoff && Number(apiKickoff[1]) < 6;
    const sameLiveStatus = clean(apiMatch.status) === 'live' && clean(source.status) === 'live';
    const leagueNameExact = !!(apiLeague && sourceLeague && apiLeague === sourceLeague);
    const sourceHasScore = source.homeScore != null && source.awayScore != null;
    const scoreConsistent = !sourceHasScore ||
      (direct
        ? Number(source.homeScore) === Number(apiMatch.homeScore) && Number(source.awayScore) === Number(apiMatch.awayScore)
        : Number(source.homeScore) === Number(apiMatch.awayScore) && Number(source.awayScore) === Number(apiMatch.homeScore));
    timezoneDateFallback = dayDiff === 1 && !source.kickoff && !!earlyKickoff &&
      dualTeam && sameLiveStatus && (leagueRelation === 'mapped-id' || leagueNameExact) && scoreConsistent;
    if (timezoneDateFallback) { score += 6; diag.timezoneDateFallback = (diag.timezoneDateFallback || 0) + 1; }
    const dateExact = dayDiff === 0;
    const dateWithinTwoDays = dayDiff !== null && Math.abs(dayDiff) <= 2;
    // 双队命中沿用 3 小时容差；单队兜底必须同日且开球时间相差不超过 15 分钟。
    const kickoffWithinWindow = kickoffDiff !== null && kickoffDiff <= 180;
    const kickoffTightWindow = kickoffDiff !== null && kickoffDiff <= 15;
    const shiftedDateMatch = !dateExact && dateWithinTwoDays && dualTeam;
    const sameDayTeamMatch = dateExact && teamHitCount > 0 &&
      (dualTeam || kickoffTightWindow);
    // 有球队命中时按正常/延期两类规则判断；无球队命中时保留原有日期/时间候选逻辑。
    if (teamHitCount) {
      if (!sameDayTeamMatch && !shiftedDateMatch && !timezoneDateFallback) return;
    } else if (!dateExact && !kickoffWithinWindow) {
      return;
    }
    const kickoffExact = kickoffWithinWindow;
    const matchedDimensions = (dualTeam ? 2 : teamHitCount ? 1 : 0) +
      (dateExact ? 1 : 0) + (kickoffExact ? 1 : 0) + (shiftedDateMatch ? 1 : 0);
    if (!matchedDimensions) return;
    if (dateExact) score += 12;
    if (dateWithinTwoDays && !dateExact && shiftedDateMatch) score += 6;
    if (kickoffWithinWindow) score += Math.max(0, 18 - Math.floor(kickoffDiff / 10));
    candidates.push({ source: source, score: score + matchedDimensions * 4,
      matchedDimensions: matchedDimensions, direct: direct, dualTeam: dualTeam,
      direction: direction, dayDiff: dayDiff, kickoffDiff: kickoffDiff,
      shiftedDateMatch: shiftedDateMatch, timezoneDateFallback: timezoneDateFallback,
      leagueRelation: leagueRelation });
  });
  if (!candidates.length) {
    diag.reason = diag.leagueIdMismatch > 0 ? 'league-id-mismatch' :
      diag.kickoffMismatch > 0 ? 'kickoff-mismatch' :
      diag.dateMismatch > 0 ? 'date-mismatch' :
      diag.teamCandidates === 0 ? 'team-not-found' : 'no-valid-candidate';
    return null;
  }
  candidates.sort(function (a, b) {
    return b.score - a.score || (a.dualTeam === b.dualTeam ? 0 : a.dualTeam ? -1 : 1) ||
      String(a.source.id).localeCompare(String(b.source.id));
  });
  const best = candidates[0], second = candidates[1];
  if (second && second.source.id !== best.source.id &&
      (second.score === best.score || (best.direction !== 'no-team-match' && !best.dualTeam))) {
    diag.ambiguous = true; diag.reason = 'ambiguous-team-candidates';
    diag.candidateScores = candidates.slice(0, 5).map(function (item) {
      return { id: item.source.id, score: item.score, dualTeam: item.dualTeam,
        direction: item.direction, dateDiff: item.dayDiff, kickoffDiff: item.kickoffDiff,
        league: item.leagueRelation, timezoneDateFallback: !!item.timezoneDateFallback };
    });
    return null;
  }
  diag.reason = 'matched'; diag.selectedSourceId = best.source.id;
  diag.matchScore = best.score; diag.matchDirection = best.direction;
  diag.matchedDimensions = best.matchedDimensions;
  diag.matchType = best.dualTeam ? 'both-teams' :
    best.direction === 'no-team-match' ? (best.dayDiff === 0 ? 'date-only' : 'kickoff-only') : 'one-team';
  diag.leagueRelation = best.leagueRelation;
  diag.timeDeltaMinutes = best.timezoneDateFallback ? null : best.kickoffDiff;
  diag.dateDeltaDays = best.dayDiff;
  diag.shiftedDateMatch = !!best.shiftedDateMatch;
  diag.timeWindowMinutes = best.dualTeam ? 180 : 15;
  diag.timezoneDateFallback = !!best.timezoneDateFallback;
  return best.source;
}
async function attach88PlaybackSources(matches, prefetchedSourceMatches) {
  if (!matches || !matches.length) return matches || [];
  let sourceMatches = Array.isArray(prefetchedSourceMatches) ? prefetchedSourceMatches : [];
  if (!Array.isArray(prefetchedSourceMatches)) {
    try {
      sourceMatches = await get88SourceIndex();
    } catch (e) {
      host.log('足球直播：88 看球播放源索引暂不可用：' + clean(e && e.message ? e.message : e));
      return matches;
    }
  }
  let attached = 0;
  matches.forEach(function (match) {
    const explicitId = explicit88SourceId(match);
    if (explicitId) {
      match.sourceMatchId = explicitId;
      attached++;
      host.log('足球直播 API→88赛事使用已确认直连映射：' + JSON.stringify({
        apiEventId: match.apiEventId, sourceMatchId: explicitId,
        teams: [match.home, match.away], league: match.apiLeague, date: match.date
      }));
      return;
    }
    const best = find88SourceMatch(match, sourceMatches);
    if (best) {
      match.sourceMatchId = best.id;
      if (!match.homeLogo && best.homeLogo) match.homeLogo = best.homeLogo;
      if (!match.awayLogo && best.awayLogo) match.awayLogo = best.awayLogo;
      attached++;
    }
  });
  const unmatchedSample = matches.filter(function (m) { return !m.sourceMatchId; }).slice(0, 8)
    .map(function (m) { return { league: m.apiLeague, date: m.date, kickoff: m.kickoff, home: m.home, away: m.away }; });
  host.log('足球直播 API赛事关联88播放源：' + JSON.stringify({
    apiMatchCount: matches.length, sourceMatchCount: sourceMatches.length,
    attachedCount: attached, unattachedCount: matches.length - attached,
    sourceSample: sourceMatches.slice(0, 5).map(function (m) {
      return { date: m.date, kickoff: m.kickoff, home: m.home, away: m.away };
    }),
    unmatchedSample: unmatchedSample
  }));
  return matches;
}
function apiLeagueCategories(leagues) {
  return [{ id: 'all', name: '全部足球' }].concat(leagues.map(function (league) {
    return { id: league.slug, name: leagueChineseName(league),
      logo: league.logo || undefined };
  }));
}
async function enrichWithScoreApi(matches) {
  if (!matches || !matches.length) return matches || [];
  try {
    const leagues = await scoreLeagues(), requests = Object.create(null), leagueByMatch = Object.create(null);
    const unmatchedLeagues = Object.create(null);
    matches.forEach(function (match) {
      const slug = leagueForMatch(match.league, leagues);
      if (!slug) {
        const label = clean(match.league) || '(空联赛)';
        unmatchedLeagues[label] = (unmatchedLeagues[label] || 0) + 1;
        return;
      }
      const date = scoreDate(match.date), key = slug + '|' + date;
      leagueByMatch[match.id] = { slug: slug, date: date };
      if (!requests[key]) requests[key] = { slug: slug, date: date };
    });
    const keys = Object.keys(requests);
    host.log('足球直播比分匹配诊断：' + JSON.stringify({
      matchCount: matches.length,
      leagueCatalogCount: leagues.length,
      matchedMatchCount: Object.keys(leagueByMatch).length,
      scoreboardRequestCount: keys.length,
      unmatchedLeagueNames: unmatchedLeagues,
      requestSample: keys.slice(0, 8)
    }));
    const fetched = await Promise.all(keys.map(async function (key) {
      const query = requests[key], cacheKey = query.slug + '|' + query.date;
      const cached = scoreBoardCache[cacheKey];
      if (cached && Date.now() - cached.at < SCORE_CACHE_MS) {
        return { key: key, events: cached.events, cached: true };
      }
      try {
        const data = await scoreJson(SCORE_API + '/' + encodeURIComponent(query.slug) + '/scoreboard?dates=' + query.date);
        const events = scoreboardEvents(data);
        scoreBoardCache[cacheKey] = { at: Date.now(), events: events };
        host.log('足球直播比分赛事目录：' + JSON.stringify({
          league: query.slug, date: query.date, eventCount: events.length,
          teamSample: events.slice(0, 5).map(function (event) {
            const teams = apiEventTeams(event);
            return { home: teams.home.name, away: teams.away.name, date: clean(event.date) };
          }),
          responseKeys: data && typeof data === 'object' && !Array.isArray(data) ? Object.keys(data).slice(0, 10) : []
        }));
        return { key: key, events: events, cached: false };
      } catch (e) {
        host.log('足球直播比分 API 暂不可用：' + query.slug + ' ' + clean(e && e.message ? e.message : e));
        return { key: key, events: [], cached: false };
      }
    }));
    const eventMap = Object.create(null);
    fetched.forEach(function (result) { eventMap[result.key] = result.events; });
    let matchedCount = 0;
    const unmatchedTeams = [];
    matches.forEach(function (match) {
      const ref = leagueByMatch[match.id];
      if (!ref) return;
      const found = findApiEvent(match, eventMap[ref.slug + '|' + ref.date] || []);
      if (!found) {
        if (unmatchedTeams.length < 8) unmatchedTeams.push({
          league: match.league, home: match.home, away: match.away, date: match.date
        });
        return;
      }
      matchedCount++;
      const event = found.event, teams = found.teams, state = apiEventStatus(event);
      match.apiLeague = ref.slug;
      match.apiEventId = clean(event.id || event.uid || '');
      if (teams.home.score != null) match.homeScore = teams.home.score;
      if (teams.away.score != null) match.awayScore = teams.away.score;
      if (teams.home.logo) match.homeLogo = teams.home.logo;
      if (teams.away.logo) match.awayLogo = teams.away.logo;
      if (state.status) match.status = state.status;
      if (state.elapsedTime) match.elapsedTime = state.elapsedTime;
      if (state.statusText) match.apiStatusText = state.statusText;
    });
    host.log('足球直播比分匹配结果：' + JSON.stringify({
      scoreboardCount: fetched.length,
      eventCount: fetched.reduce(function (sum, result) { return sum + result.events.length; }, 0),
      matchedCount: matchedCount,
      unmatchedSample: unmatchedTeams
    }));
  } catch (e) {
    host.log('足球直播比分 API 回退至 88 看球数据：' + clean(e && e.message ? e.message : e));
  }
  return matches;
}

function validMatchId(id) {
  const value = clean(id);
  if (!/^\d{1,12}$/.test(value)) fail('E_PARSE', '比赛编号无效');
  return value;
}
function queryParameter(rawUrl, wanted) {
  const match = /\?([^#]*)/.exec(clean(rawUrl));
  if (!match) return '';
  const parts = match[1].split('&');
  for (let i = 0; i < parts.length; i++) {
    const eq = parts[i].indexOf('=');
    if (eq < 0) continue;
    let key = parts[i].slice(0, eq), value = parts[i].slice(eq + 1);
    try { key = decodeURIComponent(key.replace(/\+/g, '%20')); } catch (_) {}
    if (key.toLowerCase() !== wanted.toLowerCase()) continue;
    for (let pass = 0; pass < 3; pass++) {
      let decoded = value;
      try { decoded = decodeURIComponent(value.replace(/\+/g, '%20')); } catch (_) {}
      if (decoded === value) break;
      value = decoded;
    }
    return value;
  }
  return '';
}
function extract88PlayerMedia(rawUrl) {
  const raw = clean(rawUrl), h = hostOf(raw);
  if (!(h === '88player.top' || h.endsWith('.88player.top'))) return '';
  const direct = queryParameter(raw, 'url') || queryParameter(raw, 'src');
  if (direct) return direct;
  const embed = queryParameter(raw, 'embed');
  if (embed) {
    try { return decodeBase64Utf8(embed); } catch (_) {}
  }
  return '';
}
function isPotentiallyPlayableLink(rawUrl) {
  const raw = clean(rawUrl);
  if (!raw) return false;
  if (/^https?:\/\//i.test(raw) && /\.m3u8(?:[?#]|$)/i.test(raw)) {
    return isAllowedMediaHost(hostOf(raw));
  }
  if (playerPageInfo(raw)) return true;
  // 88player 的包装地址路径并不固定，按 URL 参数识别，而不是只认 /m3u8.html。
  const wrapped = extract88PlayerMedia(raw);
  return !!wrapped && /^https?:\/\//i.test(wrapped) &&
    /\.m3u8(?:[?#]|$)/i.test(wrapped) && isAllowedMediaHost(hostOf(wrapped));
}

const SOURCE_LINK_CACHE_MS = 60000;
const sourceLinksCache = Object.create(null);
const sourceLinksInflight = Object.create(null);
function parsePlayPageLinks(html) {
  const source = String(html || '').replace(/\\\//g, '/').replace(/\u0026/gi, '&');
  const found = [];
  function add(raw, name) {
    let url = decodeHTML(String(raw || '')).trim();
    url = url.replace(/^['"\s]+|['"\s]+$/g, '').replace(/\\\//g, '/');
    if (!url || !isPotentiallyPlayableLink(url)) return;
    found.push({ name: clean(name), url: url });
  }
  // 优先读取页面元素上明确标注的播放地址及线路名称。
  const tags = /<([a-z][a-z0-9:-]*)\b([^>]*)>/gi;
  let tag;
  while ((tag = tags.exec(source)) !== null) {
    const attrs = tag[2], values = Object.create(null);
    const attrRe = /\b([a-z0-9_:-]+)\s*=\s*(['"])([\s\S]*?)\2/gi;
    let attr;
    while ((attr = attrRe.exec(attrs)) !== null) values[attr[1].toLowerCase()] = attr[3];
    const name = values['data-name'] || values['data-title'] || values.title ||
      values['aria-label'] || '';
    ['href','src','data-url','data-src','data-href','data-play','url','playurl'].forEach(function (key) {
      if (values[key]) add(values[key], name);
    });
  }
  // 部分版本把线路 URL 放在内联配置中；只提取明确受支持的播放入口。
  const urlRe = /https?:\/\/[^"'<>\s]+/gi;
  let match;
  while ((match = urlRe.exec(source)) !== null) add(match[0], '');
  const deduped = [], seen = Object.create(null);
  found.forEach(function (item) {
    const key = item.url.replace(/&amp;/gi, '&').trim();
    if (seen[key]) return;
    seen[key] = true;
    item.name = item.name || ('网页线路 ' + (deduped.length + 1));
    deduped.push(item);
  });
  return deduped;
}
function stableLineFingerprint(item) {
  const url = clean(item && item.url).replace(/&amp;/gi, '&');
  if (!url) return '';
  function hash(seed) {
    let h = seed >>> 0;
    for (let i = 0; i < url.length; i++) {
      h ^= url.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }
  return hash(2166136261) + hash(2246822519);
}
function lineEpisodeId(matchId, item) {
  const fingerprint = stableLineFingerprint(item);
  if (!fingerprint) fail('E_PARSE', '直播线路缺少有效地址');
  return validMatchId(matchId) + '::h' + fingerprint;
}
async function sourceLinks(matchId) {
  const id = validMatchId(matchId), now = Date.now();
  const cached = sourceLinksCache[id];
  if (cached && now - cached.at < SOURCE_LINK_CACHE_MS) return cached.items;
  if (sourceLinksInflight[id]) return sourceLinksInflight[id];
  const task = (async function () {
    const playUrl = ORIGIN + '/live/' + id + '/play';
    // 两个公开入口独立请求：任一接口异常都不能阻断另一入口返回的线路。
    const results = await Promise.all([
      requestText(ORIGIN + '/live/' + id + '/source', playUrl, 8000).then(function (raw) {
        try { return { kind: 'source-api', items: parseSourceList(raw) }; }
        catch (e) { return { kind: 'source-api', items: [], error: clean(e && e.message ? e.message : e) }; }
      }).catch(function (e) {
        return { kind: 'source-api', items: [], error: clean(e && e.message ? e.message : e) };
      }),
      requestText(playUrl, ORIGIN + '/', 8000).then(function (html) {
        return { kind: 'play-page', items: parsePlayPageLinks(html) };
      }).catch(function (e) {
        return { kind: 'play-page', items: [], error: clean(e && e.message ? e.message : e) };
      })
    ]);
    const merged = [], seen = Object.create(null);
    results.forEach(function (result) {
      result.items.forEach(function (item) {
        const url = clean(item && item.url);
        if (!url) return;
        const key = url.replace(/&amp;/gi, '&').trim();
        if (seen[key]) return;
        seen[key] = true;
        merged.push({ name: clean(item.name) || ('线路 ' + (merged.length + 1)), url: url });
      });
    });
    host.log('足球直播双通道线路发现：' + JSON.stringify({
      matchId: id,
      sourceApiCount: results[0].items.length,
      playPageCount: results[1].items.length,
      mergedCount: merged.length,
      sourceApiError: results[0].error || '',
      playPageError: results[1].error || ''
    }));
    if (!merged.length) fail('E_NOT_FOUND', '这场比赛暂时没有发现可识别的公开直播线路');
    sourceLinksCache[id] = { at: Date.now(), items: merged };
    const keys = Object.keys(sourceLinksCache);
    if (keys.length > 80) {
      keys.sort(function (a, b) { return sourceLinksCache[a].at - sourceLinksCache[b].at; });
      for (let i = 0; i < keys.length - 80; i++) delete sourceLinksCache[keys[i]];
    }
    return merged;
  })();
  sourceLinksInflight[id] = task;
  try { return await task; }
  finally { delete sourceLinksInflight[id]; }
}
function matchMetaFromPage(html) {
  const titleMeta = /<meta[^>]+property=['"]og:title['"][^>]+content=['"]([^'"]+)/i.exec(html);
  const teams = classTexts(html, 'team-name');
  const teamTitle = teams.length >= 2 ? teams[0] + ' vs ' + teams[1] : '';
  return { title: titleMeta ? textOf(titleMeta[1]) : (teamTitle || '足球赛事'), teams: teams };
}
function findMatch(id, items) {
  for (let i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
  return null;
}

function sourceProvidersEnabled() {
  const settings = host.settings || {};
  const legacy = clean(settings.source);
  const legacyJrs = legacy !== '仅 88';
  const legacy88 = legacy !== '仅 jrs';
  function resolve(key, fallback) {
    const value = settings[key];
    if (value === true || clean(value) === '开启' || clean(value).toLowerCase() === 'true') return true;
    if (value === false || clean(value) === '关闭' || clean(value).toLowerCase() === 'false') return false;
    return fallback;
  }
  return { jrs: resolve('jrsEnabled', legacyJrs), source88: resolve('source88Enabled', legacy88),
    migu: resolve('miguEnabled', true), xixi: resolve('xixiEnabled', true),
    kafei: resolve('kafeiReplayEnabled', true) };
}
function miguMd5(input) {
  const source = unescape(encodeURIComponent(String(input)));
  const bytes = [];
  for (let i = 0; i < source.length; i++) bytes.push(source.charCodeAt(i) & 255);
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 0; i < 8; i++) bytes.push(Math.floor(bitLength / Math.pow(256, i)) & 255);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const shifts = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,
    5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,
    4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,
    6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  const constants = [];
  for (let i = 0; i < 64; i++) constants[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  function rotate(x, c) { return (x << c) | (x >>> (32 - c)); }
  for (let offset = 0; offset < bytes.length; offset += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) {
      const p = offset + i * 4;
      words[i] = (bytes[p] | (bytes[p + 1] << 8) | (bytes[p + 2] << 16) | (bytes[p + 3] << 24)) >>> 0;
    }
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const next = d;
      d = c; c = b;
      const sum = (a + f + constants[i] + words[g]) >>> 0;
      b = (b + rotate(sum, shifts[i])) >>> 0;
      a = next;
    }
    a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
  }
  function hexLE(value) {
    let out = '';
    for (let i = 0; i < 4; i++) out += ('0' + ((value >>> (i * 8)) & 255).toString(16)).slice(-2);
    return out;
  }
  return hexLE(a0) + hexLE(b0) + hexLE(c0) + hexLE(d0);
}
const MIGU_ORIGIN = 'https://vms-sc.miguvideo.com';
const MIGU_MATCH_LIST = 'https://v0-sc.miguvideo.com/vms-match/v6/staticcache/basic/match-list/normal-match-list/0/all/default/1/miguvideo';
const MIGU_UA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';
const MIGU_CLIENT_ID = miguMd5(String(Date.now()));
const MIGU_INDEX_CACHE_MS = 600000;
let miguIndexCache = { at: 0, items: [] };
let miguIndexInflight = null;
async function miguJson(url, timeoutMs) {
  const res = await host.http.request({
    url: url,
    headers: { 'User-Agent': MIGU_UA, 'Referer': 'https://www.miguvideo.com/',
      'Accept': 'application/json, text/plain, */*', 'Accept-Language': 'zh-CN,zh;q=0.9' },
    timeout: timeoutMs || 15000,
    cloudflare: 'off'
  });
  if (!res || res.status < 200 || res.status >= 300) {
    throw new Error('咪咕 API HTTP ' + (res ? res.status : 0));
  }
  if (res.body && typeof res.body === 'object') return res.body;
  return JSON.parse(String(res.body || '{}'));
}
function miguTeamName(value) {
  if (typeof value === 'string') return clean(value);
  if (!value || typeof value !== 'object') return '';
  return clean(value.name || value.displayName || value.teamName || value.shortName || value.title || '');
}
function miguDateIso(value) {
  const raw = clean(value);
  const digits = raw.replace(/[^0-9]/g, '');
  if (/^\d{8}$/.test(digits)) return digits.slice(0,4) + '-' + digits.slice(4,6) + '-' + digits.slice(6,8);
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : '';
}
function miguTime(value) {
  const match = /(\d{1,2}):(\d{2})/.exec(clean(value));
  return match ? ('0' + match[1]).slice(-2) + ':' + match[2] : '';
}
async function getMiguSourceIndex() {
  if (Date.now() - miguIndexCache.at < MIGU_INDEX_CACHE_MS) return miguIndexCache.items;
  if (miguIndexInflight) return miguIndexInflight;
  miguIndexInflight = (async function () {
    let payload;
    try { payload = await miguJson(MIGU_MATCH_LIST); }
    catch (firstError) {
      const fallback = MIGU_MATCH_LIST.replace(/^https:/, 'http:');
      payload = await miguJson(fallback);
    }
    const body = payload && (payload.body || payload.data || payload);
    const matchMap = body && body.matchList && typeof body.matchList === 'object' ? body.matchList : {};
    const days = Array.isArray(body && body.days) ? body.days : Object.keys(matchMap);
    const items = [], seen = Object.create(null), u17RawMatches = [];
    days.forEach(function (dayValue) {
      const date = miguDateIso(dayValue);
      const dayKey = clean(dayValue).replace(/[^0-9]/g, '');
      const rows = Array.isArray(matchMap[dayValue]) ? matchMap[dayValue] :
        (Array.isArray(matchMap[dayKey]) ? matchMap[dayKey] : []);
      rows.forEach(function (raw) {
        if (!raw || typeof raw !== 'object') return;
        const id = clean(raw.mgdbId || raw.matchId || raw.id);
        if (!/^\d{1,16}$/.test(id) || seen[id]) return;
        const competition = clean(raw.competitionName || raw.leagueName ||
          raw.competition && raw.competition.name || raw.categoryName || '');
        if (!competition || NON_FOOTBALL.test(competition)) return;
        const teams = Array.isArray(raw.confrontTeams) ? raw.confrontTeams : [];
        let home = miguTeamName(teams[0]), away = miguTeamName(teams[1]);
        // Temporary diagnostic: retain the actual Migu U17 World Cup API team labels
        // before any name normalization, so ESPN/Migu matching can be verified.
        const u17Pattern = /u[\s._-]*17|under[\s._-]*17|世少赛|少年世界杯|17岁/i;
        if (u17Pattern.test(competition) || u17Pattern.test(home + ' ' + away)) {
          u17RawMatches.push({
            id: id, league: competition, date: date,
            rawTeams: teams.slice(0, 2).map(function (team) {
              if (typeof team === 'string') return team;
              if (!team || typeof team !== 'object') return '';
              return {
                name: clean(team.name), displayName: clean(team.displayName),
                teamName: clean(team.teamName), shortName: clean(team.shortName),
                title: clean(team.title)
              };
            }),
            parsedTeams: [home, away],
            matchTitle: clean(raw.pkInfoTitle || raw.matchName || '')
          });
        }
        if (!home || !away) {
          const title = clean(raw.pkInfoTitle || raw.matchName || '');
          const split = /\s*(?:VS|vs\.?|对阵)\s*/i.exec(title);
          if (split) {
            home = clean(title.slice(0, split.index));
            away = clean(title.slice(split.index + split[0].length));
          }
        }
        if (!home || !away || NON_FOOTBALL.test(home + ' ' + away)) return;
        const kickoff = miguTime(raw.startTimeStr || raw.matchTime || raw.startTime || raw.keyword || '');
        const item = {
          id: id, mgdbId: id, provider: 'migu', league: competition,
          sourceLeagueName: competition, home: home, away: away,
          date: date, kickoff: kickoff, status: clean(raw.status || raw.matchStatus || 'upcoming'),
          homeLogo: clean(teams[0] && (teams[0].logo || teams[0].pic) || ''),
          awayLogo: clean(teams[1] && (teams[1].logo || teams[1].pic) || '')
        };
        seen[id] = true;
        items.push(item);
      });
    });
    host.log('足球直播 咪咕赛事索引：' + JSON.stringify({
      days: days.length, matches: items.length,
      sample: items.slice(0, 5).map(function (item) {
        return { id: item.id, league: item.league, home: item.home, away: item.away, date: item.date };
      })
    }));
    // Temporary, bounded batches keep each device log readable while listing every U17 match.
    for (let i = 0; i < u17RawMatches.length; i += 8) {
      host.log('足球直播 咪咕U17原始队名诊断：' + JSON.stringify({
        batch: Math.floor(i / 8) + 1, total: u17RawMatches.length,
        matches: u17RawMatches.slice(i, i + 8)
      }));
    }
    miguIndexCache = { at: Date.now(), items: items };
    return items;
  })();
  try { return await miguIndexInflight; }
  finally { miguIndexInflight = null; }
}
async function miguDetailLines(mgdbId) {
  return cachedDetailLines('migu:' + clean(mgdbId), function () { return miguDetailLinesFresh(mgdbId); });
}
async function miguDetailLinesFresh(mgdbId) {
  const id = clean(mgdbId);
  if (!/^\d{1,16}$/.test(id)) fail('E_PARSE', '咪咕赛事编号无效');
  const payload = await miguJson(MIGU_ORIGIN + '/vms-match/v6/staticcache/basic/basic-data/' +
    encodeURIComponent(id) + '/miguvideo', 8000);
  const body = payload && (payload.body || payload.data || payload);
  const multi = body && body.multiPlayList || {};
  const liveList = Array.isArray(multi.liveList) ? multi.liveList : [];
  const lines = [], seen = Object.create(null);
  liveList.forEach(function (live) {
    const pid = clean(live && live.pID);
    if (!/^\d{1,20}$/.test(pid) || seen[pid] || /集锦|花絮|预告/.test(clean(live.name))) return;
    seen[pid] = true;
    lines.push({ pid: pid, name: clean(live.name) || ('咪咕线路 ' + (lines.length + 1)),
      startTime: clean(live.startTimeStr || '') });
  });
  return lines;
}
function findMiguSourceMatch(apiMatch, sourceMatches, diagnostics) {
  const diag = diagnostics || {};
  diag.sourceCount = Array.isArray(sourceMatches) ? sourceMatches.length : 0;
  diag.teamMismatch = 0; diag.dateMismatch = 0; diag.ambiguous = false;
  if (!apiMatch || !apiMatch.home || !apiMatch.away) { diag.reason = 'invalid-api-teams'; return null; }
  const apiCompetition = clean(apiMatch.apiLeague || apiMatch.league);
  const apiLeague = normalizedLeagueToken(apiMatch.league || apiMatch.apiLeague);
  const candidates = [];
  (sourceMatches || []).forEach(function (source) {
    if (!source || !/^\d{1,16}$/.test(clean(source.mgdbId || source.id))) return;
    const direct = sameTeamNameInCompetition(apiMatch.home, source.home, apiCompetition, source.sourceLeagueName || source.league) &&
      sameTeamNameInCompetition(apiMatch.away, source.away, apiCompetition, source.sourceLeagueName || source.league);
    const reverse = sameTeamNameInCompetition(apiMatch.home, source.away, apiCompetition, source.sourceLeagueName || source.league) &&
      sameTeamNameInCompetition(apiMatch.away, source.home, apiCompetition, source.sourceLeagueName || source.league);
    if (!direct && !reverse) { diag.teamMismatch++; return; }
    let score = direct ? 120 : 112;
    const sourceDate = clean(source.date), apiDate = clean(apiMatch.date);
    let dayDiff = null;
    if (sourceDate && apiDate) {
      const a = Date.parse(sourceDate + 'T00:00:00Z'), b = Date.parse(apiDate + 'T00:00:00Z');
      if (isFinite(a) && isFinite(b)) dayDiff = Math.round((a - b) / 86400000);
      if (dayDiff === 0) score += 25;
      else if (dayDiff !== null && Math.abs(dayDiff) === 1) score += 8;
      else if (dayDiff !== null) { diag.dateMismatch++; return; }
    } else { score -= 15; }
    const sourceLeague = normalizedLeagueToken(source.sourceLeagueName || source.league);
    if (apiLeague && sourceLeague) {
      if (apiLeague === sourceLeague) score += 18;
      else score -= 8;
    }
    const sourceKickoff = clean(source.kickoff), apiKickoff = clean(apiMatch.kickoff);
    if (sourceKickoff && apiKickoff) {
      const a = /^(\d{1,2}):(\d{2})$/.exec(sourceKickoff);
      const b = /^(\d{1,2}):(\d{2})$/.exec(apiKickoff);
      if (a && b) {
        const delta = Math.abs((Number(a[1]) * 60 + Number(a[2])) - (Number(b[1]) * 60 + Number(b[2])));
        const diff = Math.min(delta, 1440 - delta);
        if (diff <= 30) score += 12;
        else if (diff > 180) return;
      }
    }
    candidates.push({ source: source, score: score, direct: direct, dayDiff: dayDiff });
  });
  candidates.sort(function (a, b) { return b.score - a.score; });
  if (!candidates.length) { diag.reason = 'no-team-date-match'; return null; }
  if (candidates.length > 1 && candidates[0].score - candidates[1].score < 8) {
    diag.ambiguous = true; diag.reason = 'ambiguous-migu-matches';
    diag.candidates = candidates.slice(0, 4).map(function (item) {
      return { id: item.source.mgdbId || item.source.id, score: item.score, dayDiff: item.dayDiff };
    });
    return null;
  }
  diag.reason = 'matched';
  diag.selectedMiguId = clean(candidates[0].source.mgdbId || candidates[0].source.id);
  return candidates[0].source;
}
function miguPlayUrl(pid) {
  const id = clean(pid);
  if (!/^\d{1,20}$/.test(id)) fail('E_PARSE', '咪咕节目编号无效');
  const timestamp = String(Date.now());
  const appVersion = '2600034600';
  const salt = String(Math.floor(Math.random() * 1000000)).padStart(6, '0') + '25';
  const sign = miguMd5(miguMd5(timestamp + id + appVersion.substring(0, 8)) +
    '2cac4f2c6c3346a5b34e085725ef7e33migu' + salt.substring(0, 4));
  const headers = {
    AppVersion: appVersion, TerminalId: 'android',
    'X-UP-CLIENT-CHANNEL-ID': appVersion + '-99000-201600010010028',
    ClientId: MIGU_CLIENT_ID
  };
  if (id !== '641886683' && id !== '641886773') headers.appCode = 'miguvideo_default_android';
  const endpoint = 'https://play.miguvideo.com/playurl/v1/play/playurl?sign=' + sign +
    '&rateType=3&contId=' + encodeURIComponent(id) + '&timestamp=' + timestamp +
    '&salt=' + salt + '&flvEnable=true&super4k=true';
  return host.http.request({ url: endpoint, headers: headers, timeout: 15000, cloudflare: 'off' }).then(function (res) {
    if (!res || res.status < 200 || res.status >= 300) {
      throw new Error('咪咕播放地址 API HTTP ' + (res ? res.status : 0));
    }
    let payload = res.body;
    if (typeof payload === 'string') {
      try { payload = JSON.parse(payload); } catch (_) { payload = null; }
    }
    const body = payload && (payload.body || payload.data || payload);
    const url = clean(body && body.urlInfo && body.urlInfo.url);
    if (!url) throw new Error('咪咕未返回匿名高清播放地址');
    const match = /(?:\?|&)puData=([^&]+)/.exec(url);
    const puData = match ? match[1] : '';
    if (!puData) throw new Error('咪咕播放地址缺少 puData');
    const keys = 'cdabyzwxkl', chars = [];
    for (let i = 0; i < puData.length / 2; i++) {
      chars.push(puData[puData.length - i - 1], puData[i]);
      if (i === 1) chars.push('v');
      else if (i === 2) chars.push(keys[Number(String(new Date().getFullYear()).charAt(2))] || '');
      else if (i === 3) chars.push(keys[Number(id.charAt(6))] || '');
      else if (i === 4) chars.push('a');
    }
    const ddCalcu = chars.join('');
    return { url: url + '&ddCalcu=' + ddCalcu + '&sv=10004&ct=android',
      headers: { Referer: 'https://www.miguvideo.com/', 'User-Agent': MIGU_UA } };
  });
}

const XIXI_ORIGIN = 'https://www.xixizb.com';
const XIXI_INDEX_CACHE_MS = 600000;
let xixiIndexCache = { at: 0, items: [] };
let xixiIndexInflight = null;
async function xixiText(url, timeoutMs) {
  const res = await host.http.request({
    url: url,
    headers: { 'User-Agent': UA, 'Referer': XIXI_ORIGIN + '/', 'Accept-Language': 'zh-CN,zh;q=0.9' },
    timeout: timeoutMs || 20000, cloudflare: 'off'
  });
  if (!res || res.status < 200 || res.status >= 300) {
    throw new Error('西西直播请求失败：HTTP ' + (res ? res.status : 0));
  }
  return String(res.body || '');
}
function xixiParseIndex(html) {
  const items = [], seen = Object.create(null);
  const rowRe = /<li class="fixture-row[\s\S]*?<\/li>/g;
  let row;
  while ((row = rowRe.exec(html)) !== null) {
    const text = row[0];
    const dt = /datetime="([^"]+)"/.exec(text);
    const lg = /fixture-league" title="([^"]+)"/.exec(text);
    const mid = /href="\/matches\/(\d+)"/.exec(text);
    const aria = /aria-label="(.+?) vs (.+?) (?:观看直播|比赛详情)"/.exec(text);
    if (!dt || !lg || !mid || !aria) continue;
    const id = mid[1];
    if (seen[id]) continue;
    const league = clean(lg[1]);
    const home = clean(aria[1]), away = clean(aria[2]);
    if (!league || NON_FOOTBALL.test(league) || !home || !away) continue;
    const kickoffMs = Date.parse(dt[1]);
    if (!isFinite(kickoffMs)) continue;
    const shanghai = new Date(kickoffMs + 8 * 3600000);
    const pad = function (n) { return String(n).padStart(2, '0'); };
    seen[id] = true;
    items.push({
      id: id, xixiId: id, provider: 'xixi', league: league,
      sourceLeagueName: league, home: home, away: away,
      date: shanghai.getUTCFullYear() + '-' + pad(shanghai.getUTCMonth() + 1) + '-' + pad(shanghai.getUTCDate()),
      kickoff: pad(shanghai.getUTCHours()) + ':' + pad(shanghai.getUTCMinutes()),
      status: /is-live/.test(text) ? 'live' : 'upcoming'
    });
  }
  return items;
}
async function getXixiSourceIndex() {
  if (Date.now() - xixiIndexCache.at < XIXI_INDEX_CACHE_MS) return xixiIndexCache.items;
  if (xixiIndexInflight) return xixiIndexInflight;
  xixiIndexInflight = (async function () {
    const html = await xixiText(XIXI_ORIGIN + '/');
    const items = xixiParseIndex(html);
    host.log('足球直播 西西赛事索引：' + JSON.stringify({
      matches: items.length,
      sample: items.slice(0, 5).map(function (item) {
        return { id: item.id, league: item.league, home: item.home, away: item.away, date: item.date, kickoff: item.kickoff };
      })
    }));
    xixiIndexCache = { at: Date.now(), items: items };
    return items;
  })();
  try { return await xixiIndexInflight; }
  finally { xixiIndexInflight = null; }
}
async function xixiDetailLines(matchId) {
  return cachedDetailLines('xixi:' + clean(matchId), function () { return xixiDetailLinesFresh(matchId); });
}
async function xixiDetailLinesFresh(matchId) {
  const id = clean(matchId);
  if (!/^\d{1,12}$/.test(id)) fail('E_PARSE', '西西赛事编号无效');
  const html = await xixiText(XIXI_ORIGIN + '/matches/' + encodeURIComponent(id), 8000);
  const lines = [], seen = Object.create(null);
  const pairRe = /"([^"]{1,40})","(https?:(?:\\u002F|\/){2}[^"]+?\.m3u8[^"]*)"/g;
  let m;
  while ((m = pairRe.exec(html)) !== null) {
    const url = m[2].replace(/\\u002F/g, '/');
    if (seen[url]) continue;
    seen[url] = true;
    lines.push({ name: clean(m[1]) || ('西西线路 ' + (lines.length + 1)), url: url });
  }
  if (!lines.length) {
    const urlRe = /https?:(?:\\u002F|\/){2}[^\s"'<>]+?\.m3u8[^\s"'<>]*/g;
    while ((m = urlRe.exec(html)) !== null) {
      const url = m[0].replace(/\\u002F/g, '/');
      if (seen[url]) continue;
      seen[url] = true;
      lines.push({ name: '西西线路 ' + (lines.length + 1), url: url });
    }
  }
  return lines;
}
function findXixiSourceMatch(apiMatch, sourceMatches, diagnostics) {
  const diag = diagnostics || {};
  diag.sourceCount = Array.isArray(sourceMatches) ? sourceMatches.length : 0;
  diag.teamMismatch = 0; diag.dateMismatch = 0; diag.ambiguous = false;
  if (!apiMatch || !apiMatch.home || !apiMatch.away) { diag.reason = 'invalid-api-teams'; return null; }
  const apiCompetition = clean(apiMatch.apiLeague || apiMatch.league);
  const apiLeague = normalizedLeagueToken(apiMatch.league || apiMatch.apiLeague);
  const candidates = [];
  (sourceMatches || []).forEach(function (source) {
    if (!source || !/^\d{1,12}$/.test(clean(source.xixiId || source.id))) return;
    const direct = sameTeamNameInCompetition(apiMatch.home, source.home, apiCompetition, source.sourceLeagueName || source.league) &&
      sameTeamNameInCompetition(apiMatch.away, source.away, apiCompetition, source.sourceLeagueName || source.league);
    const reverse = sameTeamNameInCompetition(apiMatch.home, source.away, apiCompetition, source.sourceLeagueName || source.league) &&
      sameTeamNameInCompetition(apiMatch.away, source.home, apiCompetition, source.sourceLeagueName || source.league);
    if (!direct && !reverse) { diag.teamMismatch++; return; }
    let score = direct ? 120 : 112;
    const sourceDate = clean(source.date), apiDate = clean(apiMatch.date);
    let dayDiff = null;
    if (sourceDate && apiDate) {
      const a = Date.parse(sourceDate + 'T00:00:00Z'), b = Date.parse(apiDate + 'T00:00:00Z');
      if (isFinite(a) && isFinite(b)) dayDiff = Math.round((a - b) / 86400000);
      if (dayDiff === 0) score += 25;
      else if (dayDiff !== null && Math.abs(dayDiff) === 1) score += 8;
      else if (dayDiff !== null) { diag.dateMismatch++; return; }
    } else { score -= 15; }
    const sourceLeague = normalizedLeagueToken(source.sourceLeagueName || source.league);
    if (apiLeague && sourceLeague) {
      if (apiLeague === sourceLeague) score += 18;
      else score -= 8;
    }
    const sourceKickoff = clean(source.kickoff), apiKickoff = clean(apiMatch.kickoff);
    if (sourceKickoff && apiKickoff) {
      const a = /^(\d{1,2}):(\d{2})$/.exec(sourceKickoff);
      const b = /^(\d{1,2}):(\d{2})$/.exec(apiKickoff);
      if (a && b) {
        const delta = Math.abs((Number(a[1]) * 60 + Number(a[2])) - (Number(b[1]) * 60 + Number(b[2])));
        const diff = Math.min(delta, 1440 - delta);
        if (diff <= 30) score += 12;
        else if (diff > 180) return;
      }
    }
    candidates.push({ source: source, score: score, direct: direct, dayDiff: dayDiff });
  });
  candidates.sort(function (a, b) { return b.score - a.score; });
  if (!candidates.length) { diag.reason = 'no-team-date-match'; return null; }
  if (candidates.length > 1 && candidates[0].score - candidates[1].score < 8) {
    diag.ambiguous = true; diag.reason = 'ambiguous-xixi-matches';
    diag.candidates = candidates.slice(0, 4).map(function (item) {
      return { id: item.source.xixiId || item.source.id, score: item.score, dayDiff: item.dayDiff };
    });
    return null;
  }
  diag.reason = 'matched';
  diag.selectedXixiId = clean(candidates[0].source.xixiId || candidates[0].source.id);
  return candidates[0].source;
}

// ---------- 咖啡直播录像回放（完赛后） ----------
const KAFEI_ORIGIN = 'https://kafeizhibo.cc';
let kafeiReplayCache = { at: 0, date: '', items: [] };
async function kafeiApi(path) {
  let res;
  try {
    res = await host.http.request({
      url: KAFEI_ORIGIN + path,
      headers: { 'User-Agent': UA, 'Referer': KAFEI_ORIGIN + '/', 'Accept': 'application/json' },
      timeout: 8000, cloudflare: 'off'
    });
  } catch (error) {
    // 接口偶发断连，重试一次。
    res = await host.http.request({
      url: KAFEI_ORIGIN + path,
      headers: { 'User-Agent': UA, 'Referer': KAFEI_ORIGIN + '/', 'Accept': 'application/json' },
      timeout: 8000, cloudflare: 'off'
    });
  }
  if (!res || res.status < 200 || res.status >= 300) {
    fail('E_HTTP', '咖啡直播请求失败：HTTP ' + (res ? res.status : 0));
  }
  let payload;
  try { payload = JSON.parse(String(res.body == null ? '' : res.body)); }
  catch (e) { fail('E_PARSE', '咖啡直播接口返回内容无法解析'); }
  if (!payload || Number(payload.code) !== 200) fail('E_PARSE', '咖啡直播接口返回异常');
  return payload.data;
}
async function kafeiReplayIndex(date, forceRefresh) {
  const wanted = clean(date);
  if (!forceRefresh && kafeiReplayCache.date === wanted && Date.now() - kafeiReplayCache.at < 600000) {
    return kafeiReplayCache.items;
  }
  const items = [];
  // 录像按开赛时间倒序；翻到早于目标日期前一天为止，最多 8 页防串行拖慢。
  for (let page = 1; page <= 8; page++) {
    const rows = await kafeiApi('/api/v1/recordings?page=' + page + '&size=50&type=1');
    if (!Array.isArray(rows) || !rows.length) break;
    let oldest = '';
    rows.forEach(function (row) {
      const start = clean(row && row.start_time);
      if (start) oldest = start.slice(0, 10);
      const id = clean(row && (row.match_id || row.id));
      if (!/^\d{1,12}$/.test(id)) return;
      items.push({
        id: id, kafeiId: id, provider: 'kafei',
        league: clean(row.league_name), sourceLeagueName: clean(row.league_name),
        home: clean(row.home_team), away: clean(row.away_team),
        date: start.slice(0, 10), kickoff: start.slice(11, 16), status: 'finished'
      });
    });
    if (rows.length < 50) break;
    if (wanted && oldest) {
      const diff = (Date.parse(oldest + 'T00:00:00Z') - Date.parse(wanted + 'T00:00:00Z')) / 86400000;
      if (isFinite(diff) && diff < -1) break;
    }
  }
  kafeiReplayCache = { at: Date.now(), date: wanted, items: items };
  host.log('足球直播 咖啡回放索引：' + JSON.stringify({ date: wanted, matches: items.length }));
  return items;
}
async function kafeiReplayLines(matchId) {
  const id = clean(matchId);
  if (!/^\d{1,12}$/.test(id)) fail('E_PARSE', '咖啡回放赛事编号无效');
  const data = await kafeiApi('/api/v1/match/' + id + '/recordings');
  const replays = data && Array.isArray(data.replays) ? data.replays : [];
  return replays.filter(function (r) { return r && clean(r.video_url); })
    .map(function (r, index) {
      return { name: clean(r.title) || ('回放' + (index + 1)), url: clean(r.video_url), index: index };
    });
}
function findKafeiReplayMatch(apiMatch, sourceMatches, diagnostics) {
  const diag = diagnostics || {};
  diag.sourceCount = Array.isArray(sourceMatches) ? sourceMatches.length : 0;
  diag.teamMismatch = 0; diag.dateMismatch = 0; diag.ambiguous = false;
  if (!apiMatch || !apiMatch.home || !apiMatch.away) { diag.reason = 'invalid-api-teams'; return null; }
  const apiCompetition = clean(apiMatch.apiLeague || apiMatch.league);
  const apiLeague = normalizedLeagueToken(apiMatch.league || apiMatch.apiLeague);
  const candidates = [];
  (sourceMatches || []).forEach(function (source) {
    if (!source || !/^\d{1,12}$/.test(clean(source.kafeiId || source.id))) return;
    const direct = sameTeamNameInCompetition(apiMatch.home, source.home, apiCompetition, source.sourceLeagueName || source.league) &&
      sameTeamNameInCompetition(apiMatch.away, source.away, apiCompetition, source.sourceLeagueName || source.league);
    const reverse = sameTeamNameInCompetition(apiMatch.home, source.away, apiCompetition, source.sourceLeagueName || source.league) &&
      sameTeamNameInCompetition(apiMatch.away, source.home, apiCompetition, source.sourceLeagueName || source.league);
    if (!direct && !reverse) { diag.teamMismatch++; return; }
    let score = direct ? 120 : 112;
    const sourceDate = clean(source.date), apiDate = clean(apiMatch.date);
    let dayDiff = null;
    if (sourceDate && apiDate) {
      const a = Date.parse(sourceDate + 'T00:00:00Z'), b = Date.parse(apiDate + 'T00:00:00Z');
      if (isFinite(a) && isFinite(b)) dayDiff = Math.round((a - b) / 86400000);
      if (dayDiff === 0) score += 25;
      else if (dayDiff !== null && Math.abs(dayDiff) === 1) score += 8;
      else if (dayDiff !== null) { diag.dateMismatch++; return; }
    } else { score -= 15; }
    const sourceLeague = normalizedLeagueToken(source.sourceLeagueName || source.league);
    if (apiLeague && sourceLeague) {
      if (apiLeague === sourceLeague) score += 18;
      else score -= 8;
    }
    const sourceKickoff = clean(source.kickoff), apiKickoff = clean(apiMatch.kickoff);
    if (sourceKickoff && apiKickoff) {
      const a = /^(\d{1,2}):(\d{2})$/.exec(sourceKickoff);
      const b = /^(\d{1,2}):(\d{2})$/.exec(apiKickoff);
      if (a && b) {
        const delta = Math.abs((Number(a[1]) * 60 + Number(a[2])) - (Number(b[1]) * 60 + Number(b[2])));
        const diff = Math.min(delta, 1440 - delta);
        if (diff <= 30) score += 12;
        else if (diff > 180) return;
      }
    }
    candidates.push({ source: source, score: score, direct: direct, dayDiff: dayDiff });
  });
  candidates.sort(function (a, b) { return b.score - a.score; });
  if (!candidates.length) { diag.reason = 'no-team-date-match'; return null; }
  if (candidates.length > 1 && candidates[0].score - candidates[1].score < 8) {
    diag.ambiguous = true; diag.reason = 'ambiguous-kafei-matches';
    return null;
  }
  diag.reason = 'matched';
  diag.selectedKafeiId = clean(candidates[0].source.kafeiId || candidates[0].source.id);
  return candidates[0].source;
}

function localizedLiveMatchInfo(matchInfo) {
  if (!matchInfo || typeof matchInfo !== 'object') return matchInfo;
  function localizedTeam(team) {
    const rawName = team && typeof team === 'object' ? team.name : team;
    const name = teamChineseName(rawName);
    return team && typeof team === 'object'
      ? Object.assign({}, team, { name: name })
      : { name: name };
  }
  return Object.assign({}, matchInfo, {
    home: localizedTeam(matchInfo.home),
    away: localizedTeam(matchInfo.away)
  });
}

function matchLiveEvent(espnMatch, sourceMatches, enabled) {
  const espn = espnMatch || {};
  // App sends ESPN's original English full names. Translate them once here so
  // JRS, 88 and Migu all compare the same canonical Chinese team identities.
  const homeEnglishName = clean(espn.home && typeof espn.home === 'object' ? espn.home.name : espn.home);
  const awayEnglishName = clean(espn.away && typeof espn.away === 'object' ? espn.away.name : espn.away);
  const homeName = teamChineseName(homeEnglishName);
  const awayName = teamChineseName(awayEnglishName);
  const date = clean(espn.date || espn.matchDate);
  const kickoff = clean(espn.kickoff);
  const league = clean(espn.league);
  const leagueSlug = clean(espn.leagueSlug || espn.apiLeague);
  const liveMatch = { home: { name: homeName }, away: { name: awayName }, matchDate: date, kickoff: kickoff, league: league, status: clean(espn.status) };
  const apiMatch = {
    home: homeName, away: awayName, league: league, apiLeague: leagueSlug,
    date: date, kickoff: kickoff, status: clean(espn.status),
    homeScore: espn.homeScore, awayScore: espn.awayScore
  };
  const candidates = Array.isArray(sourceMatches) ? sourceMatches : [];
  const flags = enabled || { jrs: true, source88: true };
  const diagnostics = {};
  const matched = [];
  if (flags.jrs) {
    const jrsItems = candidates.filter(function (item) { return item && item.provider === 'jrs'; });
    const jrsDiag = {};
    try {
      const found = jrsFindMatch(jrsItems, liveMatch, leagueSlug, jrsDiag);
      if (found && /^\d{4,12}$/.test(clean(found.steamId || found.id))) matched.push({ provider: 'jrs', id: clean(found.steamId || found.id) });
    } catch (e) {
      jrsDiag.reason = 'error';
      jrsDiag.error = clean(e && e.message ? e.message : e).slice(0, 120);
    }
    diagnostics.jrs = jrsDiag;
  }
  if (flags.source88) {
    const sourceItems = candidates.filter(function (item) { return item && item.provider === '88'; });
    const sourceDiag = {};
    try {
      const found = find88SourceMatch(apiMatch, sourceItems, sourceDiag);
      if (found && validSourceMatchId(found.id)) matched.push({ provider: '88', id: clean(found.id) });
    } catch (e) {
      sourceDiag.reason = 'error';
      sourceDiag.error = clean(e && e.message ? e.message : e).slice(0, 120);
    }
    diagnostics.source88 = sourceDiag;
  }
  if (flags.migu) {
    const miguItems = candidates.filter(function (item) { return item && item.provider === 'migu'; });
    const miguDiag = {};
    try {
      const found = findMiguSourceMatch(apiMatch, miguItems, miguDiag);
      if (found && /^\d{1,16}$/.test(clean(found.mgdbId || found.id))) {
        matched.push({ provider: 'migu', id: clean(found.mgdbId || found.id) });
      }
    } catch (e) {
      miguDiag.reason = 'error';
      miguDiag.error = clean(e && e.message ? e.message : e).slice(0, 120);
    }
    diagnostics.migu = miguDiag;
  }
  if (flags.xixi) {
    const xixiItems = candidates.filter(function (item) { return item && item.provider === 'xixi'; });
    const xixiDiag = {};
    try {
      const found = findXixiSourceMatch(apiMatch, xixiItems, xixiDiag);
      if (found && /^\d{1,12}$/.test(clean(found.xixiId || found.id))) {
        matched.push({ provider: 'xixi', id: clean(found.xixiId || found.id) });
      }
    } catch (e) {
      xixiDiag.reason = 'error';
      xixiDiag.error = clean(e && e.message ? e.message : e).slice(0, 120);
    }
    diagnostics.xixi = xixiDiag;
  }
  if (flags.kafei && clean(espn.status) === 'finished') {
    const kafeiItems = candidates.filter(function (item) { return item && item.provider === 'kafei'; });
    const kafeiDiag = {};
    try {
      const found = findKafeiReplayMatch(apiMatch, kafeiItems, kafeiDiag);
      if (found && /^\d{1,12}$/.test(clean(found.kafeiId || found.id))) {
        matched.push({ provider: 'kafei', id: clean(found.kafeiId || found.id) });
      }
    } catch (e) {
      kafeiDiag.reason = 'error';
      kafeiDiag.error = clean(e && e.message ? e.message : e).slice(0, 120);
    }
    diagnostics.kafei = kafeiDiag;
  }
  const eventId = matched.map(function (item) { return item.provider + ':' + item.id; }).join(';');
  return {
    matched: !!eventId,
    eventId: eventId,
    providers: matched.map(function (item) { return item.provider; }),
    teamNames: { home: homeName, away: awayName },
    diagnostics: Object.assign({
      inputEnglishTeams: [homeEnglishName, awayEnglishName],
      mappedChineseTeams: [homeName, awayName]
    }, diagnostics)
  };
}
function requireLiveProtocol(protocol) {
  if (Number(protocol) !== 1) fail('E_UNSUPPORTED', '不支持的赛事直播插件协议版本');
}

export default {

  localizeTeams({ protocol, teams } = {}) {
    requireLiveProtocol(protocol);
    // 这是纯本地映射入口；严禁在此调用任何赛事索引或播放源网络请求。
    return localizeTeamsPayload(teams);
  },

  async getStatus({ protocol } = {}) {
    requireLiveProtocol(protocol);
    const enabled = sourceProvidersEnabled();
    return { protocol: 1, ready: true, providers: {
      jrs: { enabled: enabled.jrs }, '88': { enabled: enabled.source88 },
      migu: { enabled: enabled.migu }, xixi: { enabled: enabled.xixi },
      kafei: { enabled: enabled.kafei }
    }, messages: liveMessages() };
  },
  getLeagueCatalog({ protocol } = {}) {
    requireLiveProtocol(protocol);
    // 纯本地配置读取；不请求 ESPN、赛事索引或直播线路。
    return { schemaVersion: FOOTBALL_LEAGUE_CONFIG.schemaVersion, leagues:
      Object.keys(FOOTBALL_LEAGUE_CONFIG.leagues).map(function (slug) {
        const item = FOOTBALL_LEAGUE_CONFIG.leagues[slug];
        return { slug: slug, name: item.name, abbreviation: item.abbreviation || '', region: item.region };
      })
    };
  },
  async getMatches({ protocol, date, league, status, forceRefresh, liveFallback } = {}) {
    requireLiveProtocol(protocol);
    const enabled = sourceProvidersEnabled();
    const bypassCache = forceRefresh === true;
    if (clean(status) === 'finished' && liveFallback !== true) {
      // 完赛只查咖啡录像回放，不再请求直播索引。
      let replayMatches = [];
      if (enabled.kafei) {
        try { replayMatches = await kafeiReplayIndex(date, bypassCache); }
        catch (error) {
          host.log('足球直播 咖啡回放索引独立失败：' + clean(error && error.message ? error.message : error));
        }
      }
      return { matches: replayMatches, providers: {
        kafei: { enabled: enabled.kafei, count: replayMatches.length }
      }, errorCode: replayMatches.length ? '' : 'NO_MATCH',
        message: replayMatches.length ? '' : '暂无回放线路可用' };
    }
    // Manual refresh must invalidate every live-provider match index, not only
    // the coffee VOD index. Keep in-flight coalescing intact to avoid duplicate
    // network work when two refreshes overlap.
    if (bypassCache) {
      jrsIndexCache.at = 0;
      sourceIndexCache.at = 0;
      miguIndexCache.at = 0;
      xixiIndexCache.at = 0;
    }
    const results = await Promise.all([
      enabled.jrs ? jrsIndex().then(function (items) {
        return items.map(function (item) { return Object.assign({}, item, { provider: 'jrs' }); });
      }).catch(function (error) {
        host.log('足球直播 JRS 赛事索引独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      enabled.source88 ? get88SourceIndex().then(function (items) {
        return items.map(function (item) { return Object.assign({}, item, { provider: '88' }); });
      }).catch(function (error) {
        host.log('足球直播 88 赛事索引独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      enabled.migu ? getMiguSourceIndex().then(function (items) {
        return items.map(function (item) { return Object.assign({}, item, { provider: 'migu' }); });
      }).catch(function (error) {
        host.log('足球直播 咪咕赛事索引独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      enabled.xixi ? getXixiSourceIndex().then(function (items) {
        return items.map(function (item) { return Object.assign({}, item, { provider: 'xixi' }); });
      }).catch(function (error) {
        host.log('足球直播 西西赛事索引独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([])
    ]);
    const matches = results[0].concat(results[1], results[2], results[3]);
    host.log('足球直播 live getMatches：' + JSON.stringify({
      requestedDate: clean(date), requestedLeague: clean(league), requestedStatus: clean(status),
      postMatchLiveFallback: clean(status) === 'finished' && liveFallback === true,
      forceRefresh: bypassCache,
      jrsEnabled: enabled.jrs, jrsCount: results[0].length,
      source88Enabled: enabled.source88, source88Count: results[1].length,
      miguEnabled: enabled.migu, miguCount: results[2].length,
      xixiEnabled: enabled.xixi, xixiCount: results[3].length, total: matches.length
    }));
    return { matches: matches, providers: {
      jrs: { enabled: enabled.jrs, count: results[0].length },
      '88': { enabled: enabled.source88, count: results[1].length },
      migu: { enabled: enabled.migu, count: results[2].length },
      xixi: { enabled: enabled.xixi, count: results[3].length }
    }, errorCode: matches.length ? '' : 'NO_MATCH',
      message: matches.length ? '' : LIVE_MESSAGES.no_match };
  },
  matchEvent({ protocol, espnMatch, matches } = {}) {
    requireLiveProtocol(protocol);
    const result = matchLiveEvent(espnMatch, matches, sourceProvidersEnabled());
    host.log('足球直播 live matchEvent：' + JSON.stringify({
      matched: result.matched, eventId: result.eventId,
      providers: result.providers, diagnostics: result.diagnostics
    }));
    if (!result.matched) {
      result.errorCode = 'NO_MATCH';
      result.message = clean(espnMatch && espnMatch.status) === 'finished'
        ? '暂无回放线路可用' : LIVE_MESSAGES.no_match;
    }
    return result;
  },
  async getChannels({ protocol, eventId, espnMatch } = {}) {
    requireLiveProtocol(protocol);
    const value = clean(eventId);
    const jrsIdMatch = /(?:^|;)jrs:(\d{4,12})(?:;|$)/.exec(value);
    const source88IdMatch = /(?:^|;)88:(\d{1,12})(?:;|$)/.exec(value);
    const miguIdMatch = /(?:^|;)migu:(\d{1,16})(?:;|$)/.exec(value);
    const xixiIdMatch = /(?:^|;)xixi:(\d{1,12})(?:;|$)/.exec(value);
    const kafeiIdMatch = /(?:^|;)kafei:(\d{1,12})(?:;|$)/.exec(value);
    const title = jrsTitle(espnMatch);
    const tasks = [
      jrsIdMatch ? jrsDetailLines(jrsIdMatch[1]).then(function (channels) {
        return channels.map(function (channel, index) {
          const channelId = stableLineFingerprint({ url: channel.url });
          if (!channelId) return null;
          return { id: 'jrs-' + (index + 1),
            name: sourceTaggedName('JRS', channel.name),
            channels: [{ id: channelId, name: sourceTaggedName('JRS', channel.name) }] };
        }).filter(Boolean);
      }).catch(function (error) {
        host.log('足球直播 JRS 频道读取独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      source88IdMatch ? sourceLinks(source88IdMatch[1]).then(function (items) {
        return items.map(function (item, index) {
          const channelId = stableLineFingerprint(item);
          if (!channelId) return null;
          return { id: '88-' + (index + 1),
            name: sourceTaggedName('88', item.name),
            channels: [{ id: channelId, name: sourceTaggedName('88', item.name) }] };
        }).filter(Boolean);
      }).catch(function (error) {
        host.log('足球直播 88 频道读取独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      miguIdMatch ? miguDetailLines(miguIdMatch[1]).then(function (items) {
        return items.map(function (item, index) {
          const channelId = stableLineFingerprint({ url: 'migu:' + item.pid });
          if (!channelId) return null;
          return { id: 'migu-' + (index + 1), name: sourceTaggedName('咪咕', item.name),
            channels: [{ id: channelId, name: sourceTaggedName('咪咕', item.name) }] };
        }).filter(Boolean);
      }).catch(function (error) {
        host.log('足球直播 咪咕频道读取独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      xixiIdMatch ? xixiDetailLines(xixiIdMatch[1]).then(function (items) {
        return items.map(function (item, index) {
          const channelId = stableLineFingerprint({ url: item.url });
          if (!channelId) return null;
          return { id: 'xixi-' + (index + 1), name: sourceTaggedName('西西', item.name),
            channels: [{ id: channelId, name: sourceTaggedName('西西', item.name) }] };
        }).filter(Boolean);
      }).catch(function (error) {
        host.log('足球直播 西西频道读取独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([]),
      kafeiIdMatch ? kafeiReplayLines(kafeiIdMatch[1]).then(function (items) {
        return items.map(function (item, index) {
          const channelId = stableLineFingerprint({ url: 'kafei:' + kafeiIdMatch[1] + ':' + item.index });
          if (!channelId) return null;
          return { id: 'kafei-' + (index + 1), name: sourceTaggedName('咖啡回放', item.name),
            channels: [{ id: channelId, name: sourceTaggedName('咖啡回放', item.name) }] };
        }).filter(Boolean);
      }).catch(function (error) {
        host.log('足球直播 咖啡回放频道读取独立失败：' + clean(error && error.message ? error.message : error));
        return [];
      }) : Promise.resolve([])
    ];
    // idj1 运行时没有 setTimeout，不能用 Promise.race 做单来源超时上限；
    // 每来源详情请求超时统一压到 8 秒，失败各自 catch 成空线路，整表最慢约 8 秒。
    const sourceNames = ['jrs', '88', 'migu', 'xixi', 'kafei'];
    const timedTasks = tasks.map(function (task, index) {
      const startedAt = Date.now();
      return task.then(function (items) {
        host.log('足球直播 频道读取耗时：' + sourceNames[index] + ' ' +
          (Date.now() - startedAt) + 'ms，' + items.length + ' 条');
        return items;
      });
    });
    const providerLines = await Promise.all(timedTasks);
    // Keep provider ordering stable regardless of which network request finishes first.
    const lines = providerLines[0].concat(providerLines[1], providerLines[2], providerLines[3], providerLines[4]);
    if (!lines.length) {
      return { title: title,
        description: 'JRS ' + providerLines[0].length + ' 条，88 ' + providerLines[1].length +
          ' 条，咪咕 ' + providerLines[2].length + ' 条，西西 ' + providerLines[3].length + ' 条，咖啡回放 ' + providerLines[4].length + ' 条',
        lines: [], errorCode: 'NO_CHANNELS',
        message: clean(espnMatch && espnMatch.status) === 'finished' ? '暂无回放线路可用' : LIVE_MESSAGES.no_channels };
    }
    return { title: title,
      description: 'JRS ' + providerLines[0].length + ' 条，88 ' + providerLines[1].length +
        ' 条，咪咕 ' + providerLines[2].length + ' 条，西西 ' + providerLines[3].length + ' 条，咖啡回放 ' + providerLines[4].length + ' 条',
      lines: lines };
  },
  async resolve({ protocol, eventId, lineId, channelId } = {}) {
    requireLiveProtocol(protocol);
    const value = clean(eventId), line = clean(lineId), channel = clean(channelId);
    if (!channel || !/^[0-9a-f]{16}$/i.test(channel)) fail('E_PARSE', '直播频道编号无效');
    let rawUrl = '';
    let lineName = '';
    if (/^migu-/.test(line)) {
      const idMatch = /(?:^|;)migu:(\d{1,16})(?:;|$)/.exec(value);
      if (!idMatch) fail('E_PARSE', '咪咕赛事编号无效');
      const items = await miguDetailLines(idMatch[1]);
      const selected = items.filter(function (item) {
        return stableLineFingerprint({ url: 'migu:' + item.pid }) === channel;
      });
      if (selected.length !== 1) fail('E_NOT_FOUND', '咪咕频道已更新，请刷新线路列表');
      const resolvedMigu = await miguPlayUrl(selected[0].pid);
      host.log('足球直播 咪咕匿名 720P 解析成功：' + JSON.stringify({
        mgdbId: idMatch[1], pID: selected[0].pid, lineName: selected[0].name,
        urlHost: hostOf(resolvedMigu.url), urlHasPuData: /[?&]puData=/.test(resolvedMigu.url)
      }));
      return { streams: [{ name: sourceTaggedName('咪咕', selected[0].name), url: resolvedMigu.url,
        format: 'hls', headers: resolvedMigu.headers }] };
    } else if (/^xixi-/.test(line)) {
      const idMatch = /(?:^|;)xixi:(\d{1,12})(?:;|$)/.exec(value);
      if (!idMatch) fail('E_PARSE', '西西赛事编号无效');
      const items = await xixiDetailLines(idMatch[1]);
      const selected = items.filter(function (item) {
        return stableLineFingerprint({ url: item.url }) === channel;
      });
      if (selected.length !== 1) fail('E_NOT_FOUND', '西西频道已更新，请刷新线路列表');
      host.log('足球直播 西西解析成功：' + JSON.stringify({
        xixiId: idMatch[1], lineName: selected[0].name, urlHost: hostOf(selected[0].url)
      }));
      return { streams: [{ name: sourceTaggedName('西西', selected[0].name), url: selected[0].url,
        format: 'hls', headers: { Referer: XIXI_ORIGIN + '/', 'User-Agent': UA } }] };
    } else if (/^kafei-/.test(line)) {
      const idMatch = /(?:^|;)kafei:(\d{1,12})(?:;|$)/.exec(value);
      if (!idMatch) fail('E_PARSE', '咖啡回放赛事编号无效');
      const items = await kafeiReplayLines(idMatch[1]);
      const selected = items.filter(function (item) {
        return stableLineFingerprint({ url: 'kafei:' + idMatch[1] + ':' + item.index }) === channel;
      });
      if (selected.length !== 1) fail('E_NOT_FOUND', '咖啡回放线路已更新，请刷新线路列表');
      host.log('足球直播 咖啡回放解析成功：' + JSON.stringify({
        kafeiId: idMatch[1], lineName: selected[0].name, urlHost: hostOf(selected[0].url)
      }));
      // 回放分片不带 Referer（原咖啡插件修复结论），只带 UA。
      return { streams: [{ name: sourceTaggedName('咖啡回放', selected[0].name), url: selected[0].url,
        format: 'hls', headers: { 'User-Agent': UA } }] };
    } else if (/^jrs-/.test(line)) {
      const idMatch = /(?:^|;)jrs:(\d{4,12})(?:;|$)/.exec(value);
      if (!idMatch) fail('E_PARSE', 'JRS 赛事编号无效');
      const channels = await jrsDetailLines(idMatch[1]);
      const selected = channels.filter(function (item) { return stableLineFingerprint({ url: item.url }) === channel; });
      if (selected.length !== 1) fail('E_NOT_FOUND', 'JRS 频道已更新，请刷新线路列表');
      rawUrl = selected[0].url;
      lineName = sourceTaggedName('JRS', selected[0].name);
    } else if (/^88-/.test(line)) {
      const idMatch = /(?:^|;)88:(\d{1,12})(?:;|$)/.exec(value);
      if (!idMatch) fail('E_PARSE', '88 赛事编号无效');
      const links = await sourceLinks(idMatch[1]);
      const selected = links.filter(function (item) { return stableLineFingerprint(item) === channel; });
      if (selected.length !== 1) fail('E_NOT_FOUND', '88 频道已更新，请刷新线路列表');
      rawUrl = selected[0].url;
      lineName = sourceTaggedName('88', selected[0].name);
    } else {
      fail('E_PARSE', '未知的直播线路类型');
    }
    const resolved = await hlsFromLink(rawUrl);
    if (!resolved) fail('E_UNSUPPORTED', '该线路暂不支持解析：' + (hostOf(rawUrl) || '未知域名'));
    return { streams: [{ name: lineName || '足球直播', url: resolved.url, format: 'hls',
      headers: { Referer: resolved.referer, 'User-Agent': UA } }] };
  },
  async init() { host.log('足球直播：API 赛事列表 + 88 看球播放源架构已加载'); },
  async home() {
    // 测试开关「仅 jrs」时不再请求 88 的比分 API（worldcup26.ir）。
    if (sourceMode() === 'jrs') {
      host.log('足球直播首页：已设置为仅 jrs，跳过 88 比分 API');
      return { categories: [], items: [] };
    }
    const leagues = await scoreLeagues();
    // 首页只请求赛程和比分；88看球播放源延迟到用户打开赛事详情时再匹配。
    const matches = await loadApiMatches('all', { offset: 0, limit: 30 });
    return { categories: apiLeagueCategories(leagues), items: matches.slice(0, 30).map(matchItem) };
  },
  async category({ id = 'all', page = 1 } = {}) {
    const p = Math.max(1, Math.floor(Number(page) || 1));
    // 测试开关「仅 jrs」时分类页也不请求 88 的比分 API。
    if (sourceMode() === 'jrs') return { items: [], page: p, hasMore: false };
    const leagueId = clean(id || 'all');
    if (leagueId === 'all') {
      const size = 30, start = (p - 1) * size;
      const all = await loadApiMatches('all', { offset: start, limit: size });
      return { items: all.slice(start, start + size).map(matchItem), page: p, hasMore: start + size < all.length };
    }
    // Resolve both the stable API slug (eng.1) and category labels/aliases
    // in case the host passes a displayed label instead of the category id.
    const leagues = await scoreLeagues();
    let selected = leagues.find(function (league) { return league.slug === leagueId; }) || null;
    if (!selected) {
      const resolvedSlug = leagueForMatch(leagueId, leagues);
      selected = leagues.find(function (league) { return league.slug === resolvedSlug; }) || null;
    }
    if (!selected) {
      host.log('足球直播分类无法识别：' + JSON.stringify({
        categoryId: leagueId,
        catalogSample: leagues.slice(0, 12).map(function (league) {
          return { slug: league.slug, name: league.name, abbreviation: league.abbreviation };
        })
      }));
      return { items: [], page: p, hasMore: false };
    }
    // 分类页只加载当前联赛，复用该联赛赛程缓存并独立刷新本联赛实时比分。
    const size = 30, start = (p - 1) * size;
    const matches = await loadApiMatches(selected.slug, { offset: start, limit: size });
    host.log('足球直播分类按需加载：' + JSON.stringify({
      categoryId: leagueId, resolvedSlug: selected.slug, leagueName: selected.name,
      categoryCount: matches.length
    }));
    return { items: matches.slice(start, start + size).map(matchItem), page: p,
      hasMore: start + size < matches.length };
  },
  async search({ keyword = '', page = 1 } = {}) {
    const q = clean(keyword).toLowerCase(), p = Math.max(1, Math.floor(Number(page) || 1));
    // 测试开关「仅 jrs」时，不再返回 88 搜索条目，避免 App 回退到 88。
    if (sourceMode() === 'jrs') return { items: [], page: p, hasMore: false };
    if (!q) return { items: [], page: p, hasMore: false };
    const matches = await loadApiMatches('all');
    const filtered = matches.filter(function (m) {
      return [m.league, leagueChineseName({ slug: m.apiLeague, name: m.league }),
        m.home, m.away, teamChineseName(m.home), teamChineseName(m.away)].join(' ').toLowerCase().indexOf(q) >= 0;
    });
    const size = 30, start = (p - 1) * size;
    return { items: filtered.slice(start, start + size).map(matchItem), page: p, hasMore: start + size < filtered.length };
  },
  async detail({ id, liveMatch: rawMatchInfo, liveFallback } = {}) {
    // Keep the legacy video-plugin bridge compatible with the English-name contract.
    const matchInfo = localizedLiveMatchInfo(rawMatchInfo);
    const value = clean(id), parts = value.split(':');
    host.log('足球直播详情来源：' + JSON.stringify({
      id: value, source: parts[0] === 'jrs' ? 'jrs' : '88', mode: sourceMode()
    }));
    // jrs 赛程直连：`jrs:<steamId>` 直接解析 sportsteam 赛事页，不依赖 88 的队名匹配。
    if (parts.length === 2 && parts[0] === 'jrs' && /^\d{4,12}$/.test(parts[1])) {
      if (sourceMode() === '88') fail('E_UNSUPPORTED', '插件已设置为仅 88，jrs 线路已停用');
      const channels = await jrsDetailLines(parts[1]);
      if (!channels.length) {
        host.log('足球直播 jrs 直连失败：sportsteam 赛事页未返回线路');
        fail('E_NOT_FOUND', 'jrs 直播线路暂不可用');
      }
      const jrsLines = jrsLinesFromChannels(channels);
      host.log('足球直播 jrs 直连线路：' + JSON.stringify({ steamId: parts[1], lines: jrsLines.length }));
      return { title: jrsTitle(matchInfo), isLive: true,
        desc: '直播线路：' + jrsLines.length, lines: jrsLines };
    }
    if (parts.length !== 3 || parts[0] !== 'api' || !/^[a-z0-9.-]+$/i.test(parts[1]) || !/^[A-Za-z0-9._-]{1,128}$/.test(parts[2])) {
      fail('E_PARSE', 'API 比赛编号无效');
    }
    const slug = parts[1], eventId = parts[2];
    // ESPN / API 比赛也先尝试 jrs：按队名 + 联赛 + 日期在 jrs 赛程里匹配 steamId。
    if (sourceMode() !== '88') {
      try {
        const items = await jrsIndex();
        const found = jrsFindMatch(items, matchInfo, slug);
        if (found && found.steamId) {
          const channels = await jrsDetailLines(found.steamId);
          if (channels.length) {
            const jrsLines = jrsLinesFromChannels(channels);
            host.log('足球直播 jrs(API) 匹配成功：' + JSON.stringify({
              api: value, jrsId: found.id, steamId: found.steamId, league: found.league, time: found.time,
              teams: [found.home, found.away], lines: jrsLines.length
            }));
            return { title: jrsTitle(matchInfo), isLive: true,
              desc: '直播线路：' + jrsLines.length, lines: jrsLines };
          }
        } else {
          host.log('足球直播 jrs(API) 未匹配：' + JSON.stringify({
            api: value,
            teams: matchInfo ? [matchInfo.home && matchInfo.home.name, matchInfo.away && matchInfo.away.name] : [],
            league: matchInfo && matchInfo.league, date: matchInfo && matchInfo.matchDate, kickoff: matchInfo && matchInfo.kickoff
          }));
        }
      } catch (e) {
        host.log('足球直播 jrs(API) 匹配失败：' + clean(e && e.message ? e.message : e).slice(0, 160));
      }
    }
    // 测试开关「仅 jrs」时禁用 88 赛事详情，让 App 只可能显示 jrs 线路。
    if (sourceMode() === 'jrs') fail('E_NOT_FOUND', '插件已设置为仅 jrs，未匹配到 jrs 线路');
    // ESPN 比赛 ID 中的 league slug 就是权威赛事标识；不再依赖 88 的 /leagues 目录。
    // 88 的联赛目录只描述其自身分类，不能作为 ESPN/FIFA 赛事是否存在的前置条件。
    const cachedMatch = apiMatchCache[value] || null;
    const league = {
      slug: slug,
      name: clean(matchInfo && (matchInfo.league || matchInfo.competition)) ||
        clean(cachedMatch && cachedMatch.league) || slug,
      abbreviation: ''
    };
    let match = cachedMatch;
    if (!match) {
      try {
        const fixtures = await apiFixturesForLeague(league);
        match = fixtures.find(function (item) { return item.apiEventId === eventId; }) || null;
      } catch (_) {}
    }
    if (!match) {
      try {
        const summary = await scoreJson(SCORE_API + '/' + encodeURIComponent(slug) + '/summary?event=' + encodeURIComponent(eventId));
        const source = summary && (summary.header || summary);
        if (source) {
          const eventLike = {};
          Object.keys(source).forEach(function (key) { eventLike[key] = source[key]; });
          if (!eventLike.id) eventLike.id = eventId;
          if (!eventLike.competitions && source.competitions) eventLike.competitions = source.competitions;
          match = apiMatchFromEvent(eventLike, league);
        }
      } catch (_) {}
    }
    if (!match && matchInfo && matchInfo.home && matchInfo.away) {
      // 列表页已传入 ESPN 赛事资料时，目录缓存缺失不应阻断详情页。
      match = {
        id: value, apiEventId: eventId, apiLeague: slug,
        league: league.name, home: clean(matchInfo.home.name || matchInfo.home),
        away: clean(matchInfo.away.name || matchInfo.away),
        date: clean(matchInfo.matchDate || matchInfo.date),
        kickoff: clean(matchInfo.kickoff || ''),
        status: clean(matchInfo.status || 'scheduled'),
        homeScore: matchInfo.home.score, awayScore: matchInfo.away.score,
        homeLogo: clean(matchInfo.home.logo || ''), awayLogo: clean(matchInfo.away.logo || '')
      };
      apiMatchCache[value] = match;
      host.log('足球直播详情使用列表页 ESPN 赛事资料：' + JSON.stringify({
        id: value, league: slug, teams: [match.home, match.away], date: match.date, kickoff: match.kickoff
      }));
    }
    if (!match) fail('E_NOT_FOUND', 'ESPN 暂无该场比赛详情');
    // Always refresh the exact event before rendering the detail score/status.
    // This bypasses stale fixture/scoreboard caches and updates shared snapshots.
    await refreshApiMatchForDetail(match, league);
    let sourceMatchId = match.sourceMatchId || explicit88SourceId(match) || '';
    if (sourceMatchId && !match.sourceMatchId) {
      match.sourceMatchId = sourceMatchId;
      apiMatchCache[value] = match;
      host.log('足球直播 API→88赛事使用已确认直连映射：' + JSON.stringify({
        apiEventId: eventId, sourceMatchId: sourceMatchId,
        teams: [match.home, match.away], league: match.apiLeague, date: match.date
      }));
    }
    if (!sourceMatchId) {
      try {
        const sourceMatches = await get88SourceIndex();
        const matchDiagnostics = {};
        const found = find88SourceMatch(match, sourceMatches, matchDiagnostics);
        if (found) {
          sourceMatchId = found.id;
          // 将已确认的映射写回赛事缓存，避免同一场比赛重复匹配。
          match.sourceMatchId = sourceMatchId;
          apiMatchCache[value] = match;
          host.log('足球直播 API→88赛事匹配成功：' + JSON.stringify({
            apiEventId: eventId, sourceMatchId: sourceMatchId,
            apiTeams: [match.home, match.away], sourceTeams: [found.home, found.away],
            apiDate: match.date, sourceDate: found.date,
            apiKickoff: match.kickoff, sourceKickoff: found.kickoff
          }));
        } else {
          host.log('足球直播 API→88赛事未找到唯一匹配：' + JSON.stringify({
            apiEventId: eventId, league: match.league,
            teams: [match.home, match.away], date: match.date, kickoff: match.kickoff,
            diagnostics: matchDiagnostics
          }));
        }
      } catch (e) { host.log('足球直播：匹配88播放源失败：' + clean(e && e.message ? e.message : e)); }
    }
    const lines = [];
    if (sourceMatchId) {
      try {
        // /source JSON 返回的全部有效线路都展示；“已识别入口”与“已支持播放”
        // 分开处理，不能因为解析器暂不认识某种 URL 就把线路从详情页隐藏。
        const sourceList = await sourceLinks(sourceMatchId);
        sourceList.forEach(function (link, originalIndex) {
          const accepted = isPotentiallyPlayableLink(link.url);
          const lineName = clean(link.name) || ('线路 ' + (originalIndex + 1));
          lines.push({ name: lineName,
            // 原生播放器以 episode.name 作为频道名称；不可留空，否则全部回退成“频道1”。
            // 保留原始索引，play() 按 sourceList 原顺序重新取对应线路。
            episodes: [{ id: lineEpisodeId(sourceMatchId, link), name: lineName }] });
          const info = playerPageInfo(link.url);
          // 每条线路单独输出，避免十条候选被一条长 JSON 日志截断。
          host.log('足球直播线路候选：' + JSON.stringify({
            matchId: sourceMatchId, index: originalIndex,
            name: clean(link.name), recognized: accepted,
            playerType: info ? info.type : '',
            urlShape: safeUrlShape(link.url)
          }));
        });
        host.log('足球直播线路展示结果：' + JSON.stringify({
          matchId: sourceMatchId, discovered: sourceList.length,
          displayed: lines.length,
          recognized: sourceList.filter(function (link) { return isPotentiallyPlayableLink(link.url); }).length,
          pending: sourceList.filter(function (link) { return !isPotentiallyPlayableLink(link.url); }).length
        }));
      } catch (e) { host.log('足球直播：88播放线路暂不可用：' + clean(e && e.message ? e.message : e)); }
    }
    const liveMatch = matchItem(match).liveMatch;
    liveMatch.sourceMatchId = sourceMatchId || undefined;
    const scoreVisible = match.status === 'live' || match.status === 'finished';
    const hasScore = scoreVisible && Number.isInteger(match.homeScore) && Number.isInteger(match.awayScore);
    const displayHome = teamChineseName(match.home), displayAway = teamChineseName(match.away);
    const displayLeague = leagueChineseName({ slug: match.apiLeague || slug, name: match.league });
    const teamsLine = hasScore
      ? (displayHome + '  ' + match.homeScore + ' - ' + match.awayScore + '  ' + displayAway)
      : (displayHome + ' vs ' + displayAway);
    const detailTitle = [teamsLine, displayLeague].filter(Boolean).join(' · ');
    // 详情页导航标题采用“主客队 · 联赛”，由原生导航栏居中展示。
    const statusLine = match.status === 'live'
      ? ('进行中' + (match.elapsedTime ? ' · ' + match.elapsedTime : ''))
      : match.status === 'finished' ? '已结束'
      : match.status === 'postponed' ? '延期'
      : match.status === 'cancelled' ? '已取消'
      : match.status === 'abandoned' ? '腰斩'
      : '未开始';
    return { title: detailTitle || '足球赛事',
      isLive: liveFallback === true || match.status !== 'finished',
      desc: [statusLine, (match.status === 'finished'
        ? (liveFallback === true ? '赛后直播线路：' : '回放线路：')
        : '直播线路：') + lines.length,
        lines.length ? '播放地址将在选择线路后实时解析' : '暂无匹配的88看球直播线路'].filter(Boolean).join('\\n'),
      lines: lines };
  },
  async play({ episodeId } = {}) {
    const value = clean(episodeId);
    // jrs 直连线路：episodeId 直接携带 sportsteam 播放页地址。
    if (/^jrs:https?:\/\//i.test(value)) {
      const rawUrl = value.slice(4);
      const resolvedJrs = await hlsFromLink(rawUrl);
      if (!resolvedJrs) {
        host.log('足球直播 jrs 播放失败：' + JSON.stringify(safeUrlShape(rawUrl)));
        fail('E_UNSUPPORTED', '该线路暂不支持：' + (hostOf(rawUrl) || '未知域名'));
      }
      host.log('足球直播 jrs 播放成功：' + JSON.stringify(safeUrlShape(resolvedJrs.url)));
      return { streams: [{ name: 'JRS · 足球直播', url: resolvedJrs.url, format: 'hls',
        headers: { Referer: resolvedJrs.referer, 'User-Agent': UA } }] };
    }
    const split = value.indexOf('::');
    if (split <= 0) fail('E_PARSE', '比赛线路编号无效');
    const matchId = validMatchId(value.slice(0, split)), lineKey = value.slice(split + 2);
    if (!/^h[0-9a-f]{16}$/i.test(lineKey)) {
      fail('E_NOT_FOUND', '线路信息已更新，请返回赛事详情刷新线路后重试');
    }
    const links = await sourceLinks(matchId);
    const fingerprint = lineKey.slice(1).toLowerCase();
    const matched = links.filter(function (item) { return stableLineFingerprint(item) === fingerprint; });
    if (matched.length !== 1) {
      fail('E_NOT_FOUND', matched.length ? '线路标识冲突，请刷新线路列表' : '该线路已失效，请返回详情刷新线路');
    }
    const link = matched[0];
    const shapeInfo = safeUrlShape(link.url);
    host.log('足球直播播放诊断：' + JSON.stringify({ matchId: matchId, lineKey: lineKey, lineName: clean(link.name), urlShape: shapeInfo }));
    const resolved = await hlsFromLink(link.url);
    if (!resolved) {
      const raw = clean(link.url);
      const host = hostOf(raw) || (raw.indexOf('//') === 0 ? hostOf('https:' + raw) : '');
      const shape = /embed=/i.test(raw) ? 'embed参数' : /[?&]url=/i.test(raw) ? 'url参数' : /m3u8/i.test(raw) ? 'm3u8地址' : '其他地址';
      fail('E_UNSUPPORTED', '线路暂不支持：' + clean(link.name) + '（' + (host || '未知域名') + '，' + shape + '）');
    }
    return { streams: [{ name: sourceTaggedName('88', link.name), url: resolved.url,
      format: 'hls', headers: { Referer: resolved.referer, 'User-Agent': UA } }] };
  }
};
