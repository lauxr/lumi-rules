// AES-128 ECB (key e82ckenh8dichen8) decrypt/filter/encrypt for NetEase eapi homepage feed.
var SBOX=[],INV=[],RCON=[1,2,4,8,16,32,64,128,27,54];
(function(){function xt(a){return ((a<<1)^((a&128)?27:0))&255;}function ml(a,b){var r=0;while(b){if(b&1)r^=a;a=xt(a);b>>=1;}return r;}for(var i=0;i<256;i++){var inv=0;if(i){inv=1;for(var e=0;e<254;e++)inv=ml(inv,i);}var x=inv;for(var k=0;k<4;k++){inv=((inv<<1)|(inv>>7))&255;x^=inv;}SBOX[i]=(x^99)&255;INV[SBOX[i]]=i;}})();
function xtime(a){return ((a<<1)^((a&128)?27:0))&255;}
var MUL={};[2,3,9,11,13,14].forEach(function(b){var t=[];for(var a=0;a<256;a++){var r=0,x=a,y=b;while(y){if(y&1)r^=x;x=xtime(x);y>>=1;}t[a]=r;}MUL[b]=t;});function mul(a,b){return MUL[b][a];}
var RK=(function(){var key=[101,56,50,99,107,101,110,104,56,100,105,99,104,101,110,56],w=key.slice();for(var i=4;i<44;i++){var t=w.slice((i-1)*4,i*4);if(i%4===0){t=[SBOX[t[1]]^RCON[i/4-1],SBOX[t[2]],SBOX[t[3]],SBOX[t[0]]];}for(var j=0;j<4;j++)w.push(w[(i-4)*4+j]^t[j]);}return w;})();
function aesBlock(inp,off,dec){
 var s=[];for(var i=0;i<16;i++)s[i]=inp[off+i];
 function add(r){for(var i=0;i<16;i++)s[i]^=RK[r*16+i];}
 function sub(inv){for(var i=0;i<16;i++)s[i]=inv?INV[s[i]]:SBOX[s[i]];}
 function shift(inv){var t=s.slice();for(var r=0;r<4;r++)for(var c=0;c<4;c++)s[c*4+r]=t[(((c+(inv?4-r:r))%4)*4)+r];}
 function mix(inv){for(var c=0;c<4;c++){var a=s.slice(c*4,c*4+4);if(!inv){s[c*4]=mul(a[0],2)^mul(a[1],3)^a[2]^a[3];s[c*4+1]=a[0]^mul(a[1],2)^mul(a[2],3)^a[3];s[c*4+2]=a[0]^a[1]^mul(a[2],2)^mul(a[3],3);s[c*4+3]=mul(a[0],3)^a[1]^a[2]^mul(a[3],2);}else{s[c*4]=mul(a[0],14)^mul(a[1],11)^mul(a[2],13)^mul(a[3],9);s[c*4+1]=mul(a[0],9)^mul(a[1],14)^mul(a[2],11)^mul(a[3],13);s[c*4+2]=mul(a[0],13)^mul(a[1],9)^mul(a[2],14)^mul(a[3],11);s[c*4+3]=mul(a[0],11)^mul(a[1],13)^mul(a[2],9)^mul(a[3],14);}}}
 var r;
 if(!dec){add(0);for(r=1;r<10;r++){sub(0);shift(0);mix(0);add(r);}sub(0);shift(0);add(10);}
 else{add(10);for(r=9;r>=1;r--){shift(1);sub(1);add(r);mix(1);}shift(1);sub(1);add(0);}
 return s;
}
function ecb(bytes,dec){var out=[];for(var i=0;i+16<=bytes.length;i+=16){var b=aesBlock(bytes,i,dec);for(var j=0;j<16;j++)out.push(b[j]);}return out;}
function utf8decode(bytes){var s="";for(var i=0;i<bytes.length;){var b=bytes[i];if(b<128){s+=String.fromCharCode(b);i++;}else if(b<224){s+=String.fromCharCode(((b&31)<<6)|(bytes[i+1]&63));i+=2;}else if(b<240){s+=String.fromCharCode(((b&15)<<12)|((bytes[i+1]&63)<<6)|(bytes[i+2]&63));i+=3;}else{var cp=((b&7)<<18)|((bytes[i+1]&63)<<12)|((bytes[i+2]&63)<<6)|(bytes[i+3]&63);cp-=65536;s+=String.fromCharCode(55296+(cp>>10),56320+(cp&1023));i+=4;}}return s;}
function utf8encode(str){var out=[];for(var i=0;i<str.length;i++){var c=str.charCodeAt(i);if(c>=55296&&c<56320&&i+1<str.length){var c2=str.charCodeAt(i+1);if(c2>=56320&&c2<57344){c=65536+((c-55296)<<10)+(c2-56320);i++;}}if(c<128)out.push(c);else if(c<2048)out.push(192|(c>>6),128|(c&63));else if(c<65536)out.push(224|(c>>12),128|((c>>6)&63),128|(c&63));else out.push(240|(c>>18),128|((c>>12)&63),128|((c>>6)&63),128|(c&63));}return out;}
function isAdBanner(b){if(!b||typeof b!=="object")return false;if(b.adDispatchJson)return true;var pic=String(b.pic||b.imageUrl||"");return /iad[a-z]*\.(music\.126\.net|nosdn\.127\.net)/.test(pic);}
function filterHomeBytes(bytes){
 var plain=ecb(bytes,true);
 var pad=plain[plain.length-1];
 if(pad>0&&pad<=16)plain=plain.slice(0,plain.length-pad);
 var data=JSON.parse(utf8decode(plain));
 var blocks=data&&data.data&&data.data.blocks;
 if(!blocks||!blocks.length)return null;
 var changed=false;
 data.data.blocks=blocks.filter(function(block){
  var banners=block&&block.nativeData&&block.nativeData.banners;
  if(banners&&banners.length){
   var kept=banners.filter(function(b){return !isAdBanner(b);});
   if(kept.length!==banners.length){changed=true;block.nativeData.banners=kept;}
   if(!kept.length)return false;
  }
  return true;
 });
 if(!changed)return null;
 var out=utf8encode(JSON.stringify(data));
 var p=16-(out.length%16);
 for(var i=0;i<p;i++)out.push(p);
 return new Uint8Array(ecb(out,false));
}

try{var out=filterHomeBytes($response.body);if(out)$done({body:out});else $done({});}catch(e){$done({});}
