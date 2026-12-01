"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type DividendRecord = {
  paymentDate: string;
  exDate?: string;
  amount: number;
};

type Candle = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

type Asset = {
  code: string;
  market: "tse" | "otc";
  name: string;
  price: number;
  previousPrice: number;
  yieldRate: number;
  yieldMode?: "history" | "manual";
  dividends?: DividendRecord[];
  candles?: Candle[];
  manualShares?: number;
  accent: string;
};

type MarketQuote = {
  code: string;
  price: number;
  previousPrice?: number;
  name?: string;
  updatedAt?: string;
  dividends?: DividendRecord[];
  candles?: Candle[];
};

type AssetDraft = {
  code: string;
  market: "tse" | "otc";
  name: string;
  price: string;
  yieldRate: string;
};

type TradeRecord = {
  id: string;
  assetCode: string;
  date: string;
  lots: number;
  oddShares: number;
  totalCost: number;
};

type TradeDraft = {
  assetCode: string;
  date: string;
  lots: string;
  oddShares: string;
  totalCost: string;
};

const DEFAULT_ASSETS: Asset[] = [
  {
    code: "0056",
    market: "tse",
    name: "元大高股息",
    price: 51.05,
    previousPrice: 51.3,
    yieldRate: 9.2,
    yieldMode: "history",
    dividends: [
      { paymentDate: "2026/08/10", amount: 1.35 },
      { paymentDate: "2026/05/14", amount: 1 },
      { paymentDate: "2026/02/11", amount: 0.866 },
      { paymentDate: "2025/11/14", amount: 0.866 },
    ],
    candles: [
      { date: "2026/08/05", open: 51.71, high: 51.82, low: 51.57, close: 51.61 },
      { date: "2026/08/06", open: 51.63, high: 51.77, low: 51.31, close: 51.45 },
      { date: "2026/08/07", open: 51.34, high: 51.69, low: 51.2, close: 51.52 },
      { date: "2026/08/10", open: 51.52, high: 51.74, low: 51.41, close: 51.67 },
      { date: "2026/08/11", open: 51.57, high: 51.74, low: 51.49, close: 51.73 },
      { date: "2026/08/12", open: 51.84, high: 51.86, low: 51.36, close: 51.49 },
      { date: "2026/08/13", open: 51.55, high: 51.69, low: 51.35, close: 51.5 },
      { date: "2026/08/14", open: 51.42, high: 51.46, low: 51.11, close: 51.21 },
      { date: "2026/08/17", open: 51.22, high: 51.35, low: 51.1, close: 51.3 },
      { date: "2026/08/18", open: 51.33, high: 51.36, low: 51, close: 51.05 },
    ],
    accent: "#5662d9",
  },
  {
    code: "00713",
    market: "tse",
    name: "元大台灣高息低波",
    price: 61.3,
    previousPrice: 61.1,
    yieldRate: 7.8,
    yieldMode: "history",
    dividends: [
      { paymentDate: "2026/07/10", amount: 1 },
      { paymentDate: "2026/04/14", amount: 0.78 },
      { paymentDate: "2026/01/12", amount: 0.78 },
      { paymentDate: "2025/10/15", amount: 0.78 },
    ],
    candles: [
      { date: "2026/08/05", open: 61.72, high: 62.02, low: 61.54, close: 61.8 },
      { date: "2026/08/06", open: 61.85, high: 62.25, low: 61.73, close: 62.06 },
      { date: "2026/08/07", open: 62.09, high: 62.23, low: 61.78, close: 61.93 },
      { date: "2026/08/10", open: 61.88, high: 62.39, low: 61.8, close: 62.2 },
      { date: "2026/08/11", open: 62.06, high: 62.53, low: 61.88, close: 62.42 },
      { date: "2026/08/12", open: 62.34, high: 62.45, low: 62.09, close: 62.13 },
      { date: "2026/08/13", open: 62.09, high: 62.28, low: 61.56, close: 61.76 },
      { date: "2026/08/14", open: 61.82, high: 61.87, low: 61.3, close: 61.45 },
      { date: "2026/08/17", open: 61.48, high: 61.62, low: 60.97, close: 61.1 },
      { date: "2026/08/18", open: 61.14, high: 61.36, low: 60.94, close: 61.3 },
    ],
    accent: "#2d8c73",
  },
  {
    code: "00878",
    market: "tse",
    name: "國泰永續高股息",
    price: 32.81,
    previousPrice: 32.84,
    yieldRate: 8.1,
    yieldMode: "history",
    dividends: [
      { paymentDate: "2026/06/12", amount: 0.66 },
      { paymentDate: "2026/03/23", amount: 0.42 },
      { paymentDate: "2025/12/12", amount: 0.4 },
      { paymentDate: "2025/09/11", amount: 0.4 },
    ],
    candles: [
      { date: "2026/08/05", open: 32.608, high: 32.749, low: 32.527, close: 32.675 },
      { date: "2026/08/06", open: 32.613, high: 32.824, low: 32.566, close: 32.712 },
      { date: "2026/08/07", open: 32.652, high: 32.712, low: 32.564, close: 32.641 },
      { date: "2026/08/10", open: 32.676, high: 32.78, low: 32.561, close: 32.752 },
      { date: "2026/08/11", open: 32.732, high: 32.804, low: 32.674, close: 32.706 },
      { date: "2026/08/12", open: 32.771, high: 32.844, low: 32.68, close: 32.81 },
      { date: "2026/08/13", open: 32.798, high: 32.983, low: 32.723, close: 32.978 },
      { date: "2026/08/14", open: 32.949, high: 33.058, low: 32.908, close: 32.983 },
      { date: "2026/08/17", open: 33.01, high: 33.09, low: 32.766, close: 32.84 },
      { date: "2026/08/18", open: 32.849, high: 32.865, low: 32.789, close: 32.81 },
    ],
    accent: "#d4853d",
  },
  {
    code: "00687B",
    market: "otc",
    name: "國泰20年美債",
    price: 27.49,
    previousPrice: 27.76,
    yieldRate: 4.6,
    yieldMode: "history",
    dividends: [
      { paymentDate: "2026/07/13", amount: 0.262 },
      { paymentDate: "2026/04/14", amount: 0.28 },
      { paymentDate: "2026/01/13", amount: 0.28 },
      { paymentDate: "2025/10/15", amount: 0.3 },
    ],
    candles: [
      { date: "2026/08/05", open: 27.622, high: 27.727, low: 27.612, close: 27.678 },
      { date: "2026/08/06", open: 27.739, high: 27.791, low: 27.656, close: 27.73 },
      { date: "2026/08/07", open: 27.693, high: 27.833, low: 27.67, close: 27.806 },
      { date: "2026/08/10", open: 27.746, high: 27.885, low: 27.652, close: 27.835 },
      { date: "2026/08/11", open: 27.863, high: 27.877, low: 27.765, close: 27.819 },
      { date: "2026/08/12", open: 27.827, high: 27.854, low: 27.645, close: 27.666 },
      { date: "2026/08/13", open: 27.608, high: 27.839, low: 27.565, close: 27.812 },
      { date: "2026/08/14", open: 27.856, high: 27.859, low: 27.844, close: 27.853 },
      { date: "2026/08/17", open: 27.809, high: 27.865, low: 27.709, close: 27.76 },
      { date: "2026/08/18", open: 27.726, high: 27.739, low: 27.477, close: 27.49 },
    ],
    accent: "#c85b68",
  },
];

const SUGGESTED_ASSETS: Asset[] = [
  {
    code: "0050",
    market: "tse",
    name: "元大台灣50",
    price: 102.85,
    previousPrice: 103.3,
    yieldRate: 2.5,
    candles: [
      { date: "2026/08/05", open: 102.6, high: 102.95, low: 102.4, close: 102.49 },
      { date: "2026/08/06", open: 102.72, high: 103.03, low: 102.04, close: 102.05 },
      { date: "2026/08/07", open: 101.83, high: 102.34, low: 101.74, close: 102.29 },
      { date: "2026/08/10", open: 102.15, high: 102.77, low: 101.79, close: 102.42 },
      { date: "2026/08/11", open: 102.65, high: 102.96, low: 102.35, close: 102.96 },
      { date: "2026/08/12", open: 102.74, high: 103.52, low: 102.62, close: 103.19 },
      { date: "2026/08/13", open: 103.33, high: 103.57, low: 102.97, close: 103.09 },
      { date: "2026/08/14", open: 102.89, high: 103.14, low: 102.83, close: 103.11 },
      { date: "2026/08/17", open: 103.17, high: 103.61, low: 102.91, close: 103.3 },
      { date: "2026/08/18", open: 103.34, high: 103.48, low: 102.66, close: 102.85 },
    ],
    accent: "#4377bd",
  },
  {
    code: "006208",
    market: "tse",
    name: "富邦台50",
    price: 235.35,
    previousPrice: 236.55,
    yieldRate: 2.6,
    candles: [
      { date: "2026/08/05", open: 239.36, high: 239.37, low: 238.63, close: 239.26 },
      { date: "2026/08/06", open: 239.47, high: 239.98, low: 238.13, close: 238.73 },
      { date: "2026/08/07", open: 238.72, high: 239.65, low: 238.4, close: 239.01 },
      { date: "2026/08/10", open: 238.81, high: 239.15, low: 237.88, close: 238.39 },
      { date: "2026/08/11", open: 238.93, high: 239.15, low: 238.36, close: 238.42 },
      { date: "2026/08/12", open: 237.99, high: 238.68, low: 237.09, close: 237.8 },
      { date: "2026/08/13", open: 238.18, high: 238.94, low: 236.7, close: 236.73 },
      { date: "2026/08/14", open: 237.04, high: 237.43, low: 235.12, close: 235.61 },
      { date: "2026/08/17", open: 236.02, high: 236.98, low: 235.71, close: 236.55 },
      { date: "2026/08/18", open: 236.68, high: 237.39, low: 235.13, close: 235.35 },
    ],
    accent: "#7b62b3",
  },
  {
    code: "00919",
    market: "tse",
    name: "群益台灣精選高息",
    price: 29.74,
    previousPrice: 29.6,
    yieldRate: 10,
    candles: [
      { date: "2026/08/05", open: 29.821, high: 29.868, low: 29.789, close: 29.794 },
      { date: "2026/08/06", open: 29.839, high: 30.004, low: 29.769, close: 29.902 },
      { date: "2026/08/07", open: 29.852, high: 29.924, low: 29.775, close: 29.797 },
      { date: "2026/08/10", open: 29.795, high: 29.896, low: 29.578, close: 29.641 },
      { date: "2026/08/11", open: 29.656, high: 29.751, low: 29.499, close: 29.533 },
      { date: "2026/08/12", open: 29.506, high: 29.638, low: 29.463, close: 29.585 },
      { date: "2026/08/13", open: 29.587, high: 29.64, low: 29.514, close: 29.533 },
      { date: "2026/08/14", open: 29.505, high: 29.642, low: 29.434, close: 29.575 },
      { date: "2026/08/17", open: 29.509, high: 29.634, low: 29.405, close: 29.6 },
      { date: "2026/08/18", open: 29.666, high: 29.815, low: 29.656, close: 29.74 },
    ],
    accent: "#3997a3",
  },
  {
    code: "00929",
    market: "tse",
    name: "復華台灣科技優息",
    price: 28.59,
    previousPrice: 28.94,
    yieldRate: 6,
    candles: [
      { date: "2026/08/05", open: 29.136, high: 29.184, low: 29.1, close: 29.174 },
      { date: "2026/08/06", open: 29.202, high: 29.299, low: 28.951, close: 29.053 },
      { date: "2026/08/07", open: 29.019, high: 29.106, low: 28.989, close: 29.07 },
      { date: "2026/08/10", open: 29.112, high: 29.172, low: 28.876, close: 28.949 },
      { date: "2026/08/11", open: 28.948, high: 29.003, low: 28.76, close: 28.784 },
      { date: "2026/08/12", open: 28.842, high: 28.869, low: 28.596, close: 28.67 },
      { date: "2026/08/13", open: 28.672, high: 28.759, low: 28.574, close: 28.714 },
      { date: "2026/08/14", open: 28.702, high: 28.94, low: 28.629, close: 28.882 },
      { date: "2026/08/17", open: 28.916, high: 29.039, low: 28.847, close: 28.94 },
      { date: "2026/08/18", open: 28.876, high: 28.932, low: 28.52, close: 28.59 },
    ],
    accent: "#ba6a9c",
  },
  {
    code: "00940",
    market: "tse",
    name: "元大台灣價值高息",
    price: 12.4,
    previousPrice: 12.45,
    yieldRate: 8,
    candles: [
      { date: "2026/08/05", open: 12.558, high: 12.571, low: 12.551, close: 12.558 },
      { date: "2026/08/06", open: 12.54, high: 12.581, low: 12.493, close: 12.496 },
      { date: "2026/08/07", open: 12.524, high: 12.562, low: 12.406, close: 12.429 },
      { date: "2026/08/10", open: 12.437, high: 12.46, low: 12.409, close: 12.455 },
      { date: "2026/08/11", open: 12.434, high: 12.464, low: 12.368, close: 12.399 },
      { date: "2026/08/12", open: 12.403, high: 12.435, low: 12.382, close: 12.433 },
      { date: "2026/08/13", open: 12.409, high: 12.495, low: 12.396, close: 12.473 },
      { date: "2026/08/14", open: 12.447, high: 12.51, low: 12.413, close: 12.467 },
      { date: "2026/08/17", open: 12.481, high: 12.483, low: 12.424, close: 12.45 },
      { date: "2026/08/18", open: 12.446, high: 12.477, low: 12.399, close: 12.4 },
    ],
    accent: "#a37b3b",
  },
  {
    code: "00679B",
    market: "otc",
    name: "元大美債20年",
    price: 26.41,
    previousPrice: 26.66,
    yieldRate: 4.5,
    candles: [
      { date: "2026/08/05", open: 26.881, high: 26.982, low: 26.792, close: 26.89 },
      { date: "2026/08/06", open: 26.86, high: 26.878, low: 26.701, close: 26.759 },
      { date: "2026/08/07", open: 26.762, high: 26.785, low: 26.692, close: 26.772 },
      { date: "2026/08/10", open: 26.711, high: 26.801, low: 26.521, close: 26.616 },
      { date: "2026/08/11", open: 26.654, high: 26.758, low: 26.65, close: 26.736 },
      { date: "2026/08/12", open: 26.752, high: 26.753, low: 26.594, close: 26.661 },
      { date: "2026/08/13", open: 26.667, high: 26.743, low: 26.504, close: 26.515 },
      { date: "2026/08/14", open: 26.516, high: 26.656, low: 26.453, close: 26.622 },
      { date: "2026/08/17", open: 26.565, high: 26.742, low: 26.516, close: 26.66 },
      { date: "2026/08/18", open: 26.707, high: 26.739, low: 26.353, close: 26.41 },
    ],
    accent: "#6f8796",
  },
];

const ASSET_CATALOG = [...DEFAULT_ASSETS, ...SUGGESTED_ASSETS];
const ACCENT_COLORS = [
  "#5662d9",
  "#2d8c73",
  "#d4853d",
  "#c85b68",
  "#4377bd",
  "#7b62b3",
  "#3997a3",
  "#ba6a9c",
  "#a37b3b",
  "#6f8796",
];
const PORTFOLIO_STORAGE_KEY = "peipeikan-portfolio-v1";
const TRADE_LOG_STORAGE_KEY = "peipeikan-trade-log-v1";
const SYNC_STORAGE_KEY = "peipeikan-sync-v1";
const JSONBIN_BASE_URL = "https://api.jsonbin.io/v3/b";

const EMPTY_TRADE_DRAFT: TradeDraft = {
  assetCode: "",
  date: "",
  lots: "",
  oddShares: "",
  totalCost: "",
};

const EMPTY_DRAFT: AssetDraft = {
  code: "",
  market: "tse",
  name: "",
  price: "",
  yieldRate: "",
};

const money = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("zh-TW", { maximumFractionDigits: 3 });
const MONTH_LABELS = Array.from({ length: 12 }, (_, index) => `${index + 1}月`);

function parseNumericInput(value: string) {
  // 注音輸入法常會打出全形數字（１２３．５），先轉回半形再解析。
  const halfWidth = value.replace(/[０-９．，]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0xfee0),
  );
  const parsed = Number(halfWidth.replace(/,/g, ""));
  return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0;
}

function isValidTradeRecordArray(value: unknown): value is TradeRecord[] {
  return (
    Array.isArray(value) &&
    value.every((item) => {
      const record = item as Partial<TradeRecord> | null;
      return (
        record != null &&
        typeof record === "object" &&
        typeof record.id === "string" &&
        typeof record.assetCode === "string" &&
        typeof record.date === "string" &&
        Number.isFinite(record.lots) &&
        Number.isFinite(record.oddShares) &&
        Number.isFinite(record.totalCost)
      );
    })
  );
}

function getRecentDividends(asset: Asset) {
  return (asset.dividends ?? []).slice(0, 4);
}

function toIsoDay(date: string) {
  return date.replaceAll("/", "-");
}

function getTodayIsoDay() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// 配得到一次配息的條件是台股的除息交易日規則：必須在除息日之前就買進並持有，
// 除息當天（含）之後才買的人領不到。發放日通常比除息日晚三到四週，所以不能拿
// 發放日當判斷依據。抓不到除息日時（例如上櫃標的）才退回只看發放日。
//
// 配得到的再依發放日分成兩塊：發放日已到的是真的入袋了（已領），還沒到的是已經
// 除息、錢還在路上（待發放）。這段空窗期股價已經扣掉配息、現金卻還沒進來，分開
// 列出來才看得出中間的差額跑到哪去了。
function getDividendPerShare(
  dividends: DividendRecord[],
  purchaseDate: string,
  todayIsoDay: string,
) {
  let received = 0;
  let pending = 0;

  for (const dividend of dividends) {
    const paidOn = toIsoDay(dividend.paymentDate);
    const entitlementCutoff = dividend.exDate ? toIsoDay(dividend.exDate) : paidOn;
    if (purchaseDate >= entitlementCutoff) continue;
    if (paidOn > todayIsoDay) pending += dividend.amount;
    else received += dividend.amount;
  }

  return { received, pending };
}

function getRecentCandles(asset: Asset) {
  return (asset.candles ?? []).slice(-10);
}

function getDividendFrequency(asset: Asset) {
  const records = getRecentDividends(asset)
    .map((dividend) => Date.parse(dividend.paymentDate.replaceAll("/", "-")))
    .filter(Number.isFinite)
    .sort((a, b) => b - a);
  if (records.length < 2) return records.length;

  const gaps = records
    .slice(0, -1)
    .map((date, index) => (date - records[index + 1]) / 86_400_000)
    .sort((a, b) => a - b);
  const medianGap = gaps[Math.floor(gaps.length / 2)];
  const inferred = 365 / Math.max(medianGap, 1);
  return [1, 2, 4, 6, 12].reduce((closest, candidate) =>
    Math.abs(candidate - inferred) < Math.abs(closest - inferred)
      ? candidate
      : closest,
  );
}

function getAverageDividendPerPayment(asset: Asset) {
  const recentDividends = getRecentDividends(asset);
  if (recentDividends.length === 0) return 0;
  return (
    recentDividends.reduce((sum, dividend) => sum + dividend.amount, 0) /
    recentDividends.length
  );
}

function getAnnualDividendPerShare(asset: Asset) {
  const recentDividends = getRecentDividends(asset);
  if (asset.yieldMode !== "manual" && recentDividends.length > 0) {
    return getAverageDividendPerPayment(asset) * getDividendFrequency(asset);
  }
  return asset.price * (asset.yieldRate / 100);
}

function getForecastPaymentMonths(asset: Asset) {
  const frequency = getDividendFrequency(asset);
  if (frequency >= 10) return MONTH_LABELS.map((_, index) => index);

  const months = getRecentDividends(asset)
    .map((dividend) => Number(dividend.paymentDate.split("/")[1]) - 1)
    .filter((month, index, all) => month >= 0 && all.indexOf(month) === index);
  return months.slice(0, frequency);
}

// 把一組持股攤成 12 個月的預估入帳。依預算配置和依交易紀錄的實際持股都走這裡，
// 差別只在傳進來的股數是試算出來的還是真的買的。
function getMonthlyCashflow(holdings: (Asset & { shares: number; annualDividend: number })[]) {
  return MONTH_LABELS.map((label, monthIndex) => {
    const contributors = holdings
      .map((asset) => {
        const records = getRecentDividends(asset);
        const isManualEstimate = asset.yieldMode === "manual" || records.length === 0;
        const paymentMonths = getForecastPaymentMonths(asset);
        if (!isManualEstimate && !paymentMonths.includes(monthIndex)) {
          return null;
        }
        return {
          code: asset.code,
          amount: isManualEstimate
            ? asset.annualDividend / 12
            : asset.shares * getAverageDividendPerPayment(asset),
          accent: asset.accent,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      label,
      amount: contributors.reduce((sum, item) => sum + item.amount, 0),
      contributors,
    };
  });
}

function getEstimatedYield(asset: Asset) {
  if (asset.price <= 0) return 0;
  return (getAnnualDividendPerShare(asset) / asset.price) * 100;
}

function getAverageYield(assets: Asset[]) {
  if (assets.length === 0) return 0;
  return assets.reduce((sum, asset) => sum + getEstimatedYield(asset), 0) / assets.length;
}

function enrichStoredAsset(asset: Asset) {
  const catalogAsset = ASSET_CATALOG.find((item) => item.code === asset.code);
  const dividends = asset.dividends?.length
    ? asset.dividends
    : (catalogAsset?.dividends ?? []);
  const candles = asset.candles?.length
    ? asset.candles
    : (catalogAsset?.candles ?? []);
  return {
    ...asset,
    dividends,
    candles,
    yieldMode:
      asset.yieldMode ?? (dividends.length > 0 ? "history" : undefined),
  } satisfies Asset;
}

// 累計平均收盤價：第 1 天＝當天收盤，第 2 天＝前兩天收盤平均，以此類推，
// 呈現「平均成本」隨時間收斂的走勢，而不是每天各自的高低開收平均。
function getCumulativeAverageCloses(candles: Candle[]) {
  let runningSum = 0;
  return candles.map((candle, index) => {
    runningSum += candle.close;
    return runningSum / (index + 1);
  });
}

function CandlestickChart({ asset }: { asset: Asset }) {
  const candles = getRecentCandles(asset);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (candles.length === 0) return null;

  const barWidth = 6;
  const gap = 4;
  const width = candles.length * (barWidth + gap) - gap;
  const height = 32;
  const padding = 3;
  const high = Math.max(...candles.map((candle) => candle.high));
  const low = Math.min(...candles.map((candle) => candle.low));
  const span = Math.max(high - low, 0.0001);
  const scaleY = (value: number) =>
    padding + ((high - value) / span) * (height - padding * 2);
  const xFor = (index: number) => index * (barWidth + gap) + barWidth / 2;

  const indexFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return null;
    const ratio = (clientX - rect.left) / rect.width;
    return Math.min(candles.length - 1, Math.max(0, Math.floor(ratio * candles.length)));
  };

  // 桌機：滑鼠移動時即時跟著游標高亮對應的 K 棒；離開圖表就收起。
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    setActiveIndex(indexFromClientX(event.clientX));
  };

  const handlePointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    setActiveIndex(null);
  };

  // 手機：改成點擊切換，點同一根 K 棒再收起。
  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    const index = indexFromClientX(event.clientX);
    setActiveIndex((current) => (current === index ? null : index));
  };

  const cumulativeAverages = getCumulativeAverageCloses(candles);
  const averagePoints = candles
    .map((_, index) => `${xFor(index)},${scaleY(cumulativeAverages[index])}`)
    .join(" ");

  const active = activeIndex !== null ? candles[activeIndex] : null;

  return (
    <div
      className="candlestick-chart-wrap"
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerUp={handlePointerUp}
    >
      <svg
        className="candlestick-chart"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`${asset.code} 近 ${candles.length} 個交易日走勢，開盤 ${candles[0].open} 收盤 ${candles[candles.length - 1].close}`}
      >
        {candles.map((candle, index) => {
          const isUp = candle.close >= candle.open;
          const x = index * (barWidth + gap);
          const bodyTop = scaleY(Math.max(candle.open, candle.close));
          const bodyBottom = scaleY(Math.min(candle.open, candle.close));
          return (
            <g
              key={candle.date}
              className={isUp ? "is-up" : "is-down"}
              title={`${candle.date}｜開 ${candle.open}／高 ${candle.high}／低 ${candle.low}／收 ${candle.close}`}
            >
              <line
                x1={x + barWidth / 2}
                x2={x + barWidth / 2}
                y1={scaleY(candle.high)}
                y2={scaleY(candle.low)}
              />
              <rect
                x={x}
                y={bodyTop}
                width={barWidth}
                height={Math.max(bodyBottom - bodyTop, 1)}
              />
            </g>
          );
        })}
        <polyline
          className="candlestick-average-line"
          style={{ stroke: asset.accent }}
          points={averagePoints}
        />
        {active && (
          <g className="candlestick-crosshair" aria-hidden="true">
            <line x1={xFor(activeIndex!)} x2={xFor(activeIndex!)} y1={0} y2={height} />
            <line
              x1={0}
              x2={width}
              y1={scaleY(active.close)}
              y2={scaleY(active.close)}
            />
            <circle cx={xFor(activeIndex!)} cy={scaleY(active.close)} r={1.6} />
          </g>
        )}
      </svg>
      {active && (
        <div
          className="candle-tooltip"
          style={{
            left: `${(xFor(activeIndex!) / width) * 100}%`,
            transform:
              activeIndex! <= 1
                ? "translateX(0)"
                : activeIndex! >= candles.length - 2
                  ? "translateX(-100%)"
                  : "translateX(-50%)",
          }}
          aria-live="polite"
        >
          <span>{active.date.slice(5)}</span>
          <b>{decimal.format(active.close)}</b>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [budget, setBudget] = useState(200000);
  const [monthlyTarget, setMonthlyTarget] = useState(
    (200000 * getAverageYield(DEFAULT_ASSETS)) / 100 / 12,
  );
  const [linkDirection, setLinkDirection] = useState<"capital" | "income">(
    "capital",
  );
  const [unit, setUnit] = useState<1 | 1000>(1);
  const [assets, setAssets] = useState(DEFAULT_ASSETS);
  const [marketQuotes, setMarketQuotes] = useState<MarketQuote[]>([]);
  const [portfolioReady, setPortfolioReady] = useState(false);
  const [isAddingAsset, setIsAddingAsset] = useState(false);
  const [assetDraft, setAssetDraft] = useState<AssetDraft>(EMPTY_DRAFT);
  const [assetError, setAssetError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [marketStatus, setMarketStatus] = useState<"ready" | "live" | "fallback">(
    "ready",
  );
  const [updatedAt, setUpdatedAt] = useState("2026/08/07 14:30");
  const [marketStaleDays, setMarketStaleDays] = useState(0);
  const [tradeLog, setTradeLog] = useState<TradeRecord[]>([]);
  const [tradeLogReady, setTradeLogReady] = useState(false);
  const [tradeDraft, setTradeDraft] = useState<TradeDraft>(EMPTY_TRADE_DRAFT);
  const [cashflowView, setCashflowView] = useState<"budget" | "actual">("budget");
  const [tradeError, setTradeError] = useState("");
  const [syncKey, setSyncKey] = useState("");
  const [syncBinId, setSyncBinId] = useState("");
  const [syncReady, setSyncReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<"idle" | "uploading" | "downloading">(
    "idle",
  );
  const [syncMessage, setSyncMessage] = useState<
    { type: "success" | "error"; text: string } | null
  >(null);
  const previousAverageYield = useRef(getAverageYield(DEFAULT_ASSETS));

  const refreshMarket = useCallback(async (quiet = false) => {
    if (!quiet) setIsRefreshing(true);

    try {
      const response = await fetch(`./market-data.json?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Market data unavailable");

      const payload = (await response.json()) as {
        updatedAt?: string;
        quotes?: MarketQuote[];
      };
      if (!payload.quotes?.length) throw new Error("No quotes");

      setMarketQuotes(payload.quotes);

      setAssets((current) =>
        current.map((asset) => {
          const quote = payload.quotes?.find((item) => item.code === asset.code);
          if (!quote || !Number.isFinite(quote.price)) return asset;
          const hasFreshDividends = (quote.dividends?.length ?? 0) > 0;
          // 修復舊資料：如果這檔標的先前被鎖成「自訂」但其實從來沒有配息
          // 紀錄（典型狀況是透過下方「輸入其他股票」表單打代號加進來，
          // 而不是點常用 ETF 按鈕），現在既然抓到真的配息資料了，就把它
          // 改回「依歷史配息計算」，不要繼續卡在自訂估算。已經有配息紀錄
          // 又被手動改成自訂的標的（使用者真的想覆蓋的情況）不受影響。
          const shouldUnlockManualEstimate =
            asset.yieldMode === "manual" &&
            (asset.dividends?.length ?? 0) === 0 &&
            hasFreshDividends;
          return {
            ...asset,
            price: quote.price,
            previousPrice: quote.previousPrice ?? asset.previousPrice,
            dividends: hasFreshDividends ? quote.dividends : asset.dividends,
            candles: quote.candles?.length ? quote.candles : asset.candles,
            yieldMode: shouldUnlockManualEstimate
              ? "history"
              : (asset.yieldMode ?? (hasFreshDividends ? "history" : undefined)),
          };
        }),
      );
      setUpdatedAt(
        payload.updatedAt
          ? new Date(payload.updatedAt).toLocaleString("zh-TW", {
              hour12: false,
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "剛剛",
      );
      const parsedUpdatedAt = Date.parse(payload.updatedAt ?? "");
      setMarketStaleDays(
        Number.isFinite(parsedUpdatedAt)
          ? Math.floor((Date.now() - parsedUpdatedAt) / 86_400_000)
          : 0,
      );
      setMarketStatus("live");
    } catch {
      setMarketStatus("fallback");
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Asset[];
          if (
            Array.isArray(parsed) &&
            parsed.length > 0 &&
            parsed.every(
              (asset) =>
                typeof asset.code === "string" &&
                typeof asset.name === "string" &&
                Number.isFinite(asset.price) &&
                Number.isFinite(asset.yieldRate),
            )
          ) {
            const enriched = parsed.map(enrichStoredAsset);
            setAssets(enriched);
            setMonthlyTarget((200000 * getAverageYield(enriched)) / 100 / 12);
          }
        }
      } catch {
        window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
      }

      setPortfolioReady(true);
      void refreshMarket(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [refreshMarket]);

  useEffect(() => {
    if (!portfolioReady) return;
    window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(assets));
  }, [assets, portfolioReady]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(TRADE_LOG_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as unknown;
          if (isValidTradeRecordArray(parsed)) {
            setTradeLog(parsed);
          }
        }
      } catch {
        window.localStorage.removeItem(TRADE_LOG_STORAGE_KEY);
      }
      setTradeLogReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!tradeLogReady) return;
    window.localStorage.setItem(TRADE_LOG_STORAGE_KEY, JSON.stringify(tradeLog));
  }, [tradeLog, tradeLogReady]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(SYNC_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as { key?: string; binId?: string };
          if (typeof parsed.key === "string") setSyncKey(parsed.key);
          if (typeof parsed.binId === "string") setSyncBinId(parsed.binId);
        }
      } catch {
        window.localStorage.removeItem(SYNC_STORAGE_KEY);
      }
      setSyncReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!syncReady) return;
    window.localStorage.setItem(
      SYNC_STORAGE_KEY,
      JSON.stringify({ key: syncKey, binId: syncBinId }),
    );
  }, [syncKey, syncBinId, syncReady]);

  const portfolioAverageYield = useMemo(() => getAverageYield(assets), [assets]);

  useEffect(() => {
    if (!portfolioReady) return;
    if (Math.abs(previousAverageYield.current - portfolioAverageYield) < 0.0001) {
      return;
    }
    previousAverageYield.current = portfolioAverageYield;

    const timer = window.setTimeout(() => {
      if (linkDirection === "capital") {
        setMonthlyTarget((budget * portfolioAverageYield) / 100 / 12);
      } else {
        setBudget(
          portfolioAverageYield > 0
            ? (monthlyTarget * 12) / (portfolioAverageYield / 100)
            : 0,
        );
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [budget, linkDirection, monthlyTarget, portfolioAverageYield, portfolioReady]);

  const calculations = useMemo(() => {
    // 自行輸入張數／股數的標的優先扣掉預算；其餘標的再平均分配剩下的預算。
    const manualInvestedTotal = assets.reduce(
      (sum, asset) =>
        asset.manualShares != null ? sum + asset.manualShares * asset.price : sum,
      0,
    );
    const autoAssetCount = assets.filter((asset) => asset.manualShares == null).length;
    const remainingBudget = Math.max(budget - manualInvestedTotal, 0);
    const equalShare = autoAssetCount > 0 ? remainingBudget / autoAssetCount : 0;

    return assets.map((asset) => {
      const shares =
        asset.manualShares ??
        Math.floor(equalShare / (asset.price * unit)) * unit;
      const invested = shares * asset.price;
      const annualDividendPerShare = getAnnualDividendPerShare(asset);
      const annualDividend = shares * annualDividendPerShare;
      return {
        ...asset,
        shares,
        invested,
        annualDividend,
        annualDividendPerShare,
        estimatedYield: getEstimatedYield(asset),
      };
    });
  }, [assets, budget, unit]);

  const monthlyForecast = useMemo(
    () => getMonthlyCashflow(calculations),
    [calculations],
  );

  // 交易紀錄裡實際買進的股數，同一檔分多次買就加總起來。
  const tradeHoldings = useMemo(() => {
    const sharesByCode = new Map<string, number>();
    for (const record of tradeLog) {
      const shares = record.lots * 1000 + record.oddShares;
      if (shares <= 0) continue;
      sharesByCode.set(
        record.assetCode,
        (sharesByCode.get(record.assetCode) ?? 0) + shares,
      );
    }

    return [...sharesByCode].flatMap(([code, shares]) => {
      const asset =
        assets.find((item) => item.code === code) ??
        ASSET_CATALOG.find((item) => item.code === code);
      if (!asset) return [];
      return [
        { ...asset, shares, annualDividend: shares * getAnnualDividendPerShare(asset) },
      ];
    });
  }, [tradeLog, assets]);

  const actualMonthlyCashflow = useMemo(
    () => getMonthlyCashflow(tradeHoldings),
    [tradeHoldings],
  );

  const totals = useMemo(() => {
    const invested = calculations.reduce((sum, item) => sum + item.invested, 0);
    const annualDividend = calculations.reduce(
      (sum, item) => sum + item.annualDividend,
      0,
    );
    const averageYield = portfolioAverageYield;
    const requiredCapital =
      averageYield > 0 ? (monthlyTarget * 12) / (averageYield / 100) : 0;

    return {
      invested,
      remaining: Math.max(budget - invested, 0),
      annualDividend,
      monthlyDividend: annualDividend / 12,
      averageYield,
      requiredCapital,
      gap: Math.max(requiredCapital - budget, 0),
    };
  }, [budget, calculations, monthlyTarget, portfolioAverageYield]);

  const activeCashflow = useMemo(() => {
    if (cashflowView === "actual") {
      const annualTotal = tradeHoldings.reduce(
        (sum, item) => sum + item.annualDividend,
        0,
      );
      return {
        months: actualMonthlyCashflow,
        annualTotal,
        monthlyAverage: annualTotal / 12,
      };
    }
    return {
      months: monthlyForecast,
      annualTotal: totals.annualDividend,
      monthlyAverage: totals.monthlyDividend,
    };
  }, [
    actualMonthlyCashflow,
    cashflowView,
    monthlyForecast,
    totals.annualDividend,
    totals.monthlyDividend,
    tradeHoldings,
  ]);

  const syncForAssets = (nextAssets: Asset[]) => {
    const nextYield = getAverageYield(nextAssets);
    setAssets(nextAssets);
    if (linkDirection === "capital") {
      setMonthlyTarget((budget * nextYield) / 100 / 12);
    } else {
      setBudget(nextYield > 0 ? (monthlyTarget * 12) / (nextYield / 100) : 0);
    }
  };

  const updateBudget = (value: string) => {
    const nextBudget = parseNumericInput(value);
    setLinkDirection("capital");
    setBudget(nextBudget);
    setMonthlyTarget((nextBudget * portfolioAverageYield) / 100 / 12);
  };

  const updateMonthlyIncome = (value: string) => {
    const nextIncome = parseNumericInput(value);
    setLinkDirection("income");
    setMonthlyTarget(nextIncome);
    setBudget(
      portfolioAverageYield > 0
        ? (nextIncome * 12) / (portfolioAverageYield / 100)
        : 0,
    );
  };

  const updateAsset = (code: string, field: "price" | "yieldRate", value: string) => {
    const nextValue = parseNumericInput(value);
    const nextAssets = assets.map((asset) => {
      if (asset.code !== code) return asset;
      return field === "yieldRate"
        ? { ...asset, yieldRate: nextValue, yieldMode: "manual" as const }
        : { ...asset, price: nextValue };
    });
    syncForAssets(nextAssets);
  };

  const updateAssetShares = (
    code: string,
    currentShares: number,
    field: "lots" | "oddShares",
    value: string,
  ) => {
    const parsedValue = Math.max(0, Math.floor(parseNumericInput(value)));
    const currentLots = Math.floor(currentShares / 1000);
    const currentOddShares = currentShares % 1000;
    const nextShares =
      field === "lots"
        ? parsedValue * 1000 + currentOddShares
        : currentLots * 1000 + parsedValue;

    const nextAssets = assets.map((asset) =>
      asset.code === code ? { ...asset, manualShares: nextShares } : asset,
    );
    syncForAssets(nextAssets);
  };

  const addAsset = (asset: Asset) => {
    if (assets.some((item) => item.code === asset.code)) {
      setAssetError(`${asset.code} 已經在投資組合中`);
      return;
    }

    const quote = marketQuotes.find((item) => item.code === asset.code);
    syncForAssets([
      ...assets,
      {
        ...asset,
        price: quote?.price ?? asset.price,
        previousPrice: quote?.previousPrice ?? asset.previousPrice,
        dividends: quote?.dividends?.length
          ? quote.dividends
          : asset.dividends,
        candles: quote?.candles?.length ? quote.candles : asset.candles,
        yieldMode:
          asset.yieldMode ??
          (quote?.dividends?.length ? "history" : undefined),
      },
    ]);
    setAssetError("");
  };

  const removeAsset = (code: string) => {
    if (assets.length <= 1) return;
    syncForAssets(assets.filter((asset) => asset.code !== code));
  };

  // 選單沒動過時 state 是空字串，但畫面會顯示第一檔；送出時必須用畫面上看到的
  // 那一檔，否則使用者明明「選好了」卻被擋下，第一檔更是怎麼點都選不到。
  const tradeAssetCode = assets.some((asset) => asset.code === tradeDraft.assetCode)
    ? tradeDraft.assetCode
    : (assets[0]?.code ?? "");

  const updateTradeDraft = (field: keyof TradeDraft, value: string) => {
    setTradeDraft((current) => ({ ...current, [field]: value }));
    setTradeError("");
  };

  const addTradeRecord = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const lots = Math.max(0, Math.floor(parseNumericInput(tradeDraft.lots)));
    const oddShares = Math.max(0, Math.floor(parseNumericInput(tradeDraft.oddShares)));
    const totalCost = parseNumericInput(tradeDraft.totalCost);
    const totalShares = lots * 1000 + oddShares;

    const problem = !tradeAssetCode
      ? "請先在上方投資組合加入至少一檔標的"
      : !tradeDraft.date
        ? "請選擇買進日期"
        : totalShares <= 0
          ? "請輸入張數或股數"
          : totalCost <= 0
            ? "請輸入總成本"
            : "";
    if (problem) {
      setTradeError(problem);
      return;
    }

    setTradeLog((current) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        assetCode: tradeAssetCode,
        date: tradeDraft.date,
        lots,
        oddShares,
        totalCost,
      },
      ...current,
    ]);
    setTradeDraft((current) => ({ ...current, lots: "", oddShares: "", totalCost: "" }));
    setTradeError("");
  };

  const removeTradeRecord = (id: string) => {
    setTradeLog((current) => current.filter((record) => record.id !== id));
  };

  const todayIsoDay = getTodayIsoDay();
  // 正常週末加連假頂多停四、五天；超過 7 天代表排程沒在跑（例如被 GitHub 停用），
  // 要讓使用者看得出來，不能繼續亮綠燈。
  const marketIsStale = marketStaleDays >= 7;

  const uploadTradeLog = async () => {
    const key = syncKey.trim();
    const binId = syncBinId.trim();
    if (!key) {
      setSyncMessage({ type: "error", text: "請先貼上 Master Key" });
      return;
    }

    setSyncStatus("uploading");
    setSyncMessage(null);
    try {
      if (binId) {
        const response = await fetch(`${JSONBIN_BASE_URL}/${binId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", "X-Master-Key": key },
          body: JSON.stringify(tradeLog),
        });
        if (!response.ok) {
          throw new Error(
            response.status === 401 || response.status === 403
              ? "上傳失敗，請確認 Master Key 是否正確"
              : response.status === 404
                ? "上傳失敗，找不到這個 Bin ID"
                : `上傳失敗（HTTP ${response.status}）`,
          );
        }
        setSyncMessage({ type: "success", text: "已上傳到雲端空間" });
      } else {
        const response = await fetch(JSONBIN_BASE_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Master-Key": key,
            "X-Bin-Name": "peipeikan-trade-log",
          },
          body: JSON.stringify(tradeLog),
        });
        if (!response.ok) {
          throw new Error(
            response.status === 401 || response.status === 403
              ? "建立雲端空間失敗，請確認 Master Key 是否正確"
              : `建立雲端空間失敗（HTTP ${response.status}）`,
          );
        }
        const payload = (await response.json()) as { metadata?: { id?: string } };
        const newBinId = payload.metadata?.id;
        if (!newBinId) throw new Error("沒有取得 Bin ID，請稍後再試");
        setSyncBinId(newBinId);
        setSyncMessage({
          type: "success",
          text: `已建立雲端空間並上傳，Bin ID：${newBinId}`,
        });
      }
    } catch (error) {
      setSyncMessage({
        type: "error",
        text: error instanceof Error ? error.message : "上傳失敗，請稍後再試",
      });
    } finally {
      setSyncStatus("idle");
    }
  };

  const downloadTradeLog = async () => {
    const key = syncKey.trim();
    const binId = syncBinId.trim();
    if (!key || !binId) {
      setSyncMessage({ type: "error", text: "請先填寫 Master Key 與 Bin ID" });
      return;
    }
    if (
      tradeLog.length > 0 &&
      !window.confirm("下載會覆蓋這台裝置目前的交易紀錄，確定要繼續嗎？")
    ) {
      return;
    }

    setSyncStatus("downloading");
    setSyncMessage(null);
    try {
      const response = await fetch(`${JSONBIN_BASE_URL}/${binId}/latest`, {
        headers: { "X-Master-Key": key },
      });
      if (!response.ok) {
        throw new Error(
          response.status === 401 || response.status === 403
            ? "下載失敗，請確認 Master Key 是否正確"
            : response.status === 404
              ? "下載失敗，找不到這個 Bin ID"
              : `下載失敗（HTTP ${response.status}）`,
        );
      }
      const payload = (await response.json()) as { record?: unknown };
      if (!isValidTradeRecordArray(payload.record)) {
        throw new Error("雲端資料格式不正確");
      }
      setTradeLog(payload.record);
      setSyncMessage({ type: "success", text: "已從雲端下載並覆蓋本機紀錄" });
    } catch (error) {
      setSyncMessage({
        type: "error",
        text: error instanceof Error ? error.message : "下載失敗，請稍後再試",
      });
    } finally {
      setSyncStatus("idle");
    }
  };

  const updateDraftCode = (value: string) => {
    const code = value.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 10);
    const preset = ASSET_CATALOG.find((asset) => asset.code === code);
    setAssetDraft((current) =>
      preset
        ? {
            code,
            market: preset.market,
            name: preset.name,
            price: String(preset.price),
            yieldRate: String(preset.yieldRate),
          }
        : { ...current, code },
    );
    setAssetError("");
  };

  const submitCustomAsset = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = assetDraft.code.trim().toUpperCase();
    const name = assetDraft.name.trim();
    const price = parseNumericInput(assetDraft.price);
    const yieldRate = parseNumericInput(assetDraft.yieldRate);

    if (!code || !name || price <= 0) {
      setAssetError("請填寫代號、名稱與大於 0 的參考價");
      return;
    }

    // 如果輸入的代號其實是常用清單裡就有的標的（例如直接打「00919」而不是
    // 點上面的按鈕），改用目錄裡的資料加入，才能沿用真正的配息歷史與
    // K 線，不然會被鎖死成「自訂估算」，往後配息資料更新也救不回來。
    const catalogAsset = ASSET_CATALOG.find((asset) => asset.code === code);
    addAsset(
      catalogAsset ?? {
        code,
        market: assetDraft.market,
        name,
        price,
        previousPrice: price,
        yieldRate,
        yieldMode: "manual",
        dividends: [],
        candles: [],
        accent: ACCENT_COLORS[assets.length % ACCENT_COLORS.length],
      },
    );
    if (!assets.some((asset) => asset.code === code)) {
      setAssetDraft(EMPTY_DRAFT);
    }
  };

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="配配看首頁">
          <span className="brand-mark" aria-hidden="true">
            配
          </span>
          <span>配配看</span>
        </a>
        <div className="market-pill" title={`行情更新：${updatedAt}`}>
          <span
            className={`status-dot ${marketStatus === "fallback" || marketIsStale ? "is-muted" : ""}`}
          />
          {marketStatus === "fallback"
            ? "使用預設行情"
            : marketIsStale
              ? `行情 ${updatedAt}（已 ${marketStaleDays} 天未更新）`
              : `行情 ${updatedAt}`}
        </div>
      </header>

      <section className="target-section" id="top" aria-labelledby="target-title">
        <div className="target-copy">
          <p className="step-label">01 ／ 雙向換算</p>
          <h2 id="target-title">投入本金 ⇄ 每月月領</h2>
          <p>
            兩邊都可以輸入。改總投入會算出平均每月現金流；改每月月領則會反推總投入，並依目前 {assets.length} 檔最近四次配息推估。
          </p>

          <label className="target-input">
            <span>總投入金額</span>
            <div>
              <b>NT$</b>
              <input
                aria-label="雙向換算總投入金額"
                inputMode="numeric"
                value={number.format(budget)}
                onChange={(event) => updateBudget(event.target.value)}
              />
              <em>本金</em>
            </div>
            <small className={linkDirection === "capital" ? "active-link-side" : ""}>
              {linkDirection === "capital" ? "你最後輸入這一側" : "由月領金額反推"}
            </small>
          </label>
        </div>

        <div className="target-result">
          <div className="link-direction-mark" aria-hidden="true">⇄</div>
          <label className="monthly-income-input">
            <span>每月月領金額</span>
            <div>
              <b>NT$</b>
              <input
                aria-label="雙向換算每月月領金額"
                inputMode="numeric"
                value={number.format(monthlyTarget)}
                onChange={(event) => updateMonthlyIncome(event.target.value)}
              />
              <em>／ 月</em>
            </div>
            <small className={linkDirection === "income" ? "active-link-side" : ""}>
              {linkDirection === "income" ? "你最後輸入這一側" : "由總投入金額換算"}
            </small>
          </label>
          <div className="target-meta">
            <div>
              <span>預估年現金流</span>
              <b>{money.format(monthlyTarget * 12)}</b>
            </div>
            <div>
              <span>組合平均殖利率</span>
              <b>{portfolioAverageYield.toFixed(2)}%</b>
            </div>
          </div>
          <p className="link-calculation-note">
            算式：所選標的近四次配息換算殖利率的平均。實際配息仍以各基金公告為準。
          </p>
        </div>
      </section>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">TAIWAN ETF ALLOCATOR</p>
          <h1>
            把每一筆預算，
            <span>配成看得懂的現金流。</span>
          </h1>
          <p className="hero-description">
            輸入預算，自由增減投資標的並平均配置；也能從每月想領的金額，反推需要準備的本金。
          </p>
        </div>

        <div className="income-card" aria-label="預估每月現金流">
          <div className="income-card-top">
            <span>平均每月現金流</span>
            <span className="trend-chip">平均殖利率 {totals.averageYield.toFixed(1)}%</span>
          </div>
          <strong>{money.format(totals.monthlyDividend)}</strong>
          <p>全部標的近四次配息預估總額加總，再除以 12 個月。</p>
          <div className="mini-bars" aria-hidden="true">
            {calculations.map((asset) => (
              <span
                key={asset.code}
                style={{
                  height: `${Math.max(22, (asset.annualDividend / Math.max(...calculations.map((item) => item.annualDividend), 1)) * 100)}%`,
                  background: asset.accent,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="planner-card" aria-labelledby="allocation-title">
        <div className="section-heading">
          <div>
            <p className="step-label">02 ／ 預算配置</p>
            <h2 id="allocation-title">這筆錢，可以怎麼買？</h2>
          </div>
          <button
            className="refresh-button"
            type="button"
            onClick={() => refreshMarket()}
            disabled={isRefreshing}
          >
            <span className={isRefreshing ? "is-spinning" : ""}>↻</span>
            {isRefreshing ? "更新中" : "更新行情"}
          </button>
        </div>

        <div className="control-grid">
          <label className="field-card budget-field">
            <span>可投入預算</span>
            <div className="currency-input">
              <b>NT$</b>
              <input
                aria-label="可投入預算"
                inputMode="numeric"
                value={number.format(budget)}
                onChange={(event) => updateBudget(event.target.value)}
              />
            </div>
          </label>
          <div className="field-card">
            <span>買進單位</span>
            <div className="segmented" role="group" aria-label="買進單位">
              <button
                type="button"
                className={unit === 1 ? "active" : ""}
                onClick={() => setUnit(1)}
              >
                零股
                <small>1 股</small>
              </button>
              <button
                type="button"
                className={unit === 1000 ? "active" : ""}
                onClick={() => setUnit(1000)}
              >
                整張
                <small>1,000 股</small>
              </button>
            </div>
          </div>
          <div className="field-card summary-field">
            <span>本次實際投入</span>
            <strong>{money.format(totals.invested)}</strong>
            <small>預留現金 {money.format(totals.remaining)}</small>
          </div>
        </div>

        <div className="allocation-list">
          <div className="allocation-header" aria-hidden="true">
            <span>投資標的</span>
            <span>即時參考價</span>
            <span>股數（張／股）</span>
            <span>投入金額</span>
            <span>平均月息</span>
          </div>
          {calculations.map((asset) => {
            const priceChange = asset.price - asset.previousPrice;
            const lots = Math.floor(asset.shares / 1000);
            const oddShares = asset.shares % 1000;
            return (
              <article className="allocation-row" key={asset.code}>
                <div className="asset-name">
                  <span className="asset-swatch" style={{ background: asset.accent }} />
                  <div>
                    <strong>{asset.code}</strong>
                    <small>{asset.name}</small>
                  </div>
                  <button
                    className="remove-asset-button"
                    type="button"
                    onClick={() => removeAsset(asset.code)}
                    disabled={assets.length === 1}
                    aria-label={`移除 ${asset.code}`}
                    title={assets.length === 1 ? "至少保留一檔標的" : `移除 ${asset.code}`}
                  >
                    移除
                  </button>
                </div>
                <label className="editable-value price-value">
                  <span className="mobile-label">參考價</span>
                  <div>
                    <span>NT$</span>
                    <input
                      aria-label={`${asset.code} 參考價`}
                      inputMode="decimal"
                      value={asset.price}
                      onChange={(event) =>
                        updateAsset(asset.code, "price", event.target.value)
                      }
                    />
                  </div>
                  <small className={priceChange >= 0 ? "up" : "down"}>
                    {priceChange >= 0 ? "+" : ""}
                    {priceChange.toFixed(2)}
                  </small>
                  <CandlestickChart asset={asset} />
                </label>
                <div className="row-metric shares-field">
                  <span className="mobile-label">股數（張／股）</span>
                  <div className="shares-inputs">
                    <label>
                      <input
                        aria-label={`${asset.code} 張數`}
                        inputMode="numeric"
                        value={lots}
                        onChange={(event) =>
                          updateAssetShares(asset.code, asset.shares, "lots", event.target.value)
                        }
                      />
                      <span>張</span>
                    </label>
                    <label>
                      <input
                        aria-label={`${asset.code} 股數`}
                        inputMode="numeric"
                        value={oddShares}
                        onChange={(event) =>
                          updateAssetShares(
                            asset.code,
                            asset.shares,
                            "oddShares",
                            event.target.value,
                          )
                        }
                      />
                      <span>股</span>
                    </label>
                  </div>
                  <small>
                    {asset.manualShares != null ? "自訂" : "依預算平均"}共 {number.format(asset.shares)} 股
                  </small>
                </div>
                <div className="row-metric">
                  <span className="mobile-label">投入金額</span>
                  <strong>{money.format(asset.invested)}</strong>
                </div>
                <div className="row-metric dividend-metric">
                  <span className="mobile-label">平均月息</span>
                  <strong>{money.format(asset.annualDividend / 12)}</strong>
                  <small>
                    {asset.yieldMode === "manual" ? "自訂" : "近四次"}殖利率 {asset.estimatedYield.toFixed(1)}%
                  </small>
                </div>
              </article>
            );
          })}
        </div>

        <div className="portfolio-actions">
          <div>
            <strong>目前 {assets.length} 檔</strong>
            <span>預算會平均分成 {assets.length} 份</span>
          </div>
          <button
            className="add-asset-button"
            type="button"
            onClick={() => {
              setIsAddingAsset((current) => !current);
              setAssetError("");
            }}
            aria-expanded={isAddingAsset}
          >
            <span aria-hidden="true">＋</span>
            {isAddingAsset ? "收起新增區" : "新增投資標的"}
          </button>
        </div>

        {isAddingAsset && (
          <div className="asset-builder">
            <div className="asset-builder-heading">
              <div>
                <span>快速加入</span>
                <h3>選一檔常用 ETF</h3>
              </div>
              <button
                type="button"
                onClick={() => syncForAssets(DEFAULT_ASSETS)}
                className="reset-assets-button"
              >
                恢復預設四檔
              </button>
            </div>

            <div className="suggested-assets">
              {SUGGESTED_ASSETS.map((asset) => {
                const isSelected = assets.some((item) => item.code === asset.code);
                return (
                  <button
                    type="button"
                    key={asset.code}
                    disabled={isSelected}
                    onClick={() => addAsset(asset)}
                  >
                    <i style={{ background: asset.accent }} />
                    <span>
                      <strong>{asset.code}</strong>
                      <small>{asset.name}</small>
                    </span>
                    <b>{isSelected ? "已加入" : "＋"}</b>
                  </button>
                );
              })}
            </div>

            <div className="custom-asset-title">
              <span>或輸入其他股票／ETF</span>
              <small>自訂標的請自行填寫參考價；常用 ETF 會隨網站行情更新。</small>
            </div>
            <form className="custom-asset-form" onSubmit={submitCustomAsset}>
              <label>
                <span>代號</span>
                <input
                  value={assetDraft.code}
                  onChange={(event) => updateDraftCode(event.target.value)}
                  placeholder="例如 2330"
                  aria-label="新增標的代號"
                />
              </label>
              <label className="asset-name-input">
                <span>名稱</span>
                <input
                  value={assetDraft.name}
                  onChange={(event) =>
                    setAssetDraft((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="例如 台積電"
                  aria-label="新增標的名稱"
                />
              </label>
              <label>
                <span>市場</span>
                <select
                  value={assetDraft.market}
                  onChange={(event) =>
                    setAssetDraft((current) => ({
                      ...current,
                      market: event.target.value as "tse" | "otc",
                    }))
                  }
                  aria-label="新增標的市場"
                >
                  <option value="tse">上市</option>
                  <option value="otc">上櫃</option>
                </select>
              </label>
              <label>
                <span>參考價</span>
                <input
                  inputMode="decimal"
                  value={assetDraft.price}
                  onChange={(event) =>
                    setAssetDraft((current) => ({
                      ...current,
                      price: event.target.value,
                    }))
                  }
                  placeholder="0.00"
                  aria-label="新增標的參考價"
                />
              </label>
              <label>
                <span>預估殖利率</span>
                <div className="percent-input">
                  <input
                    inputMode="decimal"
                    value={assetDraft.yieldRate}
                    onChange={(event) =>
                      setAssetDraft((current) => ({
                        ...current,
                        yieldRate: event.target.value,
                      }))
                    }
                    placeholder="0.0"
                    aria-label="新增標的預估殖利率"
                  />
                  <b>%</b>
                </div>
              </label>
              <button className="submit-asset-button" type="submit">
                加入組合
              </button>
            </form>
            {assetError && <p className="asset-error" role="alert">{assetError}</p>}
          </div>
        )}
      </section>

      <section className="trade-log-card" aria-labelledby="trade-log-title">
        <div className="section-heading">
          <div>
            <p className="step-label">紀錄</p>
            <h2 id="trade-log-title">你的交易紀錄</h2>
            <p>
              記下實際買進的日期、張數與總成本，自動幫你算目前市值、未實現損益、已領股息與總報酬率。已除息但還沒發放的配息會單獨列出來，並一起算進報酬率。資料只存在你這個瀏覽器裡，不會上傳到任何地方。
            </p>
          </div>
        </div>

        <form className="trade-log-form" onSubmit={addTradeRecord}>
          <label>
            <span>標的</span>
            <select
              value={tradeAssetCode}
              onChange={(event) => updateTradeDraft("assetCode", event.target.value)}
              aria-label="交易紀錄標的"
            >
              {assets.map((asset) => (
                <option key={asset.code} value={asset.code}>
                  {asset.code} {asset.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>買進日期</span>
            <input
              type="date"
              value={tradeDraft.date}
              onChange={(event) => updateTradeDraft("date", event.target.value)}
              aria-label="交易紀錄買進日期"
            />
          </label>
          <label>
            <span>張</span>
            <input
              inputMode="numeric"
              value={tradeDraft.lots}
              onChange={(event) => updateTradeDraft("lots", event.target.value)}
              placeholder="0"
              aria-label="交易紀錄張數"
            />
          </label>
          <label>
            <span>股</span>
            <input
              inputMode="numeric"
              value={tradeDraft.oddShares}
              onChange={(event) => updateTradeDraft("oddShares", event.target.value)}
              placeholder="0"
              aria-label="交易紀錄股數"
            />
          </label>
          <label className="trade-log-cost-input">
            <span>總成本</span>
            <div className="currency-input">
              <b>NT$</b>
              <input
                inputMode="numeric"
                value={tradeDraft.totalCost}
                onChange={(event) => updateTradeDraft("totalCost", event.target.value)}
                placeholder="0"
                aria-label="交易紀錄總成本"
              />
            </div>
          </label>
          <button className="submit-asset-button" type="submit">
            新增紀錄
          </button>
        </form>
        {tradeError && <p className="asset-error" role="alert">{tradeError}</p>}

        {tradeLog.length > 0 ? (
          <div className="trade-log-list">
            <div className="trade-log-header" aria-hidden="true">
              <span>標的</span>
              <span>買進日期</span>
              <span>股數</span>
              <span>總成本</span>
              <span>目前市值</span>
              <span>未實現損益</span>
              <span>實現損益（已領股息）</span>
              <span>已除息待發放</span>
              <span>報酬率</span>
            </div>
            {tradeLog.map((record) => {
              const asset =
                assets.find((item) => item.code === record.assetCode) ??
                ASSET_CATALOG.find((item) => item.code === record.assetCode);
              const totalShares = record.lots * 1000 + record.oddShares;
              const currentValue = asset ? totalShares * asset.price : null;
              const unrealizedPnl =
                currentValue != null ? currentValue - record.totalCost : null;
              const dividendPerShare = getDividendPerShare(
                asset?.dividends ?? [],
                record.date,
                todayIsoDay,
              );
              const realizedPnl = dividendPerShare.received * totalShares;
              const pendingDividend = dividendPerShare.pending * totalShares;
              // 除息當天股價就扣掉配息了，錢卻要三四週後才入帳。待發放的部分一起
              // 算進報酬率，這段空窗期才不會憑空少一截。
              const returnPct =
                unrealizedPnl != null && record.totalCost > 0
                  ? ((unrealizedPnl + realizedPnl + pendingDividend) /
                      record.totalCost) *
                    100
                  : null;

              return (
                <article className="trade-log-row" key={record.id}>
                  <div className="trade-log-asset asset-name">
                    <span
                      className="asset-swatch"
                      style={{ background: asset?.accent ?? "#c8c9c1" }}
                    />
                    <div>
                      <strong>{record.assetCode}</strong>
                      <small>{asset?.name ?? "已移除的標的"}</small>
                    </div>
                    <button
                      className="remove-asset-button"
                      type="button"
                      onClick={() => removeTradeRecord(record.id)}
                      aria-label={`刪除 ${record.date} 的 ${record.assetCode} 交易紀錄`}
                    >
                      刪除
                    </button>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">買進日期</span>
                    <strong>{record.date}</strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">股數</span>
                    <strong>
                      {record.lots > 0 && `${number.format(record.lots)} 張`}
                      {record.lots > 0 && record.oddShares > 0 && " "}
                      {record.oddShares > 0 && `${number.format(record.oddShares)} 股`}
                      {totalShares === 0 && "0 股"}
                    </strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">總成本</span>
                    <strong>{money.format(record.totalCost)}</strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">目前市值</span>
                    <strong>{currentValue != null ? money.format(currentValue) : "—"}</strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">未實現損益</span>
                    <strong className={unrealizedPnl != null && unrealizedPnl >= 0 ? "up" : "down"}>
                      {unrealizedPnl != null
                        ? `${unrealizedPnl >= 0 ? "+" : ""}${money.format(unrealizedPnl)}`
                        : "—"}
                    </strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">實現損益（已領股息）</span>
                    <strong className={realizedPnl > 0 ? "up" : undefined}>
                      {`+${money.format(realizedPnl)}`}
                    </strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">已除息待發放</span>
                    <strong className={pendingDividend > 0 ? "pending" : undefined}>
                      {`+${money.format(pendingDividend)}`}
                    </strong>
                  </div>
                  <div className="row-metric">
                    <span className="mobile-label">報酬率</span>
                    <strong className={returnPct != null && returnPct >= 0 ? "up" : "down"}>
                      {returnPct != null
                        ? `${returnPct >= 0 ? "+" : ""}${returnPct.toFixed(1)}%`
                        : "—"}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="trade-log-empty">還沒有交易紀錄，新增第一筆看看目前報酬率。</p>
        )}

        <div className="sync-panel">
          <div className="sync-panel-heading">
            <h3>雲端同步（選用）</h3>
            <p>
              1. 到{" "}
              <a href="https://jsonbin.io" target="_blank" rel="noreferrer">
                jsonbin.io
              </a>{" "}
              免費註冊，進入 API Keys 頁面複製 Master Key，貼在下面。
              <br />
              2. 按「上傳」會自動建立雲端空間並產生 Bin ID。
              <br />
              3. 把 Master Key 和 Bin ID 傳給對方，兩邊填入相同的資訊就能互相上傳、下載。
            </p>
            <p className="sync-warning">
              注意：這組 Master Key 能存取你 jsonbin.io 帳號底下所有的雲端空間，不是只有這筆交易紀錄，請不要分享給不信任的人；建議到 jsonbin.io 另外建立僅限這個
              Bin 的 Access Key 取代 Master Key。Key 與 Bin ID 會存在這台裝置的瀏覽器裡。
            </p>
          </div>
          <div className="sync-fields">
            <label>
              <span>Master Key</span>
              <input
                type="password"
                value={syncKey}
                onChange={(event) => setSyncKey(event.target.value)}
                placeholder="貼上你的 jsonbin.io Master Key"
                aria-label="雲端同步 Master Key"
              />
            </label>
            <label>
              <span>Bin ID</span>
              <input
                value={syncBinId}
                onChange={(event) => setSyncBinId(event.target.value)}
                placeholder="上傳後自動產生，或貼上對方給你的 Bin ID"
                aria-label="雲端同步 Bin ID"
              />
            </label>
          </div>
          <div className="sync-actions">
            <button
              type="button"
              className="submit-asset-button"
              onClick={() => void uploadTradeLog()}
              disabled={syncStatus !== "idle"}
            >
              {syncStatus === "uploading" ? "上傳中…" : "上傳"}
            </button>
            <button
              type="button"
              className="submit-asset-button sync-download-button"
              onClick={() => void downloadTradeLog()}
              disabled={syncStatus !== "idle"}
            >
              {syncStatus === "downloading" ? "下載中…" : "下載"}
            </button>
          </div>
          {syncMessage && (
            <p
              className={
                syncMessage.type === "error" ? "asset-error" : "sync-message-success"
              }
              role={syncMessage.type === "error" ? "alert" : "status"}
            >
              {syncMessage.text}
            </p>
          )}
        </div>
      </section>

      <section className="dividend-section" aria-labelledby="dividend-history-title">
        <div className="section-heading dividend-heading">
          <div>
            <p className="step-label">03 ／ 配息現金流</p>
            <h2 id="dividend-history-title">最近四次配息，拆成每個月看</h2>
          </div>
          <p>
            平均月現金流＝全部所選標的近四次預估配息加總 ÷ 12；月曆則依歷史發放月份列出可能入帳金額。
          </p>
        </div>

        <div className="dividend-history-grid">
          {calculations.map((asset) => {
            const records = getRecentDividends(asset);
            const recentDividendTotal = records.reduce(
              (sum, dividend) => sum + dividend.amount,
              0,
            );
            return (
              <article className="dividend-history-card" key={asset.code}>
                <div className="dividend-card-title">
                  <span className="asset-swatch" style={{ background: asset.accent }} />
                  <div>
                    <strong>{asset.code}</strong>
                    <small>{asset.name}</small>
                  </div>
                  <b>
                    {asset.yieldMode === "manual" || records.length === 0
                      ? "自訂估算"
                      : "近四次"}
                  </b>
                </div>

                {records.length > 0 ? (
                  <div className="dividend-records">
                    {records.map((dividend) => (
                      <div key={`${asset.code}-${dividend.paymentDate}`}>
                        <span>{dividend.paymentDate}</span>
                        <strong>每股 {decimal.format(dividend.amount)} 元</strong>
                        <small>
                          依 {number.format(asset.shares)} 股約 {money.format(asset.shares * dividend.amount)}
                        </small>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-dividend-history">
                    尚無官方配息紀錄，暫以你設定的 {asset.yieldRate.toFixed(2)}% 殖利率平均估算。
                  </p>
                )}

                <div className="dividend-card-total">
                  <span>近四次合計／每股</span>
                  <b>
                    {decimal.format(
                      records.length > 0
                        ? recentDividendTotal
                        : asset.annualDividendPerShare,
                    )} 元
                  </b>
                  <span>
                    {records.length > 0
                      ? `依發放間隔推估每年 ${getDividendFrequency(asset)} 次，`
                      : "依自訂殖利率，"}
                    平均每月約 {money.format(asset.annualDividend / 12)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="cashflow-calendar">
          <div className="cashflow-tabs" role="tablist" aria-label="入帳分布依據">
            <button
              type="button"
              role="tab"
              id="cashflow-tab-budget"
              aria-selected={cashflowView === "budget"}
              aria-controls="cashflow-panel"
              className={cashflowView === "budget" ? "is-active" : ""}
              onClick={() => setCashflowView("budget")}
            >
              依預算配置
            </button>
            <button
              type="button"
              role="tab"
              id="cashflow-tab-actual"
              aria-selected={cashflowView === "actual"}
              aria-controls="cashflow-panel"
              className={cashflowView === "actual" ? "is-active" : ""}
              onClick={() => setCashflowView("actual")}
            >
              依實際持股
            </button>
          </div>
          <div
            id="cashflow-panel"
            role="tabpanel"
            aria-labelledby={`cashflow-tab-${cashflowView}`}
          >
            <div className="cashflow-calendar-heading">
              <div>
                <span>12 個月預估入帳分布</span>
                <strong>
                  {cashflowView === "budget"
                    ? "各月金額是當月可能配息標的的加總"
                    : "依你在「你的交易紀錄」裡登記的股數計算"}
                </strong>
              </div>
              <div>
                <span>全年預估</span>
                <strong>{money.format(activeCashflow.annualTotal)}</strong>
                <small>平均每月 {money.format(activeCashflow.monthlyAverage)}</small>
              </div>
            </div>
            {cashflowView === "actual" && tradeHoldings.length === 0 ? (
              <p className="cashflow-empty">
                還沒有交易紀錄。到下方「你的交易紀錄」登記買進的張數與股數，這裡就會依實際持股算出每個月可以領多少。
              </p>
            ) : (
              <div className="cashflow-month-grid">
                {activeCashflow.months.map((month) => (
                  <article
                    className={month.amount > 0 ? "has-cashflow" : ""}
                    key={month.label}
                  >
                    <span>{month.label}</span>
                    <strong>{money.format(month.amount)}</strong>
                    <div aria-label={`${month.label}配息標的`}>
                      {month.contributors.length > 0
                        ? month.contributors.map((item) => (
                            <small key={item.code} style={{ borderColor: item.accent }}>
                              {item.code}
                            </small>
                          ))
                        : <small>—</small>}
                    </div>
                  </article>
                ))}
              </div>
            )}
            <p className="cashflow-formula-note">
              {cashflowView === "budget"
                ? "例如只保留 0056、00713、00878 三檔時，上方「平均每月現金流」就是三檔全年預估配息合計後除以 12，不是再把三檔月息除以 3。"
                : "依歷史配息金額與發放月份推估，實際配息仍以各家公告為準；同一檔分多次買進會先加總股數再計算。"}
            </p>
          </div>
        </div>
      </section>

      <section className="assumptions-card" aria-labelledby="assumptions-title">
        <div>
          <p className="step-label">04 ／ 估算條件</p>
          <h2 id="assumptions-title">也可以改用自訂殖利率</h2>
          <p>有近四次配息的標的會優先依歷史金額計算；修改欄位後，該檔會改用你的自訂殖利率。</p>
        </div>
        <div className="yield-grid">
          {assets.map((asset) => (
            <label className="yield-field" key={asset.code}>
              <span>
                <i style={{ background: asset.accent }} />
                {asset.code}
              </span>
              <div>
                <input
                  aria-label={`${asset.code} 預估年殖利率`}
                  inputMode="decimal"
                  value={
                    asset.yieldMode === "manual"
                      ? asset.yieldRate
                      : getEstimatedYield(asset).toFixed(2)
                  }
                  onChange={(event) =>
                    updateAsset(asset.code, "yieldRate", event.target.value)
                  }
                />
                <b>%</b>
              </div>
            </label>
          ))}
        </div>
      </section>

      <footer>
        <div>
          <span className="brand-mark small" aria-hidden="true">
            配
          </span>
          <p>
            行情來源：臺灣證券交易所／證券櫃檯買賣中心公開資訊。價格可能延遲，實際成交價與配息以官方公告為準。
          </p>
        </div>
        <p>本工具僅供試算，不構成投資建議。</p>
      </footer>
    </main>
  );
}
