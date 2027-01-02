// 哔哩哔哩首页推荐流广告过滤：删广告卡（cm_v2/ad_*）与横幅卡，保留正常视频/直播/番剧卡。
function isAdItem(it){
 if(!it)return false;
 var ct=it.card_type||'',cg=it.card_goto||'';
 if(ct.indexOf('cm')===0||cg.indexOf('ad_')===0||cg==='ad')return true;
 if(ct.indexOf('banner')===0)return true;
 return false;
}
function filterFeed(text){
 var data=JSON.parse(text);
 var items=data&&data.data&&data.data.items;
 if(!items||!items.length)return null;
 var kept=items.filter(function(it){return !isAdItem(it);});
 if(kept.length===items.length)return null;
 data.data.items=kept;
 return JSON.stringify(data);
}
try{var out=filterFeed($response.body);if(out)$done({body:out});else $done({});}catch(e){$done({});}
