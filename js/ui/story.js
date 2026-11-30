// 常客对白：从摊子底下浮上来的对话条，不再是通用弹窗
const D = require("./draw.js");
const story = require("../../config/story.js");

const PEOPLE = {
  nurse: "p2", mechanic: "p3", wednesday: "p1",
  student: "p6", driver: "p3", recycler: "p4",
};
const AVATARS = {};
let inited = false;

function initAvatars() {
  if (inited) return;
  inited = true;
  if (typeof wx === "undefined" || !wx.createImage) return;
  ["p1", "p2", "p3", "p4", "p5", "p6"].forEach(function (id) {
    try {
      const img = wx.createImage();
      img.onload = function () { AVATARS[id] = img; };
      img.src = "images/people/" + id + ".png";
      if (img.width > 0) AVATARS[id] = img;
    } catch (e) {}
  });
}

function avatarFor(customerId) {
  initAvatars();
  const key = PEOPLE[customerId] || "p1";
  const im = AVATARS[key];
  return (im && im.width > 0) ? im : null;
}

const GOLD = "#F2C14E";
const WARM = "#EDE3D2";
const DIMTXT = "#9A8B7A";

function panelRect(L, beat) {
  const w = L.W - 40;
  const n = beat ? beat.text.length : 3;
  const h = Math.max(200, 104 + n * 30 + 48);
  return { x: 20, y: L.H - h - 44, w: w, h: h };
}

function draw(ctx, L, T, S, t) {
  const beat = S.storyBeat;
  if (!beat) return;

  const c = beat.customer;
  const p = panelRect(L, beat);
  const cx = p.x + p.w / 2;

  // 遮罩：轻一点，摊子还要看得见
  const shade = ctx.createLinearGradient(0, 0, 0, L.H);
  shade.addColorStop(0, "rgba(6,4,3,0.45)");
  shade.addColorStop(0.55, "rgba(6,4,3,0.62)");
  shade.addColorStop(1, "rgba(6,4,3,0.80)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, L.W, L.H);

  // 指向摊子的小尖角（对话气泡的尾巴，朝上）
  ctx.beginPath();
  ctx.moveTo(cx - 12, p.y);
  ctx.lineTo(cx, p.y - 16);
  ctx.lineTo(cx + 12, p.y);
  ctx.closePath();
  ctx.fillStyle = "#221B15";
  ctx.fill();

  // 面板底：暖棕，和 theme 一致
  D.fillRound(ctx, p.x, p.y, p.w, p.h, 14, "#221B15");
  // 顶部一道金色饰条（像摊子的招牌边）
  const topBar = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
  topBar.addColorStop(0, "rgba(242,193,78,0)");
  topBar.addColorStop(0.5, "rgba(242,193,78,0.55)");
  topBar.addColorStop(1, "rgba(242,193,78,0)");
  ctx.fillStyle = topBar;
  ctx.fillRect(p.x + 24, p.y + 1.5, p.w - 48, 2);
  // 外圈极淡的金线，不是顾客色
  D.strokeRound(ctx, p.x, p.y, p.w, p.h, 14, "rgba(242,193,78,0.22)", 1);

  // 头像 + 金环
  const avS = 46;
  const avX = p.x + 20;
  const avY = p.y + 22;
  ctx.beginPath();
  ctx.arc(avX + avS / 2, avY + avS / 2, avS / 2 + 2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(242,193,78,0.18)";
  ctx.fill();
  const av = avatarFor(c.id);
  if (av) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX + avS / 2, avY + avS / 2, avS / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(av, avX, avY, avS, avS);
    ctx.restore();
  } else {
    D.text(ctx, c.tag, avX + avS / 2, avY + avS / 2 + 7, "600 18px sans-serif", GOLD, "center");
  }
  ctx.beginPath();
  ctx.arc(avX + avS / 2, avY + avS / 2, avS / 2, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(242,193,78,0.45)";
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 名字
  D.text(ctx, c.name, avX + avS + 14, p.y + 48, "600 17px sans-serif", GOLD);
  D.text(ctx, "常客",
    p.x + p.w - 20, p.y + 26, "10px sans-serif", "rgba(154,139,122,0.65)", "right");
  D.text(ctx, (S.storyLine + 1) + " / " + beat.text.length,
    p.x + p.w - 20, p.y + 46, "12px sans-serif", "rgba(154,139,122,0.85)", "right");

  // 对白
  const textX = p.x + 22;
  let ty = p.y + 94;
  for (let i = 0; i <= S.storyLine && i < beat.text.length; i++) {
    const line = beat.text[i];
    const isAction = line.charAt(0) === "（";
    if (isAction) {
      D.text(ctx, line, textX, ty, "13px serif", "rgba(154,139,122,0.9)");
      ty += 26;
    } else {
      D.text(ctx, line, textX, ty, "500 17px sans-serif", WARM);
      ty += 30;
    }
  }

  // 底部提示
  const last = S.storyLine >= beat.text.length - 1;
  const blink = 0.55 + 0.45 * Math.sin(t * 3.4);
  const label = last ? "收下这份心意" : "继续听";
  D.text(ctx, label + "  ▼", cx, p.y + p.h - 18, "13px sans-serif",
    "rgba(242,193,78," + blink + ")", "center");
}

function hitRect(L, beat) {
  return panelRect(L, beat);
}

function tapAnywhere() {
  return true;
}

module.exports = { draw, hitRect, tapAnywhere, panelRect };
