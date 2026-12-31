const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o, hidden: undefined })),
    quiet: (label, action, args, o) => Button({ action, args, hidden: o?.hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o, hidden: undefined })),
    round: (icon, label, action, args, o) => Button({ action, args, hidden: o?.hidden }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o, hidden: undefined })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

// Copy this line, and read values only by it: ctx.settings can be missing.
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const TINT = "#FF7A66", INK = "#FFF0E6";
const { t, second, hero, main, quiet, box, root: base } = system({ ground: "#2A1020", well: "#4D2540", ink: INK, gray: "#FFF0E6BF", accent: TINT, muted: "#FFF0E699" });
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const nf = n => String(Math.round(n * 10) / 10).replace(".", ",");
const cap = s => s[0].toUpperCase() + s.slice(1);

// Everything that a picture needs, from the log. state.done: {day: [names]}, state.km: [[day, km], ...] in the order of the taps.
const read = ctx => {
  const set = settingsOf(ctx), names = [...new Set(String(set.habits || "").split(/[,;\n]/).map(x => x.trim()).filter(Boolean))].slice(0, 12);
  const habits = names.length ? names : ["Entrenar", "Leer 20 min", "Tomar agua", "Dormir 8 h"], goal = set.goal || 100;
  const day = dayOf(ctx.now, ctx.timeZone), p = partsOf(day), first = dayAt(p.year, p.month, 1);
  const has = (d, n) => (ctx.state.done[d] ?? []).includes(n), done = habits.filter(n => has(day, n));
  const km = ctx.state.km.reduce((sum, [d, n]) => sum + (d >= first && d <= day ? n : 0), 0), days = daysInMonth(p.year, p.month), rest = days - p.n + 1, miss = Math.max(0, goal - km);
  const month = sayDay(day, "es", { month: "long" });
  return { habits, goal, day, first, has, done, left: habits.length - done.length, next: habits.find(n => !has(day, n)), km, days, rest, miss, month,
    pace: !miss ? "Meta cumplida" : !km && rest <= 7 ? "El mes nuevo empieza " + (rest === 1 ? "mañana" : "en " + rest + " días") : rest > 7 ? "Faltan " + nf(miss) + ", " + nf(miss / rest * 7) + " por semana" : rest > 1 ? "Faltan " + nf(miss) + " en " + rest + " días" : "Faltan " + nf(miss) + " y termina hoy" };
};
const today = ctx => dayOf(ctx.now, ctx.timeZone);

widget = {
  layout: 2,
  settings: {
    habits: { title: "Hábitos", type: "text", default: "Entrenar, Leer 20 min, Tomar agua, Dormir 8 h" },
    goal: { title: "Objetivo", type: "number", min: 1, max: 2000, step: 1, default: 100 },   // km a month
  },
  initialState: { done: {}, km: [] },
  refreshMinutes: 720,
  leftOut: { small: ["addKm", "undoKm"], medium: ["undoTick"], large: ["undoTick"], extraLarge: ["undoTick"] },   // from medium on a second tap on the row takes a tick back
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    tick(ctx, a) {
      const d = today(ctx), all = ctx.state.done, now = all[d] ?? [];
      all[d] = now.includes(a.name) ? now.filter(n => n !== a.name) : [...now, a.name];
      for (const k of Object.keys(all)) if (+k < d - 60) delete all[k];
    },
    undoTick(ctx) { const d = today(ctx); ctx.state.done[d] = (ctx.state.done[d] ?? []).slice(0, -1); },
    addKm(ctx, a) { const d = today(ctx); ctx.state.km = [...ctx.state.km.filter(([k]) => k > d - 62), [d, a.by]].slice(-900); },
    undoKm(ctx) { ctx.state.km = ctx.state.km.slice(0, -1); },
  },
  lockScreen: {
    circular: ctx => { const r = read(ctx); return Gauge({ value: r.done.length, max: r.habits.length, valueLabel: r.done.length + "/" + r.habits.length, label: "Hábitos", style: "circularCapacity" }); },
    rectangular: ctx => { const r = read(ctx); return VStack({ align: "leading", spacing: 0, ...LEFT },
      Text(r.left ? "Hábitos: quedan " + r.left : "Hábitos al día", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.8 }),
      Text(nf(r.km) + " de " + nf(r.goal) + " km", { font: 15, lineLimit: 1, minScale: 0.7 }),
      Progress({ value: Math.min(r.km, r.goal), total: r.goal })); },
    inline: ctx => { const r = read(ctx); return Text(r.left ? "Hábitos: quedan " + r.left : "Hábitos al día", { lineLimit: 1 }); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const r = read(ctx), f = ctx.family, H = ctx.height, root = { ...base, align: "leading", spacing: 0 };
    const mark = (on, name, size = 20) => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "regular", label: (on ? "Hecho, " : "Sin hacer, ") + name, font: size, color: on ? TINT : INK });
    // The motif: the lane of the month. It fills with kilometers.
    const lane = (w, h) => ZStack({ align: "leading", width: w, height: h, clip: "capsule", label: nf(r.km) + " de " + nf(r.goal) + " km" },
      Rectangle({ fill: { color: INK, opacity: 0.18 }, width: w, height: h }), Rectangle({ fill: TINT, accentable: true, width: Math.max(r.km ? h : 0, w * Math.min(1, r.km / r.goal)), height: h }));
    const add = (by, o = {}) => Button({ action: "addKm", args: { by } }, HStack({ height: 32, clip: "capsule", background: "#4D2540", ...o }, t("+" + nf(by), 15, "semibold", { label: "Sumar " + nf(by) + " km" })));
    const back = Button({ action: "undoKm", hidden: !ctx.state.km.length }, Icon("arrow-bend-up-left", { label: "Deshacer kilómetros", font: 17, color: "#FFF0E6BF", width: 32, height: 32 }));
    const row = (h, week, font = 15) => name => { const on = r.has(r.day, name);
      return Button({ action: "tick", args: { name } }, HStack({ spacing: 8, height: h, maxWidth: "infinity" }, mark(on, name),
        on ? second(name, font, LEFT) : t(name, font, "semibold", LEFT),
        week ? Dots({ data: Array.from({ length: 7 }, (_, i) => r.has(r.day - 6 + i, name) ? 1 : 0), columns: 7, gap: 0.4, color: TINT, empty: { color: INK, opacity: 0.2 }, width: 74, height: 10, label: "Últimos 7 días" }) : null)); };
    const list = (room, week, font) => List({ id: "habits", spacing: 0 }, r.habits.map(row(Math.max(32, Math.min(week ? 44 : 40, room / Math.min(r.habits.length, Math.floor(room / 32)))), week, font)));

    if (f === "small") return VStack(root, hero("Hábitos de hoy", r.left ? "Quedan " + r.left : "Al día", 28, { minScale: 0.8 }), Spacer({ minLength: 0 }),
      second(nf(r.km) + " de " + nf(r.goal) + " km", 13, { minScale: 0.7 }), Spacer({ minLength: 0 }),
      r.left ? Button({ action: "tick", args: { name: r.next }, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, HStack({ spacing: 8, height: 36, maxWidth: "infinity", padding: { horizontal: 10 }, background: "#4D2540", cornerRadius: 16 }, mark(false, r.next, 17), t(r.next, 13, "semibold", { minScale: 0.8, ...LEFT })))
        : main("Deshacer", "undoTick", undefined, { height: 36, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }));

    if (f === "medium") return HStack({ ...root, align: "top", spacing: 20 },
      VStack({ align: "leading", spacing: 0, width: 124, maxHeight: "infinity" }, second("En " + r.month, 15, { minScale: 0.8 }), t(nf(r.km), 34, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.6 }), second("de " + nf(r.goal) + " km", 15, { minScale: 0.8 }),
        Spacer({ minLength: 0 }), lane(124, 10), Spacer({ minLength: 0 }), HStack({ spacing: 8, margin: { leading: -4, bottom: -4 } }, add(1, { width: 40 }), add(5, { width: 40 }), back)),
      VStack({ ...FULL, margin: { vertical: -4 } }, list(H - 32)));

    const wide = f === "extraWide", xl = f === "extraLarge", W = wide ? (ctx.width - 72) / 2 : ctx.width - 40;
    const top = VStack({ align: "leading", spacing: 0, width: W }, hero("Kilómetros de " + r.month, nf(r.km) + " de " + nf(r.goal) + " km", 34, { minScale: 0.6 }), second(r.pace, 15, { padding: { top: 4 }, minScale: 0.8 }),
      VStack({ padding: { top: 10 } }, lane(W, 14)), HStack({ spacing: 8, padding: { top: 12 }, margin: { horizontal: -4 } }, add(0.5, { maxWidth: "infinity" }), add(1, { maxWidth: "infinity" }), add(5, { maxWidth: "infinity" }), back));
    const head = s => t(s, 15, "semibold", { height: 18 });
    const listBlock = room => VStack({ align: "leading", spacing: 8, width: W, height: room }, HStack({ height: 18 }, t("Hábitos de hoy", 15, "semibold", LEFT), second(r.left ? "Quedan " + r.left : "Al día", 15)), list(room - 26, true));
    const fact = (a, b) => HStack({ height: 28, width: W }, second(a, 15, LEFT), t(b, 15, "semibold"));
    const plan = VStack({ align: "leading", spacing: 4, width: W }, head("Para llegar"), fact("Por día", nf(r.miss / r.rest) + " km"), fact("Por semana", nf(r.miss / Math.max(1, r.rest / 7)) + " km"), fact("Días que quedan", String(r.rest)));
    const days = VStack({ align: "leading", spacing: 8, width: W }, head("Últimos 28 días"), Dots({ data: Array.from({ length: 28 }, (_, i) => r.habits.filter(n => r.has(r.day - 27 + i, n)).length / r.habits.length), columns: 14, gap: 0.4, today: 27, color: TINT, empty: { color: INK, opacity: 0.2 }, width: W, height: W / 7, label: "Hábitos cumplidos por día" }));
    if (wide) return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 0, width: W, maxHeight: "infinity" }, top, Spacer({ minLength: 0 }), plan), VStack({ align: "leading", spacing: 0, width: W, maxHeight: "infinity" }, listBlock(H - 40 - 90), Spacer({ minLength: 0 }), days));
    if (xl) return VStack(root, top, Spacer({ minLength: 0 }), listBlock(162), Spacer({ minLength: 0 }), plan, Spacer({ minLength: 0 }), days);
    return VStack(root, top, Spacer({ minLength: 0 }), listBlock(158));
  },
};
