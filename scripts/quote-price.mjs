function toNumber(value) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function firstLevel(levels) {
  return toNumber(String(levels ?? "").split("_")[0]);
}

// 證交所即時報價在最近幾秒沒有成交時，成交價 z（以及 pz）會是 "-"，盤中很常見。
// 這時若直接退回昨收 y，畫面會顯示昨天的價格、漲跌 0%。改用最佳買價（落在合法
// 跳動單位上），沒有買價才用賣價，都沒有才退回昨收。
export function pickLivePrice(quote) {
  return (
    toNumber(quote.z) ??
    toNumber(quote.pz) ??
    firstLevel(quote.b) ??
    firstLevel(quote.a) ??
    toNumber(quote.y)
  );
}
