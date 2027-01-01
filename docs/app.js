"use strict";

const copy = {
  skip: ["Skip to content", "رفتن به محتوا"],
  sections: ["Sections", "بخش‌ها"], language: ["Language", "زبان"],
  top: ["Financial systems benchmark", "بنچمارک سامانه‌های مالی"],
  overview: ["Overview", "نمای کلی"],
  leaderboard: ["Leaderboard", "جدول مقایسه"],
  markets: ["Market Benchmarks", "بنچمارک بازارها"],
  intelligence: ["Intelligence Index", "شاخص هوشمندی"],
  methodology: ["Methodology", "روش‌شناسی"],
  evidence: ["Evidence & Results", "شواهد و نتایج"],
  documentation: ["Documentation", "مستندات"],
  roadmap: ["Roadmap", "نقشه راه"],
  headline: ["Mr. Trader\nBenchmark", "بنچمارک\nمستر تریدر"],
  intro: ["A multi-market evaluation standard for financial analysis and trading systems.", "استاندارد چندبازاری ارزیابی سامانه‌های تحلیل و معاملات مالی."],
  view: ["View leaderboard", "مشاهده جدول مقایسه"],
  read: ["Read methodology", "مطالعه روش‌شناسی"],
  marketCount: ["Approved markets", "بازار مصوب"],
  domainCount: ["Evaluation domains", "حوزه ارزیابی"],
  runCount: ["Verified runs", "آزمون تأییدشده"],
  boardIntro: ["Filter the comparison and evidence views by market and system.", "جدول مقایسه و شواهد را بر اساس بازار و سامانه فیلتر کنید."],
  market: ["Market", "بازار"], system: ["System", "سامانه"],
  version: ["Version", "نسخه"], mode: ["Mode", "نوع آزمون"],
  score: ["Index score", "امتیاز شاخص"], status: ["Status", "وضعیت"],
  allMarkets: ["All markets", "همه بازارها"], allSystems: ["All systems", "همه سامانه‌ها"],
  rows: ["Rows shown", "ردیف‌های نمایش‌داده‌شده"],
  emptyRows: ["No records match these filters.", "ردیفی با این فیلترها یافت نشد."],
  indexIntro: ["The proposed MT Intelligence Index draws on seven evaluation domains. Its formula, weights and acceptance thresholds are pending approval.", "شاخص پیشنهادی MT Intelligence Index بر هفت حوزه ارزیابی استوار است. فرمول، وزن‌ها و حدود پذیرش در انتظار تصویب‌اند."],
  methodIntro: ["A comparison cohort shares data revisions, information cutoffs, test windows, eligible instruments and evaluation rules.", "در هر گروه مقایسه، نسخه داده، زمان دسترسی به اطلاعات، بازه آزمون، ابزارهای مشمول و قواعد ارزیابی مشترک‌اند."],
  protocol: ["Evaluation and comparison protocol", "پروتکل ارزیابی و مقایسه"],
  emptyEvidence: ["No evaluation evidence has been published for this selection.", "برای این انتخاب، هیچ شاهد ارزیابی منتشر نشده است."],
  docScope: ["Scope and architecture", "محدوده و معماری"],
  docMetrics: ["Metric definitions", "تعریف معیارها"],
  docEvidence: ["Evidence and result model", "مدل شواهد و نتایج"],
  docGov: ["Governance and roadmap", "سیاست توسعه و نقشه راه"],
  changelog: ["Changelog and decisions", "تاریخچه تغییرات و تصمیم‌ها"],
  draftReady: ["Draft specification", "پیش‌نویس استاندارد"],
  webPreview: ["Bilingual website", "وب‌سایت دوزبانه"],
  pages: ["GitHub Pages publication", "انتشار GitHub Pages"],
  thresholds: ["Index formula, weights and thresholds", "فرمول، وزن‌ها و حدود پذیرش شاخص"],
  pilot: ["First benchmark pilot", "اجرای آزمایشی نخست"],
  drafted: ["Drafted", "تدوین شده"],
  preview: ["Preview", "پیش‌نمایش"],
  pending: ["Pending owner approval", "در انتظار تأیید مالک"],
  notRun: ["Not run", "اجرا نشده"],
  loadError: ["The benchmark registry could not be loaded.", "بارگیری فهرست بنچمارک ناموفق بود."]
};

const domains = [
  ["MT-Data", "Data quality and integrity", "کیفیت و اعتبار داده"],
  ["MT-Intelligence", "Analysis and decision quality", "کیفیت تحلیل و تصمیم‌گیری"],
  ["MT-Signal", "Signal quality", "کیفیت سیگنال"],
  ["MT-Trading", "Economic and trading performance", "عملکرد اقتصادی و معاملاتی"],
  ["MT-Risk", "Risk and trading controls", "ریسک و کنترل معاملات"],
  ["MT-Engineering", "Architecture, security and reliability", "معماری، امنیت و پایداری"],
  ["MT-Product", "Product and user experience", "محصول و تجربه کاربری"]
];

const modes = {
  historical: ["Historical", "تاریخی"],
  prospective: ["Prospective", "آینده‌نگر"],
  paper: ["Paper trading", "معامله آزمایشی"],
  live: ["Live trading", "معامله واقعی"]
};

const roadmap = [
  ["draftReady", "drafted"], ["webPreview", "preview"], ["pages", "pending"],
  ["thresholds", "pending"], ["pilot", "notRun"]
];

const byId = id => document.getElementById(id);
const marketFilter = byId("market-filter");
const systemFilter = byId("system-filter");
let language = "en";
let registry;
let loadFailed = false;

function translate(pair) {
  return pair[language === "fa" ? 1 : 0];
}

function t(key) {
  return translate(copy[key]);
}

function number(value) {
  return new Intl.NumberFormat(language).format(value);
}

function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

function option(value, label) {
  const node = element("option", label);
  node.value = value;
  return node;
}

function statusBadge(status) {
  const badge = element("bdi", status, "state");
  badge.lang = "en";
  badge.dir = "ltr";
  return badge;
}

function localizedName(item) {
  return item.name[language] ?? item.name.en;
}

function renderFilters() {
  const selected = [marketFilter.value, systemFilter.value];
  marketFilter.replaceChildren(option("", t("allMarkets")), ...registry.markets.map(market =>
    option(market.id, `${market.id} · ${localizedName(market)}`)
  ));
  systemFilter.replaceChildren(option("", t("allSystems")), ...registry.systems.map(system =>
    option(system.id, localizedName(system))
  ));
  [marketFilter.value, systemFilter.value] = selected;
}

function renderMarkets() {
  byId("market-cards").replaceChildren(...registry.markets.map(market => {
    const card = element("button", "", "market-card");
    card.type = "button";
    const symbol = element("span", market.icon, "market-symbol");
    symbol.setAttribute("aria-hidden", "true");
    card.append(symbol, element("strong", localizedName(market)), element("bdi", market.id),
      element("small", market.detail[language]), statusBadge(market.status));
    card.addEventListener("click", () => {
      marketFilter.value = market.id;
      renderResults();
      location.hash = "leaderboard";
      marketFilter.focus({ preventScroll: true });
    });
    return card;
  }));
}

function matchesFilters(record) {
  return (!marketFilter.value || marketFilter.value === record.marketId)
    && (!systemFilter.value || systemFilter.value === record.systemId);
}

function renderResults() {
  if (!registry) return;
  const rows = registry.results.filter(matchesFilters);
  if (!systemFilter.value) {
    for (const market of registry.markets) {
      if (matchesFilters({ marketId: market.id }) && !rows.some(row => row.marketId === market.id)) {
        rows.push({ marketId: market.id, status: market.status });
      }
    }
  }

  const tableRows = rows.map(row => {
    const tr = document.createElement("tr");
    const system = registry.systems.find(item => item.id === row.systemId);
    const market = element("td", "");
    market.append(element("bdi", row.marketId));
    tr.append(market,
      element("td", system ? localizedName(system) : "—"),
      element("td", row.version ?? "—"),
      element("td", modes[row.mode] ? translate(modes[row.mode]) : "—"),
      element("td", "—"));
    const status = document.createElement("td");
    status.append(statusBadge(row.status));
    tr.append(status);
    return tr;
  });
  if (!tableRows.length) {
    const tr = document.createElement("tr");
    const cell = element("td", t("emptyRows"));
    cell.colSpan = 6;
    tr.append(cell);
    tableRows.push(tr);
  }
  byId("leaderboard-rows").replaceChildren(...tableRows);
  byId("result-count").textContent = `${t("rows")} · ${number(rows.length)}`;

  const evidence = registry.evidence.filter(matchesFilters);
  if (!evidence.length) {
    byId("evidence-content").replaceChildren(element("p", t("emptyEvidence"), "muted"));
    return;
  }

  const list = document.createElement("ul");
  for (const item of evidence) {
    const record = element("li", "");
    record.append(element("bdi", [item.runId, item.marketId, item.testDate, item.protocolVersion].join(" · ")));
    if (item.artifactUrl) {
      const url = new URL(item.artifactUrl, document.baseURI);
      if (url.protocol === "https:" || url.origin === location.origin) {
        const link = element("a", t("docEvidence"));
        link.href = url.href;
        record.append(" · ", link);
      }
    }
    list.append(record);
  }
  byId("evidence-content").replaceChildren(list);
}

function render() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(node => {
    node.textContent = t(node.dataset.t);
  });
  document.querySelectorAll("[data-label]").forEach(node => {
    node.setAttribute("aria-label", t(node.dataset.label));
  });
  document.querySelectorAll("[data-lang]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
  byId("domain-list").replaceChildren(...domains.map(([id, ...name]) => {
    const li = document.createElement("li");
    const title = element("strong", "");
    title.append(element("bdi", id));
    li.append(title, element("span", translate(name)));
    return li;
  }));
  byId("mode-list").replaceChildren(...Object.values(modes).map(name => element("li", translate(name))));
  byId("roadmap-list").replaceChildren(...roadmap.map(([label, state]) => {
    const li = document.createElement("li");
    li.append(element("strong", t(label)), element("span", t(state)));
    return li;
  }));
  byId("domain-count").textContent = number(domains.length);
  if (registry) {
    byId("market-count").textContent = number(registry.markets.length);
    const verifiedRuns = new Set(registry.results.filter(row => row.status === "VERIFIED" && row.runId).map(row => row.runId));
    byId("run-count").textContent = number(verifiedRuns.size);
    renderFilters();
    renderMarkets();
    renderResults();
  } else {
    byId("market-count").textContent = "—";
    byId("run-count").textContent = "—";
  }
  byId("load-error").hidden = !loadFailed;
  byId("load-error").textContent = loadFailed ? t("loadError") : "";
}

function highlightSection() {
  const target = location.hash || "#overview";
  document.querySelectorAll("nav a").forEach(link => {
    if (link.getAttribute("href") === target) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

try {
  if (localStorage.getItem("mt-bench-language") === "fa") language = "fa";
} catch {
  // The current page still works when browser storage is restricted.
}

document.querySelectorAll("[data-lang]").forEach(button => {
  button.addEventListener("click", () => {
    language = button.dataset.lang;
    try {
      localStorage.setItem("mt-bench-language", language);
    } catch {
      // The language change remains active for the current page.
    }
    render();
  });
});
marketFilter.addEventListener("change", renderResults);
systemFilter.addEventListener("change", renderResults);
window.addEventListener("hashchange", highlightSection);
highlightSection();
render();

fetch("data/benchmark.json")
  .then(response => {
    if (!response.ok) throw new Error(`Registry HTTP ${response.status}`);
    return response.json();
  })
  .then(data => {
    registry = data;
    render();
  })
  .catch(() => {
    registry = undefined;
    loadFailed = true;
    render();
  });
