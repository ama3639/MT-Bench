"use strict";

window.MTAnalysis = (() => {
  const choices = {
    bar: ["Bar chart", "نمودار میله‌ای"], line: ["Line chart", "نمودار خطی"],
    radar: ["Radar chart", "نمودار راداری"], heat: ["Heatmap", "نقشه حرارتی"],
    scatter: ["Scatter plot", "نمودار پراکندگی"], matrix: ["Performance matrix", "ماتریس عملکرد"],
    timeline: ["Release timeline", "خط زمانی انتشار"], versions: ["Version comparison", "مقایسه نسخه‌ها"]
  };
  const cohortFields = ["marketId", "mode", "protocolVersion", "protocolDigest", "datasetRevision",
    "datasetDigest", "start", "end", "engine"];
  const colors = ["#16856a", "#377acb", "#aa5aaf", "#b66829", "#927631", "#467b90"];

  function cohortKey(row) {
    return JSON.stringify(cohortFields.map(field => row[field]));
  }

  function eligible(registry) {
    const evidence = new Map(registry.evidence.filter(item => item.status === "VERIFIED").map(item => [item.runId, item]));
    return registry.results.filter(row => {
      const record = evidence.get(row.runId);
      return row.status === "VERIFIED" && !!record && Number.isFinite(row.value) && row.unit && row.id
        && Number.isInteger(row.denominator) && row.denominator > 0
        && cohortFields.every(field => typeof row[field] === "string" && row[field] && row[field] === record[field])
        && [row.systemId, row.version].every(Boolean) && row.systemId === record.systemId && row.version === record.version;
    });
  }

  function cohortOptions(rows) {
    return [...new Map(rows.map(row => [
      cohortKey(row),
      `${row.marketId} · ${row.mode} · ${row.protocolVersion} · ${row.datasetRevision} · ${row.datasetDigest.slice(0, 8)} · ${row.start.slice(0, 10)} – ${row.end.slice(0, 10)}`
    ])).entries()];
  }

  function metricKey(row) {
    return JSON.stringify([row.id, row.unit, row.domain, row.higherIsBetter]);
  }

  function label(row, language) {
    const names = {
      "prediction-coverage": ["Prediction coverage", "پوشش پیش‌بینی"],
      "directional-balanced-accuracy": ["Directional balanced accuracy", "دقت متوازن جهت"]
    };
    return names[row.id]?.[language === "fa" ? 1 : 0] ?? row.id;
  }

  function metricOptions(rows, language) {
    return [...new Map(rows.map(row => [metricKey(row), `${label(row, language)} (${row.unit})`])).entries()];
  }

  function node(tag, text, className) {
    const item = document.createElement(tag);
    item.textContent = text;
    if (className) item.className = className;
    return item;
  }

  function table(headers, rows, heat = false) {
    const frame = node("div", "", "table-wrap");
    frame.tabIndex = 0;
    const table = document.createElement("table");
    const head = table.createTHead().insertRow();
    headers.forEach(label => {
      const th = node("th", label);
      th.scope = "col";
      head.append(th);
    });
    const body = table.createTBody();
    rows.forEach(values => {
      const tr = body.insertRow();
      values.forEach((value, index) => {
        const cell = tr.insertCell();
        cell.textContent = value.text ?? value;
        if (heat && index && value.unit === "%" && value.amount >= 0 && value.amount <= 100) {
          cell.style.backgroundColor = `color-mix(in srgb, var(--accent-bright) ${Math.round(value.amount * .4)}%, var(--surface))`;
        }
      });
    });
    frame.append(table);
    return frame;
  }

  function graph(type, series, metrics, strings, theme, direction) {
    const host = node("div", "", "chart-area");
    const canvas = document.createElement("canvas");
    canvas.width = 820;
    canvas.height = 290;
    canvas.setAttribute("aria-hidden", "true");
    host.append(canvas);
    const context = canvas.getContext("2d");
    const {width, height} = canvas;
    const left = 70, right = width - 38, top = 26, bottom = height - 48;
    context.direction = direction;
    context.font = "15px system-ui";
    context.textAlign = "center";
    context.fillStyle = theme.text;
    const xAt = index => left + (right - left) * ((index + .5) / series.length);
    const rows = series.map(item => item.values.get(metrics[0]));
    const point = (x, y, color) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, 5, 0, Math.PI * 2);
      context.fill();
    };
    if (type === "radar") {
      const radius = 95, cx = width / 2, cy = height / 2;
      const polar = (index, portion) => {
        const angle = -Math.PI / 2 + index * Math.PI * 2 / metrics.length;
        return [cx + radius * portion * Math.cos(angle), cy + radius * portion * Math.sin(angle)];
      };
      [0.25, 0.5, 0.75, 1].forEach(level => {
        context.beginPath();
        metrics.forEach((_, i) => context.lineTo(...polar(i, level)));
        context.closePath();
        context.strokeStyle = theme.grid;
        context.stroke();
      });
      metrics.forEach((key, i) => context.fillText(strings.metrics.get(key), ...polar(i, 1.22), 205));
      series.forEach((item, index) => {
        context.beginPath();
        metrics.forEach((key, i) => context.lineTo(...polar(i, item.values.get(key).value / 100)));
        context.closePath();
        context.strokeStyle = colors[index % colors.length];
        context.lineWidth = 2;
        context.stroke();
      });
      return host;
    }
    const values = rows.map(row => row.value);
    const axes = type === "scatter" ? series.map(item => item.values.get(metrics[1]).value) : values;
    const low = Math.min(0, ...axes), high = Math.max(1, ...axes);
    const y = value => bottom - (value - low) / (high - low) * (bottom - top);
    for (let tick = 0; tick <= 4; tick++) {
      const value = low + (high - low) * tick / 4;
      const vertical = y(value);
      context.strokeStyle = theme.grid;
      context.beginPath();
      context.moveTo(left, vertical);
      context.lineTo(right, vertical);
      context.stroke();
      context.fillStyle = theme.text;
      context.fillText(strings.number(value), 36, vertical + 4);
    }
    if (type === "scatter") {
      const xLow = Math.min(0, ...values), xHigh = Math.max(1, ...values);
      series.forEach((item, index) => {
        const x = left + (right - left) * (values[index] - xLow) / (xHigh - xLow);
        point(x, y(axes[index]), colors[index % colors.length]);
      });
      context.fillStyle = theme.text;
      context.fillText(strings.metrics.get(metrics[0]), width / 2, bottom + 28);
      context.fillText(strings.metrics.get(metrics[1]), width / 2, top - 8);
    } else if (type === "line") {
      context.beginPath();
      series.forEach((_, index) => context.lineTo(xAt(index), y(values[index])));
      context.strokeStyle = colors[0];
      context.lineWidth = 2;
      context.stroke();
      series.forEach((_, index) => point(xAt(index), y(values[index]), colors[0]));
    } else {
      const barWidth = Math.min(70, (right - left) / (series.length * 1.9));
      series.forEach((_, index) => {
        context.fillStyle = colors[index % colors.length];
        const valueY = y(values[index]), zeroY = y(0);
        context.fillRect(xAt(index) - barWidth / 2, Math.min(valueY, zeroY), barWidth, Math.abs(valueY - zeroY));
      });
    }
    if (type !== "scatter") {
      context.fillStyle = theme.text;
      series.forEach((item, index) => context.fillText(item.name, xAt(index), bottom + 24, (right - left) / series.length - 6));
    }
    return host;
  }

  function render(output, config) {
    const { type, rows, names, strings, releases, theme } = config;
    if (type === "timeline") {
      if (!releases?.length) {
        output.replaceChildren(node("p", strings.noReleases, "muted"));
        return;
      }
      const list = node("ol", "", "timeline");
      [...releases].sort((a, b) => a.released.localeCompare(b.released)).forEach(release => {
        const item = node("li", `${release.released} · ${release.version}`);
        if (typeof release.source === "string" && release.source.startsWith("https://")) {
          const link = node("a", strings.source);
          link.href = release.source;
          link.rel = "noopener noreferrer";
          item.append(" · ", link);
        }
        list.append(item);
      });
      output.replaceChildren(list);
      return;
    }
    const seriesByKey = new Map();
    for (const row of rows) {
      const key = JSON.stringify([row.systemId, row.version]);
      if (!seriesByKey.has(key)) seriesByKey.set(key, {name: names(row), version: row.version, values: new Map()});
      const item = seriesByKey.get(key);
      const metric = metricKey(row);
      // Duplicate runs for a release and metric require an explicit run selection.
      if (item.values.has(metric)) {
        output.replaceChildren(node("p", strings.duplicate, "muted"));
        return;
      }
      item.values.set(metric, row);
    }
    let series = [...seriesByKey.values()];
    const available = new Map(metricOptions(rows, strings.language));
    let active = [...available.keys()];
    if (type === "bar" || type === "line" || type === "versions") {
      active = config.metric && available.has(config.metric) ? [config.metric] : [];
    }
    if (type === "scatter") {
      active = [config.metric, config.secondary].filter((key, index, keys) =>
        available.has(key) && keys.indexOf(key) === index);
    }
    if (type === "radar" || type === "heat") {
      active = active.filter(key => series.every(item => {
        const row = item.values.get(key);
        return row?.unit === "%" && row.value >= 0 && row.value <= 100;
      }));
    }
    const minimumMetrics = ({radar: 3, scatter: 2})[type] ?? 1;
    if (series.length < 2 || active.length < minimumMetrics || series.some(item => active.some(key => !item.values.has(key))) && type !== "matrix") {
      output.replaceChildren(node("p", strings.empty, "muted"));
      return;
    }
    if (type === "line" || type === "versions") {
      const dates = new Map((releases ?? []).map(release => [release.version, release.released]));
      if (series.some(item => !dates.has(item.version))) {
        output.replaceChildren(node("p", strings.noReleases, "muted"));
        return;
      }
      series = series.sort((a, b) => dates.get(a.version).localeCompare(dates.get(b.version)));
    }
    const headers = [strings.release, ...active.map(key => available.get(key))];
    const tabular = series.map((item, index) => [
      item.name,
      ...active.map(key => {
        const row = item.values.get(key);
        return row ? {text: `${strings.number(row.value)} ${row.unit}`, amount: row.value, unit: row.unit} : "—";
      }),
      ...(type === "versions" ? [
        index ? `${strings.number(item.values.get(active[0]).value - series[index - 1].values.get(active[0]).value)} ${item.values.get(active[0]).unit === "%" ? strings.points : item.values.get(active[0]).unit}` : "—"
      ] : [])
    ]);
    if (type === "versions") headers.push(strings.delta);
    output.replaceChildren(table(headers, tabular, type === "heat"));
    if (["radar", "bar", "line", "scatter"].includes(type)) {
      output.prepend(graph(type, series, active, {...strings, metrics: available}, theme, document.dir));
    }
  }

  return {choices, cohortKey, cohortOptions, eligible, label, metricKey, metricOptions, render};
})();
