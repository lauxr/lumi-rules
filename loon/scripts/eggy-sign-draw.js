// 蛋仔派对 网易会员小程序 签到+抽奖
// Loon: http-request 抓 GL 头和角色信息存本地；cron 每日执行
// 角色信息从本人打开小程序时的请求里抓，不写死在脚本里
const KEY = "eggy_gl_headers";
const BASE = "https://inf-miniapp.ds.163.com";

function loadSaved() {
  try {
    const raw = $persistentStore.read(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    // 兼容旧版：旧版只存了 headers 对象本身
    if (parsed && (parsed.headers || parsed.role || parsed.referer)) return parsed;
    return { headers: parsed };
  } catch {
    return {};
  }
}

if (typeof $request !== "undefined") {
  const saved = loadSaved();
  const headers = {};
  let referer = saved.referer;
  for (const [k, v] of Object.entries($request.headers || {})) {
    if (/^GL-/i.test(k)) headers[k] = v;
    if (/^referer$/i.test(k) && v) referer = v;
  }
  if (headers["GL-Token"] || headers["gl-token"]) saved.headers = headers;

  // 从请求体里抓角色信息（打开蛋仔页面时 taskInfo 等请求会带）
  try {
    const body = typeof $request.body === "string" ? JSON.parse($request.body) : null;
    if (body && body.roleId) {
      saved.role = {
        appKey: body.appKey || "u5",
        server: String(body.server || "1"),
        roleId: String(body.roleId),
      };
    }
  } catch {}

  if (referer) saved.referer = referer;
  if (saved.headers || saved.role) {
    $persistentStore.write(JSON.stringify(saved), KEY);
    console.log("蛋仔登录头" + (saved.role ? "和角色信息" : "") + "已保存");
  }
  $done({});
} else {
  const saved = loadSaved();
  if (!saved.headers) {
    $notification.post("蛋仔签到抽奖", "还没抓到登录头", "先打开网易会员小程序一次");
    $done();
  } else if (!saved.role) {
    $notification.post("蛋仔签到抽奖", "还没抓到角色信息", "打开网易会员小程序的蛋仔页面一次");
    $done();
  } else {
    const ROLE = saved.role;
    const TASKS = [
      ["每日签到礼包", "/v1/miniapp/role-act/module/giftPack/apply", { actId: "6614aff1874d962d5c8b33ca", asId: "6b06bdce62de3d3232a9afec", asType: 1, ...ROLE }],
      ["盲盒抽奖", "/v1/miniapp/role-act/module/blindBoxDraw/draw", { actId: "6614aff1874d962d5c8b33ca", asId: "6b06bdcd350dc172680df4b3", asType: 11, ...ROLE }],
      ["周抽奖", "/v1/miniapp/act/module/luckDraw/draw", { actId: "662a027cedf7f30001242d57", asId: "662a4dba5c55520001e5585d", asType: 2, ...ROLE }],
      ["月度礼", "/v1/miniapp/act/en-wechat/cycle-reward/grant", { actId: "6532a5ee463e5b0001ecf4cf", asId: "65c218fa9afe0400016e33e0", asType: 30 }],
      ["周礼包任务", "/v1/miniapp/act/task/doActTask", { actId: "662a027cedf7f30001242d57", asId: "662a493ba8542c0001bbc8df", asType: 4, ...ROLE }],
    ];
    const headers = { "content-type": "application/json", ...(saved.referer ? { Referer: saved.referer } : {}), ...saved.headers };
    let i = 0; const lines = [];
    const next = () => {
      if (i >= TASKS.length) {
        $notification.post("蛋仔签到抽奖", "", lines.join("\n"));
        $done(); return;
      }
      const [name, path, body] = TASKS[i++];
      $httpClient.post({ url: BASE + path, headers, body: JSON.stringify(body) }, (err, resp, data) => {
        let msg = err ? "失败" : data;
        try {
          const j = JSON.parse(data);
          const r = j.result || {};
          msg = j.code === 200
            ? (r.winPrize?.prizeName || r.winPrizes?.length ? "成功 " + (r.winPrize?.prizeName || "") : "成功")
            : (j.errmsg || j.code);
        } catch {}
        lines.push(name + ": " + String(msg).slice(0, 80));
        next();
      });
    };
    next();
  }
}
