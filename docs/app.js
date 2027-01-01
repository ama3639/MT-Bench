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
  headline: ["MT-Bench", "بنچمارک مستر تریدر"],
  intro: ["A multi-market evaluation standard for financial analysis and trading systems.", "استاندارد چندبازاری ارزیابی سامانه‌های تحلیل و معاملات مالی."],
  view: ["View leaderboard", "مشاهده جدول مقایسه"],
  read: ["Read methodology", "مطالعه روش‌شناسی"],
  marketCount: ["Approved markets", "بازار مصوب"],
  domainCount: ["Evaluation domains", "حوزه ارزیابی"],
  runCount: ["Verified runs", "آزمون تأییدشده"],
  boardIntro: ["Filter the comparison and evidence views by market and system.", "جدول مقایسه و شواهد را بر اساس بازار و سامانه فیلتر کنید."],
  market: ["Market", "بازار"], system: ["System", "سامانه"],
  version: ["Version", "نسخه"], mode: ["Mode", "نوع آزمون"],
  score: ["Metric and value", "معیار و مقدار"], status: ["Status", "وضعیت"],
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
  loadError: ["The benchmark registry could not be loaded.", "بارگیری فهرست بنچمارک ناموفق بود."],
  theme: ["Theme", "پوسته"],
  registry: ["Competitor Registry", "شناسنامه سامانه‌ها"],
  comparison: ["System Comparison", "مقایسه سامانه‌ها"],
  evolution: ["Model & Version Evolution", "تحول مدل و نسخه"],
  systemCount: ["Candidate systems", "سامانه نامزد"],
  releaseCount: ["Recorded releases", "نسخه ثبت‌شده"],
  evidenceCount: ["Published evidence records", "شاهد منتشرشده"],
  systems: ["Systems", "سامانه‌ها"], metric: ["Metric", "معیار"], secondaryMetric: ["Second metric", "معیار دوم"],
  cohort: ["Comparison cohort", "گروه هم‌سنجی"], period: ["Evaluation period", "دوره ارزیابی"],
  sort: ["Sort", "مرتب‌سازی"], systemSort: ["System name", "نام سامانه"], versionSort: ["Version", "نسخه"],
  newest: ["Latest validation", "آخرین اعتبارسنجی"], metricSort: ["Metric value", "مقدار معیار"],
  all: ["All", "همه"], choose: ["Select", "انتخاب کنید"],
  anyCohort: ["All cohorts · grouped", "همه گروه‌ها · جداگانه"],
  chart: ["View", "نما"], search: ["Search profiles", "جست‌وجوی شناسنامه‌ها"],
  comparisonIntro: ["Choose systems and a common cohort to compare verified measurements.", "برای مقایسه مقادیر تأییدشده، سامانه‌ها و گروه هم‌سنجی مشترک را انتخاب کنید."],
  noComparable: ["No comparable verified measurements for this view.", "برای این نما مقدار تأییدشده و قابل‌مقایسه وجود ندارد."],
  noReleases: ["No dated releases are available for this view.", "برای این نما نسخه دارای تاریخ ثبت نشده است."],
  duplicate: ["More than one run matches a release and metric. Choose a narrower cohort before comparing.", "برای یک نسخه و معیار چند آزمون وجود دارد. پیش از مقایسه گروه دقیق‌تری انتخاب کنید."],
  delta: ["Change from prior release", "تغییر نسبت به نسخه پیشین"],
  points: ["pp", "واحد درصد"],
  unknown: ["Unknown", "نامشخص"],
  owner: ["Owner / maintainer", "مالک یا نگه‌دارنده"],
  openness: ["Source availability", "دسترسی به کد منبع"],
  architecture: ["Architecture", "معماری"],
  identity: ["Identity review", "بررسی هویت"],
  claimStatus: ["Claims", "وضعیت ادعاها"],
  reviewed: ["Last reviewed", "آخرین بررسی"],
  official: ["Official sources", "منابع رسمی"],
  noProfiles: ["No profiles match this search.", "شناسنامه‌ای با این جست‌وجو یافت نشد."],
  references: ["Benchmark references", "مراجع بنچمارک"],
  platformDoc: ["Platform architecture and runbook", "معماری پلتفرم و روش اجرا"],
  receipt: ["Last evidence receipt", "آخرین دریافت شواهد"],
  validation: ["Last validation", "آخرین اعتبارسنجی"],
  sourceRevision: ["Source revision", "نسخه منبع"],
  systemRevision: ["System revision", "شناسه نسخه سامانه"],
  freshness: ["Freshness", "تازگی"],
  tested: ["Test date", "تاریخ آزمون"],
  limitations: ["Limitations", "محدودیت‌ها"],
  reproducibility: ["Reproducibility", "بازتولیدپذیری"],
  source: ["Evidence source", "منبع شواهد"],
  inputHash: ["Input SHA-256", "SHA-256 ورودی"],
  correction: ["Correction", "اصلاح"],
  missingData: ["Data limitation", "محدودیت داده"],
  abstentions: ["Abstentions", "بدون تصمیم"],
  isolation: ["Verified results only", "فقط نتایج تأییدشده"],
  analysis_engine: ["Analysis engine", "موتور تحلیل"],
  models_used: ["AI models", "مدل‌های هوش مصنوعی"],
  dependencies: ["External dependencies", "وابستگی‌های خارجی"],
  data_sources: ["Data sources", "منابع داده"],
  infrastructure: ["Execution infrastructure", "زیرساخت اجرا"],
  access_api: ["Access and API", "دسترسی و API"],
  capabilities: ["Capabilities", "قابلیت‌ها"],
  architectureStage: ["Independent architecture and evidence model", "معماری مستقل و مدل شواهد"],
  platformStage: ["Public, Admin and offline Engine", "بخش عمومی، ادمین و موتور آفلاین"],
  automationStage: ["Authorized automatic collection", "گردآوری خودکار با مجوز"],
  documented: ["Documented in 0.1.0", "مستندشده در نسخه ۰٫۱٫۰"],
  implemented: ["Local preview in 0.2.0", "پیش‌نمایش محلی در نسخه ۰٫۲٫۰"],
  planned: ["Planned", "برنامه‌ریزی‌شده"]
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
  ["draftReady", "drafted"], ["architectureStage", "documented"], ["platformStage", "implemented"],
  ["automationStage", "planned"], ["pages", "pending"],
  ["thresholds", "pending"], ["pilot", "notRun"]
];

const byId = id => document.getElementById(id);
const marketFilter = byId("market-filter");
const systemFilter = byId("system-filter");
const filters = ["version", "mode", "metric", "cohort", "sort"].map(key => byId(`${key}-filter`));
const analysis = window.MTAnalysis;
let language = "en";
let registry;
let verified = [];
let selectedSystems = new Set();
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

function fillSelect(select, choices, first, defaultValue = "") {
  const value = select.value || defaultValue;
  const entries = first ? [["", first], ...choices] : choices;
  select.replaceChildren(...entries.map(([key, label]) => option(key, label)));
  if (entries.some(([key]) => key === value)) select.value = value;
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
  fillSelect(filters[0], [...new Set(verified.map(row => row.version))].sort().map(version => [version, version]), t("all"));
  fillSelect(filters[1], Object.entries(modes).map(([key, text]) => [key, translate(text)]), t("all"));
  fillSelect(filters[2], analysis.metricOptions(verified, language), t("all"));
  fillSelect(filters[3], analysis.cohortOptions(verified), t("anyCohort"));
  fillSelect(filters[4], [["system", t("systemSort")], ["version", t("versionSort")],
    ["validated", t("newest")], ["value", t("metricSort")]], null, "system");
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

function systemName(id) {
  const system = registry.systems.find(item => item.id === id);
  return system ? localizedName(system) : id;
}

function safeLink(href, label) {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const link = element("a", label);
    link.href = url.href;
    link.rel = "noopener noreferrer";
    return link;
  } catch {
    return null;
  }
}

function singleMetric(rows) {
  return new Set(rows.map(analysis.metricKey)).size === 1;
}

function renderResults() {
  if (!registry) return;
  const [version, mode, metric, cohort, sort] = filters.map(control => control.value);
  const rows = verified.filter(row => matchesFilters(row) && (!version || row.version === version)
    && (!mode || row.mode === mode) && (!metric || analysis.metricKey(row) === metric)
    && (!cohort || analysis.cohortKey(row) === cohort));
  const canSortValue = !!cohort && singleMetric(rows);
  filters[4].querySelector('[value="value"]').disabled = !canSortValue;
  if (sort === "value" && !canSortValue) filters[4].value = "system";
  rows.sort((a, b) => {
    const grouping = analysis.cohortKey(a).localeCompare(analysis.cohortKey(b));
    if (grouping) return grouping;
    if (sort === "value" && canSortValue) return a.higherIsBetter ? b.value - a.value : a.value - b.value;
    if (sort === "version") return a.version.localeCompare(b.version, language, {numeric: true});
    if (sort === "validated") return b.lastValidation.localeCompare(a.lastValidation);
    return systemName(a.systemId).localeCompare(systemName(b.systemId), language);
  });
  if (!systemFilter.value && !version && !mode && !metric && !cohort) {
    for (const market of registry.markets) {
      if (matchesFilters({ marketId: market.id }) && !rows.some(row => row.marketId === market.id)) {
        rows.push({ marketId: market.id, status: market.status });
      }
    }
  }

  let lastCohort;
  const tableRows = rows.flatMap(row => {
    const group = row.runId && analysis.cohortKey(row);
    const tr = document.createElement("tr");
    const market = element("td", "");
    market.append(element("bdi", row.marketId));
    const systemCell = element("td", "—");
    if (row.systemId) {
      const profileLink = element("a", systemName(row.systemId));
      profileLink.href = `#profile-${encodeURIComponent(row.systemId)}`;
      systemCell.replaceChildren(profileLink);
    }
    tr.append(market, systemCell,
      element("td", row.version ?? "—"),
      element("td", modes[row.mode] ? translate(modes[row.mode]) : "—"),
      element("td", row.runId ? `${analysis.label(row, language)} · ${number(row.value)} ${row.unit}` : "—"),
      element("td", row.runId ? `${row.start.slice(0, 10)} – ${row.end.slice(0, 10)}` : "—"));
    const status = document.createElement("td");
    status.append(statusBadge(row.status));
    tr.append(status);
    const evidenceCell = element("td", "—");
    if (row.runId) {
      const link = element("a", t("evidence"));
      link.href = `#evidence-${encodeURIComponent(row.runId)}`;
      evidenceCell.replaceChildren(link);
    }
    tr.append(evidenceCell);
    if (!group || lastCohort === group) return [tr];
    lastCohort = group;
    const groupRow = document.createElement("tr");
    const heading = element("td", analysis.cohortOptions([row])[0][1], "cohort-heading");
    heading.colSpan = 8;
    groupRow.append(heading);
    return [groupRow, tr];
  });
  if (!tableRows.length) {
    const tr = document.createElement("tr");
    const cell = element("td", t("emptyRows"));
    cell.colSpan = 8;
    tr.append(cell);
    tableRows.push(tr);
  }
  byId("leaderboard-rows").replaceChildren(...tableRows);
  byId("result-count").textContent = `${t("rows")} · ${number(rows.length)}`;

  const evidence = registry.evidence.filter(item => item.status === "VERIFIED" && matchesFilters(item));
  if (!evidence.length) {
    byId("evidence-content").replaceChildren(element("p", t("emptyEvidence"), "muted"));
    return;
  }

  const list = element("div", "", "evidence-records");
  for (const item of evidence) {
    const record = document.createElement("article");
    record.id = `evidence-${item.runId}`;
    record.setAttribute("tabindex", "-1");
    record.append(element("h3", `${systemName(item.systemId)} · ${item.version} · ${item.marketId}`), statusBadge(item.status));
    const metadata = element("dl", "");
    const entries = [
      ["protocol", item.protocolVersion], ["tested", item.testDate], ["period", `${item.start} – ${item.end}`],
      ["receipt", item.lastReceipt], ["validation", item.lastValidation], ["sourceRevision", item.sourceRevision],
      ["systemRevision", item.systemRevision], ["freshness", item.freshness], ["inputHash", item.inputDigest],
      ["methodology", item.method], ["limitations", item.limitations], ["reproducibility", item.reproducibility],
      ["correction", item.correctionReason], ["missingData", item.missingData],
      ["abstentions", Number.isInteger(item.abstentions) ? number(item.abstentions) : ""]
    ];
    entries.filter(([, value]) => value).forEach(([key, value]) => {
      metadata.append(element("dt", t(key)), element("dd", value));
    });
    record.append(metadata);
    const link = item.artifactUrl && safeLink(item.artifactUrl, t("source"));
    if (link) record.append(link);
    list.append(record);
  }
  byId("evidence-content").replaceChildren(list);
}

function profiles() {
  const query = byId("profile-search").value.trim().toLocaleLowerCase(language);
  const expanded = new Set([...document.querySelectorAll("#profiles details[open]")].map(card => card.id));
  const matching = registry.systems.filter(system =>
    [localizedName(system), system.name.en, system.owner, system.category].some(value => value?.toLocaleLowerCase(language).includes(query))
  );
  byId("profiles").replaceChildren(...(matching.length ? matching.map(system => {
    const card = document.createElement("details");
    card.className = "profile";
    card.id = `profile-${system.id}`;
    card.open = expanded.has(card.id) || location.hash === `#${card.id}`;
    const summary = document.createElement("summary");
    summary.append(element("strong", localizedName(system)), statusBadge(system.status));
    const info = document.createElement("dl");
    const entries = [
      ["owner", system.owner], ["architecture", system.architecture === "Unknown" ? t("unknown") : system.architecture],
      ["openness", system.openness], ["markets", system.markets?.join(", ")], ["identity", system.identityStatus],
      ["reviewed", system.reviewDate], ["claimStatus", system.status]
    ];
    ["analysis_engine", "models_used", "dependencies", "data_sources", "infrastructure", "access_api", "capabilities"]
      .forEach(key => entries.push([key, system.technicalProfile?.[key]]));
    entries.forEach(([key, value]) => info.append(element("dt", t(key)), element("dd", value || t("unknown"))));
    card.append(summary, element("p", language === "fa" ? system.categoryFa ?? system.category : system.category), info);
    if (system.sources?.length) {
      const list = element("ul", "");
      for (const source of system.sources) {
        const link = safeLink(source, source);
        if (link) {
          const item = element("li", "");
          item.append(link);
          list.append(item);
        }
      }
      card.append(element("strong", t("official")), list);
    }
    if (system.releases?.length) {
      card.append(element("p", system.releases.map(release => `${release.version} · ${release.released}`).join(" / ")));
    }
    const claimSource = system.claimEvidenceUrl && safeLink(system.claimEvidenceUrl, t("source"));
    if (claimSource) card.append(claimSource);
    return card;
  }) : [element("p", t("noProfiles"), "muted")]));
}

function analysisOptions() {
  const legend = element("legend", t("systems"));
  byId("compare-systems").replaceChildren(legend, ...registry.systems.map(system => {
    const label = element("label", "");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = system.id;
    input.checked = selectedSystems.has(system.id);
    input.addEventListener("change", () => {
      if (input.checked) selectedSystems.add(system.id);
      else selectedSystems.delete(system.id);
      renderAnalysis();
    });
    label.append(input, element("span", localizedName(system)));
    return label;
  }));
  fillSelect(byId("evolution-system"), registry.systems.map(system => [system.id, localizedName(system)]), t("choose"));
  const views = keys => keys.map(key => [key, translate(analysis.choices[key])]);
  fillSelect(byId("compare-chart"), views(["bar", "matrix", "heat", "radar", "scatter"]), null, "bar");
  fillSelect(byId("evolution-chart"), views(["timeline", "versions", "line"]), null, "timeline");
}

function renderAnalysis() {
  const current = registry.systems.find(system => system.id === byId("evolution-system").value);
  for (const prefix of ["compare", "evolution"]) {
    const compare = prefix === "compare";
    const type = byId(`${prefix}-chart`).value;
    const possible = verified.filter(row => compare ? selectedSystems.has(row.systemId) : row.systemId === current?.id);
    const cohort = byId(`${prefix}-cohort`);
    fillSelect(cohort, analysis.cohortOptions(possible), t("choose"));
    const rows = cohort.value ? possible.filter(row => analysis.cohortKey(row) === cohort.value) : [];
    const metric = byId(`${prefix}-metric`);
    const options = analysis.metricOptions(rows, language);
    fillSelect(metric, options, t("choose"));
    const second = byId("compare-secondary");
    if (compare) {
      second.parentElement.hidden = type !== "scatter";
      fillSelect(second, options.filter(([key]) => key !== metric.value), t("choose"));
    }
    const style = getComputedStyle(document.documentElement);
    analysis.render(byId(`${prefix}-output`), {
      type, rows, metric: metric.value, secondary: second.value, releases: current?.releases,
      names: row => compare ? `${systemName(row.systemId)} / ${row.version}` : row.version,
      theme: { text: style.getPropertyValue("--muted"), grid: style.getPropertyValue("--line") },
      strings: { language, number, release: t("version"), delta: t("delta"), points: t("points"),
        noReleases: t("noReleases"), empty: t("noComparable"), duplicate: t("duplicate"), source: t("source") }
    });
  }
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
    const verifiedRuns = new Set(verified.map(row => row.runId));
    byId("run-count").textContent = number(verifiedRuns.size);
    byId("system-count").textContent = number(registry.systems.length);
    byId("release-count").textContent = number(registry.systems.reduce((count, system) => count + (system.releases?.length ?? 0), 0));
    byId("evidence-count").textContent = number(registry.evidence.filter(item => item.status === "VERIFIED").length);
    byId("references").replaceChildren(...(registry.references ?? []).map(item => safeLink(item.url, item.name)).filter(Boolean));
    renderFilters();
    renderMarkets();
    renderResults();
    profiles();
    analysisOptions();
    renderAnalysis();
  } else {
    byId("market-count").textContent = "—";
    byId("run-count").textContent = "—";
  }
  byId("load-error").hidden = !loadFailed;
  byId("load-error").textContent = loadFailed ? t("loadError") : "";
}

function highlightSection() {
  const target = location.hash || "#overview";
  const active = target.startsWith("#evidence-") ? "#evidence" : target.startsWith("#profile-") ? "#registry" : target;
  document.querySelectorAll("nav a").forEach(link => {
    if (link.getAttribute("href") === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  if (active === "#registry" && target !== active && registry) {
    byId("profile-search").value = "";
    profiles();
    byId(target.slice(1))?.scrollIntoView();
  }
}

try {
  if (localStorage.getItem("mt-bench-language") === "fa") language = "fa";
} catch {
  // The current page still works when browser storage is restricted.
}
try {
  document.documentElement.dataset.theme = localStorage.getItem("mt-bench-theme") === "light" ? "light" : "dark";
} catch {
  document.documentElement.dataset.theme = "dark";
}
function themeState() {
  byId("theme").setAttribute("aria-pressed", String(document.documentElement.dataset.theme === "dark"));
}
themeState();
byId("theme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  themeState();
  try { localStorage.setItem("mt-bench-theme", root.dataset.theme); } catch { /* Storage is optional. */ }
  if (registry) renderAnalysis();
});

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
filters.forEach(control => control.addEventListener("change", renderResults));
byId("profile-search").addEventListener("input", () => { if (registry) profiles(); });
document.querySelectorAll(".analysis-controls select").forEach(control =>
  control.addEventListener("change", () => { if (registry) renderAnalysis(); }));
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
    verified = analysis.eligible(data);
    render();
    if (location.hash.startsWith("#evidence-") || location.hash.startsWith("#profile-")) {
      byId(location.hash.slice(1))?.scrollIntoView();
    }
  })
  .catch(() => {
    registry = undefined;
    loadFailed = true;
    render();
  });
