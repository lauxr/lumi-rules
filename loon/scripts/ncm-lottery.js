// 网易云云小编每日抽奖+领一日会员+签到（eapi 通道，params 预计算）
// http-request 抓 MUSIC_U 存本地；cron 每日执行。需 Loon Build >= 988（AES/ungzip）。
const KEY = "ncm_music_u";
const PARAMS = {
  remain: "1AF7BF8A6E8ADB34C627351E131DB53D795C9CB588BACAB733070F97AF19DEF2E966D3CA65F9494C2B8C05F65079F63761FC35F5610E43DFF182B523703D10BCB187619C5BAFA725D931456D993CFCE15E64657D53F384B123A3F596B6B05B67ED728FA43A41907DE8C76809960FFB7678ED5525D98F96BD114397FD52E1D9E51F655A1D85BF9E4C3DF91A18B551BF25",
  draw: "1AF7BF8A6E8ADB34C627351E131DB53DE3AD9264AD862975479622A8457D0286F4AF7F530A5096A71E6F86F0C4D51C7265BD5BCA9CDB7D81DA9C78F8AAC2B7C4118950B05F8AA1714D8C1665BE38E0E1EFA30B7772F23D36EB8A1778FF23438F51C9B6ADC82F540E9E1A2BB779CC8D0DF12F497C6BEEE545953CC037F40AF040",
  vip: "4C05C4FD4EF1FEE6A344CD947C5344325AA789BA35CA841D08DBC878E9BA80D2E6415238B738285C2BC831A756C18AC026A4B9DC2EB64403FAB1BC2DC2325D85065EF8B4A904E9EBA6B4152EB62F15189417B11BF834ADFE1E186D1F3E37C45B91C99D259977E645C46904487BB1673A",
  sign: "4C05C4FD4EF1FEE6A344CD947C534432943BDA2C5403A7EBCC5F9D1E63F6B0433FFAFBF80695E4F18154BEE02DA120B353C945CC4352B84D7B62A2513E1D1333CBD651C9016357896A75B13E71990EF2E5BE930739737ADD21D9AD4C7AC23022"
};
const PATHS = {
  remain: "/eapi/middle/play/lottery/remain/chance",
  draw: "/eapi/middle/play/do/lottery",
  vip: "/eapi/rep/ugc/user/collect-vip",
  sign: "/eapi/rep/ugc/user/sign"
};
const LABELS = { remain: "剩余次数", draw: "抽奖", vip: "领一日会员", sign: "签到" };

function headerValue(headers, name) {
  for (const k of Object.keys(headers || {})) {
    if (k.toLowerCase() === name) return headers[k];
  }
  return "";
}

if (typeof $request !== "undefined") {
  const h = $request.headers || {};
  let musicU = headerValue(h, "x-music-u");
  if (!musicU) {
    const m = /(?:^|;\s*)MUSIC_U=([^;]+)/.exec(headerValue(h, "cookie"));
    if (m) musicU = m[1];
  }
  if (musicU) {
    $persistentStore.write(musicU, KEY);
    console.log("网易云 MUSIC_U 已保存");
  }
  $done({});
} else {
  const musicU = $persistentStore.read(KEY);
  if (!musicU) {
    $notification.post("网易云抽奖", "", "还没抓到登录信息，先打开网易云音乐一次");
    $done();
  } else {
    // 与已实测的 Python 版一致的最小头集合，不回放抓包时的整套头（避免过期 nonce 等残留）
    const headers = {
      "content-type": "application/x-www-form-urlencoded",
      "x-client-enc-state": "ENCRYPTED",
      "user-agent": "NeteaseMusic 9.6.43/7886 (iPhone; iOS 27.4; zh_CN)",
      "x-appver": "9.6.43",
      "x-os": "iPhone OS",
      "x-music-u": musicU,
      "cookie": "MUSIC_U=" + musicU
    };
    const lines = [];

    const decode = (data) => {
      // binary-mode 时 data 是 Uint8Array；个别响应可能是明文 JSON 字符串
      if (typeof data === "string") return data;
      const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
      if (bytes.length && bytes[0] === 0x7b) return new TextDecoder().decode(bytes); // '{'
      const pt = $crypto.aes.decrypt(bytes, {
        mode: "ecb",
        padding: "pkcs7",
        key: new TextEncoder().encode("e82ckenh8dichen8")
      });
      const plain = pt.length >= 2 && pt[0] === 0x1f && pt[1] === 0x8b ? $utils.ungzip(pt) : pt;
      return new TextDecoder().decode(plain);
    };

    const post = (name, cb) => {
      $httpClient.post({
        url: "https://interface3.music.163.com" + PATHS[name],
        headers,
        body: "params=" + PARAMS[name],
        "binary-mode": true,
        timeout: 20000
      }, (err, resp, data) => {
        if (err) {
          lines.push(LABELS[name] + "：请求失败（" + String(err).slice(0, 60) + "）");
          cb(null);
          return;
        }
        let obj = null;
        try { obj = JSON.parse(decode(data)); } catch (e) { /* 下面统一报解析失败 */ }
        if (!obj) {
          lines.push(LABELS[name] + "：响应解析失败");
          cb(null);
          return;
        }
        cb(obj);
      });
    };

    const describe = (name, obj) => {
      if (!obj) return;
      const msg = obj.message || obj.msg || "";
      if (name === "remain") lines.push("剩余次数：" + obj.data);
      else if (obj.code === 200 && obj.data !== false) lines.push(LABELS[name] + "：成功" + (typeof obj.data === "object" && obj.data ? " " + JSON.stringify(obj.data).slice(0, 80) : ""));
      else lines.push(LABELS[name] + "：" + (msg || ("code=" + obj.code + " data=" + JSON.stringify(obj.data))));
    };

    post("remain", (remainObj) => {
      describe("remain", remainObj);
      let left = remainObj && typeof remainObj.data === "number" ? Math.min(Math.max(remainObj.data, 0), 3) : 0;
      const finish = () => post("vip", (vipObj) => {
        describe("vip", vipObj);
        post("sign", (signObj) => {
          describe("sign", signObj);
          $notification.post("网易云抽奖", "", lines.join("\n"));
          $done();
        });
      });
      const drawNext = () => {
        if (left-- <= 0) { finish(); return; }
        post("draw", (obj) => {
          describe("draw", obj);
          const msg = obj ? String(obj.message || obj.msg || "") : "";
          // 剩余次数可能含另一种入口的次数，抽奖接口报次数限制就停，不再空抽；
          // 领会员和签到照常继续。
          if (!obj || /次数限制|次数已用完|没有.*次数/.test(msg)) { finish(); return; }
          drawNext();
        });
      };
      drawNext();
    });
  }
}
