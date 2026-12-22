// Market watchlist: free Yahoo Finance quotes (no account, no key). Prices come only from the API, never made up.
// Look: "Badge board" — each stock is led by a round monogram badge in its own color; index rows get a chart badge.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, design: "rounded", lineGap: 3, padding: 4, ...FULL } }; };
const S = system({ ground: P("#E0C8FE", "#2E1C41"), well: P("#D5B2FF", "#3F2956"), ink: P("#261736", "#F5EEFF"), gray: P("#261736BF", "#F5EEFFB8"),
  accent: P("#5D258B", "#D7B6FF"), muted: P("#261736B8", "#F5EEFF9E") });
const { t, second, root, well, accent, ground, gray, muted, ink } = S;
const UP = P("#0E5A32", "#4FE08F"), DOWN = P("#8F1328", "#FF7F89"), AMBER = P("#7A4200", "#FFC46B"), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const API = "https://query1.finance.yahoo.com";
const OVERVIEW = [["^GSPC", "S&P 500"], ["^IXIC", "Nasdaq"], ["ANT", "Anthropic"], ["NVDA", "NVIDIA"]];
const START = ["AAPL", "MSFT", "AMZN", "GOOGL", "TSLA", "SPY", "QQQ"], MAX = 16;
// Popular stocks and ETFs to add (names only, no prices).
const CATALOG = [["SPY", "S&P 500 ETF"], ["QQQ", "Nasdaq 100"], ["VOO", "Vanguard 500"], ["VTI", "Total Market"], ["DIA", "Dow Jones ETF"], ["IWM", "Russell 2000"],
  ["AAPL", "Apple"], ["MSFT", "Microsoft"], ["AMZN", "Amazon"], ["GOOGL", "Alphabet"], ["META", "Meta"], ["TSLA", "Tesla"], ["AVGO", "Broadcom"], ["AMD", "AMD"],
  ["TSM", "TSMC"], ["NFLX", "Netflix"], ["PLTR", "Palantir"], ["JPM", "JPMorgan"], ["V", "Visa"], ["BRK-B", "Berkshire"], ["COST", "Costco"], ["ANT", "Anthropic"], ["NVDA", "NVIDIA"]];

const FMT = new Map(), nf = (locale, o) => { const k = locale + JSON.stringify(o); if (!FMT.has(k)) FMT.set(k, new Intl.NumberFormat(locale, o)); return FMT.get(k); };
const TF = new Map(), tf = (ctx) => { const k = ctx.locale + ctx.timeZone + ctx.units?.hours; if (!TF.has(k)) TF.set(k, new Intl.DateTimeFormat(ctx.locale, { hour: "numeric", minute: "2-digit", timeZone: ctx.timeZone, hour12: ctx.units?.hours === 12 ? true : ctx.units?.hours === 24 ? false : undefined })); return TF.get(k); };
const isIndex = q => q.s.startsWith("^");
const digits = v => (Math.abs(v) < 1 ? 4 : 2);
const price = (q, locale) => isIndex(q) ? nf(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(q.p)
  : nf(locale, { style: "currency", currency: q.cur || "USD", minimumFractionDigits: digits(q.p), maximumFractionDigits: digits(q.p) }).format(q.p);
const short = (q, locale, cut = 10000) => nf(locale, { maximumFractionDigits: q.p >= cut ? 0 : 2, minimumFractionDigits: q.p >= cut ? 0 : 2 }).format(q.p);
const change = q => { const c = q.pc > 0 ? q.p - q.pc : 0; return { c, pct: q.pc > 0 ? c / q.pc * 100 : 0 }; };
const dirColor = v => (v > 0 ? UP : v < 0 ? DOWN : gray);
const signed = (v, locale, d = 2) => nf(locale, { minimumFractionDigits: d, maximumFractionDigits: d, signDisplay: "exceptZero" }).format(v);
const pctText = (pct, locale) => signed(pct, locale) + "%";
const both = (q, locale) => { const { c, pct } = change(q); return signed(c, locale, digits(q.p)) + " " + pctText(pct, locale); };
const trend = (v, o) => Icon(v > 0 ? "trend-up" : v < 0 ? "trend-down" : "minus", { font: 17, color: dirColor(v), label: v > 0 ? "Up" : v < 0 ? "Down" : "Flat", ...o });
// A company name that fits 1 line: legal suffixes off, whole words up to 12 letters.
const fit = n => { const w = String(n || "").replace(/,?\s+(Inc|Corporation|Corp|Holdings|Ltd|PBC|plc|Co|Company|Group|N\.V|S\.A)\b\.?/gi, "").trim().split(/\s+/); let out = "";
  for (const x of w) { if ((out + " " + x).trim().length > 12) break; out = (out + " " + x).trim(); } return out; };
const nameOf = q => (OVERVIEW.find(o => o[0] === q.s) || CATALOG.find(o => o[0] === q.s) || [0, fit(q.name)])[1];
const tickerOf = q => (q.s === "^GSPC" ? "SPX" : q.s === "^IXIC" ? "IXIC" : q.s);

// The motif: a round monogram badge, its color fixed by the ticker. Indexes get a chart mark in the accent.
const HUES = ["#1F4FA8", "#0B6E62", "#8A2F6B", "#3B3FA8", "#9A4A00", "#0A5F8A", "#6B3FA0"];
const hueOf = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return HUES[h % HUES.length]; };
const badge = (q, s, f = 13) => isIndex(q) ? ZStack({ width: s, height: s }, Circle({ fill: accent }), Icon("chart-line", { font: 17, style: "bold", color: ground }))
  : ZStack({ width: s, height: s }, Circle({ fill: hueOf(q.s) }), Text((q.s.match(/[A-Z]/) || ["?"])[0], { font: f, weight: "bold", color: "#FFFFFF" }));

// Real-time vs delayed, from the quote's own timestamp: during market hours a quote under 3 min old is real-time.
const status = (ctx) => {
  const qs = Object.values(ctx.state.q || {}); if (!qs.length) return null;
  const ref = ctx.state.q["^GSPC"] || qs[0], newest = Math.max(...qs.map(q => q.t || 0));
  const open = ref.open && ctx.now >= ref.open[0] && ctx.now < ref.open[1];
  const word = !open ? "Closed" : ctx.now - newest < 180000 ? "Real-time" : "Delayed";
  return { word, color: word === "Real-time" ? UP : word === "Delayed" ? AMBER : gray, dot: word === "Real-time" ? "circle" : word === "Delayed" ? "clock" : "moon", time: tf(ctx).format(new Date(newest)) };
};
const statusText = (st, font = 15, dot = true) => st ? HStack({ spacing: 6 }, dot ? Icon(st.dot, { font: 17, style: "fill", color: st.color }) : null,
  Text((dot ? st.word + " · " : (st.word === "Real-time" ? "Live" : st.word) + " ") + st.time, { font, weight: "semibold", color: st.color, lineLimit: 1, monospacedDigit: true })) : second("Loading quotes", font);

const spark = (q, o) => { const d = q.pts || [], dir = change(q).c;
  return d.length > 1 ? Chart({ type: "line", data: d, color: dirColor(dir), lineWidth: 2, smooth: true, fill: { from: 0.25, to: 0 }, xAxis: false, yAxis: false, label: "Today's price line", ...o })
    : Capsule({ fill: { color: ink, opacity: 0.15 }, height: 2, ...o, maxHeight: 2, frameAlign: "center" }); };

// The rows that show quotes: overview first in small and medium, then the watchlist.
const rowsFor = (ctx, withOverview, withMovers = withOverview) => { const q = ctx.state.q || {}, syms = withOverview ? [...new Set([...OVERVIEW.map(o => o[0]), ...ctx.state.list])] : ctx.state.list;
  const rows = syms.map(s => q[s]).filter(x => x && x.p > 0);
  if (withMovers) for (const [list, label] of [[ctx.state.up || [], "Gainer"], [ctx.state.down || [], "Loser"]])
    for (const m of list.slice(0, 4)) if (m.p > 0) rows.push({ ...m, label, pts: [] });
  return rows; };

// 2-line row: badge, ticker over name, sparkline, price over change.
const quoteRow = (ctx, q, h) => { const { c } = change(q);
  return Link("https://finance.yahoo.com/quote/" + encodeURIComponent(q.s), HStack({ spacing: 8, height: h, maxWidth: "infinity" },
    badge(q, 28),
    VStack({ align: "leading", spacing: 4, width: 90 }, t(tickerOf(q), 13, "semibold"), q.label ? second(q.label, 13, { color: dirColor(c) }) : second(nameOf(q), 13)),
    q.label ? trend(c, LEFT) : spark(q, { maxWidth: "infinity", height: Math.min(30, h - 14) }),
    VStack({ align: "trailing", spacing: 4, width: 104 }, t(price(q, ctx.locale), 13, "semibold", { monospacedDigit: true, contentTransition: "numericText" }),
      t(both(q, ctx.locale), 13, "medium", { color: dirColor(c), monospacedDigit: true }))));
};

// Manage view: movers then popular names, in a fixed order, each with an add or remove toggle.
const candidates = (ctx) => { const seen = new Set(), out = [];
  const push = (s, name, pct) => { if (!seen.has(s)) { seen.add(s); out.push({ s, name, pct }); } };
  for (const m of [...(ctx.state.up || []), ...(ctx.state.down || [])]) push(m.s, m.name, m.pct);
  for (const s of ctx.state.list) push(s, nameOf({ s, name: ctx.state.q?.[s]?.name }), undefined);
  for (const [s, n] of CATALOG) push(s, n, undefined);
  return out.slice(0, 30); };
const manageRow = (ctx, c, h) => { const on = ctx.state.list.includes(c.s), full = !on && ctx.state.list.length >= MAX;
  return HStack({ spacing: 8, height: h, maxWidth: "infinity" }, badge(c, 28),
    t(c.s, 13, "semibold", { width: 48, frameAlign: "leading" }), second(fit(c.name), 13, LEFT),
    Button({ action: "toggle", args: { s: c.s }, hidden: full }, Icon(on ? "check-circle" : "plus-circle", { style: on ? "fill" : undefined, font: 20, color: on ? UP : gray, width: 32, height: 32, label: (on ? "Remove " : "Add ") + c.s })));
};

const tile = (ctx, s, label) => { const q = ctx.state.q?.[s];
  return VStack({ align: "leading", spacing: 8, maxWidth: "infinity", height: 66, frameAlign: "topLeading" },
    second(label, 13),
    t(q ? short(q, ctx.locale, 1000) : "–", 15, "semibold", { monospacedDigit: true, contentTransition: "numericText" }),
    t(q ? pctText(change(q).pct, ctx.locale) : "No quote", 13, "medium", { color: q ? dirColor(change(q).c) : muted, monospacedDigit: true }));
};
const tiles = (ctx) => HStack({ spacing: 6, height: 66, maxWidth: "infinity" }, OVERVIEW.map(([s, l]) => tile(ctx, s, l)));

const moverCol = (ctx, title, list, n) => VStack({ align: "leading", spacing: 6, ...LEFT },
  t(title, 15, "semibold"),
  list.length ? VStack({ spacing: 0 }, list.slice(0, n).map(m => HStack({ spacing: 8, height: 30, maxWidth: "infinity" },
    t(m.s, 13, "semibold", LEFT), t(pctText(m.pct, ctx.locale), 13, "medium", { color: dirColor(m.pct), monospacedDigit: true, fixedSize: true }), trend(m.pct))))
  : second("No data yet", 13));
const movers = (ctx, n) => HStack({ align: "top", spacing: 16, maxWidth: "infinity" },
  moverCol(ctx, "Top gainers", ctx.state.up || [], n), moverCol(ctx, "Top losers", ctx.state.down || [], n));

const refreshBtn = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Refresh", font: 17, color: gray, width: 32, height: 32, frameAlign: "trailing" }));
const editBtn = (on) => Button({ action: "view", args: { v: on ? "watch" : "manage" } },
  Icon(on ? "check" : "pencil-simple", { font: 17, color: on ? accent : gray, width: 32, height: 32, frameAlign: "trailing", label: on ? "Done editing" : "Edit watchlist" }));

const empty = (ctx, words) => VStack({ ...FULL, spacing: 8 }, Icon("chart-line", { font: 28, color: accent, style: "duotone", fill: UP }), second(words, 15));

const mainColumn = (ctx, ch) => { const managing = ctx.state.view?.[ctx.family] === "manage", st = status(ctx);
  const wide = ctx.family === "extraWide", xl = ctx.family === "extraLarge", corner = wide ? editBtn(managing) : refreshBtn;
  const bar = xl ? HStack({ spacing: 8, height: 32, maxWidth: "infinity", margin: { bottom: 8 } }, t("Market overview", 17, "semibold", LEFT),
    Button({ action: "view", args: { v: managing ? "watch" : "manage" } }, HStack({ spacing: 6, height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, clip: "capsule" },
      Icon(managing ? "check" : "pencil-simple", { font: 17, weight: "semibold", color: ink }), t(managing ? "Done" : "Edit", 15, "semibold", { width: 44, frameAlign: "leading", padding: { trailing: 4 } })))) : null;
  const listH = ch - 66 - 12 - 32 - (xl ? 180 : 0), n = Math.max(3, Math.floor(listH / (managing ? 36 : 48))), rh = listH / n;
  const rows = managing ? candidates(ctx).map(c => manageRow(ctx, c, rh)) : rowsFor(ctx, false, ctx.family === "large").map(q => quoteRow(ctx, q, rh));
  const head = Header({ height: 32, padding: { trailing: 32 } }, managing ? t(ctx.state.list.length + " in watchlist", 15, "semibold", { ...LEFT, minScale: 0.8 }) : HStack({ ...LEFT }, statusText(st, 15, false)));
  return VStack({ align: "leading", spacing: 0, ...FULL }, bar, tiles(ctx), Spacer({ minLength: 12, maxHeight: 12 }),
    ZStack({ align: "topTrailing", ...FULL }, rows.length ? List({ id: managing ? "manage" : "watch", spacing: 0 }, head, rows)
      : VStack({ ...FULL, padding: { top: 32 } }, empty(ctx, st ? "Your watchlist is empty" : "Getting quotes")), corner));
};

widget = {
  layout: 2,
  initialState: { list: START, q: {}, up: [], down: [], view: {} },
  refreshMinutes: 15,
  async load(ctx) {
    const syms = [...new Set([...OVERVIEW.map(o => o[0]), ...ctx.state.list])].slice(0, 20);
    // A new address each minute, and no-cache, so no cache hands back an old reply.
    const fresh = "&_=" + Math.floor(ctx.now / 60000);
    const get = async (url, what) => { const r = await fetch(url + fresh, { headers: { "Cache-Control": "no-cache", Pragma: "no-cache" } });
      if (!r.ok) throw new Error("HTTP " + r.status + " for " + what + ": " + (await r.text()).slice(0, 200)); return r.json(); };
    const [sp, g, l] = await Promise.all([
      get(API + "/v7/finance/spark?symbols=" + syms.map(encodeURIComponent).join(",") + "&range=1d&interval=5m", "quotes").catch(() => null),
      get(API + "/v1/finance/screener/predefined/saved?scrIds=day_gainers&count=5", "gainers").catch(() => null),
      get(API + "/v1/finance/screener/predefined/saved?scrIds=day_losers&count=5", "losers").catch(() => null)]);
    let res = sp?.spark?.result;
    // Fallback: one chart request per symbol, if the batch reply fails or is empty.
    if (!Array.isArray(res) || !res.length) {
      const one = await Promise.all(syms.map(s => get(API + "/v8/finance/chart/" + encodeURIComponent(s) + "?range=1d&interval=5m", s)
        .then(d => ({ symbol: s, response: [d?.chart?.result?.[0]] })).catch(() => null)));
      res = one.filter(Boolean);
      if (!res.length) throw new Error("Yahoo Finance sent no quotes");
    }
    const q = {};
    for (const r of res) { const x = r?.response?.[0], m = x?.meta; if (!m || !(m.regularMarketPrice > 0)) continue;
      const closes = (x.indicators?.quote?.[0]?.close || []).filter(v => typeof v === "number" && isFinite(v)), step = Math.max(1, Math.ceil(closes.length / 40));
      const reg = m.currentTradingPeriod?.regular;
      q[r.symbol] = { s: r.symbol, name: m.shortName || m.longName || "", p: m.regularMarketPrice, pc: m.chartPreviousClose ?? m.previousClose, cur: m.currency || "USD",
        t: (m.regularMarketTime || 0) * 1000, open: reg ? [reg.start * 1000, reg.end * 1000] : null,
        pts: closes.filter((_, i) => i % step === 0 || i === closes.length - 1).map(v => +v.toPrecision(6)) }; }
    if (!Object.keys(q).length) throw new Error("no prices in reply");
    const mv = d => (d?.finance?.result?.[0]?.quotes || []).filter(x => x.symbol && typeof x.regularMarketChangePercent === "number")
      .map(x => ({ s: x.symbol, name: x.displayName || x.shortName || "", pct: +x.regularMarketChangePercent.toFixed(2),
        p: x.regularMarketPrice, pc: x.regularMarketPreviousClose, cur: x.currency || "USD", t: (x.regularMarketTime || 0) * 1000 })).slice(0, 4);
    ctx.state.q = q; if (g) ctx.state.up = mv(g); if (l) ctx.state.down = mv(l); ctx.state.at = ctx.now;
  },
  timeline(ctx) { return Array.from({ length: 6 }, (_, i) => ({ at: ctx.now + (i + 1) * 5 * 60000, state: {} })); },
  leftOut: { small: ["refresh", "view", "toggle"], medium: ["view", "toggle"], large: ["view", "toggle"] },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
    async view(ctx, a) { ctx.state.view = { ...(ctx.state.view || {}), [ctx.family]: a.v }; },
    async toggle(ctx, a) { const l = ctx.state.list;
      if (l.includes(a.s)) ctx.state.list = l.filter(s => s !== a.s);
      else if (l.length < MAX) { ctx.state.list = [...l, a.s]; await widget.load(ctx); } },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width, H = ctx.height, cw = W - 40, ch = H - 40, st = status(ctx);
    if (f === "small") { const rows = rowsFor(ctx, true);
      if (!rows.length) return VStack(root, empty(ctx, "Getting quotes"));
      return VStack({ ...root, align: "leading", spacing: 0 }, List({ id: "small", spacing: 0 }, Header({ height: 32 }, Text(st ? (st.word === "Real-time" ? "Live" : st.word) : "Quotes", { font: 15, weight: "semibold", color: st ? st.color : gray, lineLimit: 1, ...LEFT })),
        rows.map(q => { const { c } = change(q);
          return VStack({ align: "leading", spacing: 0, height: ch - 32, maxWidth: "infinity" },
            HStack({ spacing: 8, height: 28 }, badge(q, 28), t(q.label ? q.s : tickerOf(q), 15, "semibold", { fixedSize: true }),
              q.label ? trend(c, { ...LEFT }) : spark(q, { maxWidth: "infinity", height: 20 })),
            Spacer({ minLength: 4 }),
            t(price(q, ctx.locale), 28, "bold", { minScale: 0.6, contentTransition: "numericText", accentable: true }),
            t(both(q, ctx.locale), 13, "medium", { color: dirColor(c), monospacedDigit: true, minScale: 0.8 })); })));
    }
    if (f === "medium") { const rows = rowsFor(ctx, true);
      return ZStack({ ...root, align: "topTrailing" },
        rows.length ? List({ id: "medium", spacing: 0 }, Header({ height: 32, padding: { trailing: 32 } }, statusText(st, 15, false)), rows.map(q => quoteRow(ctx, q, (ch - 32) / 2)))
          : empty(ctx, "Getting quotes"), refreshBtn);
    }
    if (f === "extraWide") return HStack({ ...root, align: "top", spacing: 32 },
      VStack({ width: (cw - 32) / 2, maxHeight: "infinity" }, mainColumn(ctx, ch)),
      VStack({ align: "leading", spacing: 16, width: (cw - 32) / 2, maxHeight: "infinity", frameAlign: "top" },
        HStack({ height: 32, maxWidth: "infinity" }, t("Market movers", 17, "semibold", LEFT), refreshBtn), movers(ctx, 4),
        second("Prices from Yahoo Finance. Real-time means the quote is under 3 min old.", 13, { lineLimit: 2, color: muted })));
    return VStack({ ...root, align: "leading", spacing: 0 }, mainColumn(ctx, ch),
      f === "extraLarge" ? VStack({ spacing: 0, height: 140, frameAlign: "bottom" }, Spacer({ minLength: 16, maxHeight: 16 }), movers(ctx, 3)) : null);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const q = ctx.state.q?.["^GSPC"];
      return VStack({ spacing: 0 }, Text("S&P", { font: 13, weight: "semibold", color: "secondary", lineLimit: 1 }),
        Text(q ? signed(change(q).pct, ctx.locale, 1) + "%" : "–", { font: 15, weight: "bold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const q = ctx.state.q?.["^GSPC"];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text("S&P 500", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(q ? short(q, ctx.locale) : "No quote yet", { font: 15, lineLimit: 1, minScale: 0.6 }),
        Text(q ? both(q, ctx.locale) : "", { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const q = ctx.state.q?.["^GSPC"]; return Text(q ? "S&P 500 " + pctText(change(q).pct, ctx.locale) : "S&P 500"); },
  },
};
