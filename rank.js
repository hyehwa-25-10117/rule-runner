const Ranking = (() => {
  const KEY = "rule-runner-ranking-v2";

  const sortFn = (a, b) => b.score - a.score || a.timeMs - b.timeMs || a.at - b.at;

  function load() {
    try {
      const list = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function local(name, score, timeMs) {
    const entry = { name, score, timeMs, at: Date.now() };
    const list = load();
    list.push(entry);
    list.sort(sortFn);
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, 500)));
    } catch {}
    return {
      ok: true,
      rank: list.indexOf(entry) + 1,
      total: list.length,
      top: list.slice(0, 10).map((e) => ({ name: e.name, score: e.score, me: e === entry }))
    };
  }

  async function server(name, score, timeMs) {
    const r = await window.sb.rpc("rule_runner_submit", { p_device: window.sb.device, p_name: name, p_score: score, p_time_ms: timeMs });
    if (!r.ok) return { ok: false, message: r.message };
    const d = r.data || {};
    return {
      ok: true,
      rank: Number(d.rank),
      total: Number(d.total),
      top: (d.top || []).map((e) => ({ name: String(e.name), score: Number(e.score), me: e.id === d.id }))
    };
  }

  return {
    get shared() {
      return !!window.sb;
    },
    add(name, score, timeMs) {
      return window.sb ? server(name, score, timeMs) : Promise.resolve(local(name, score, timeMs));
    }
  };
})();

const Dex = (() => {
  const KEY = "rule-runner-dex";
  let found;
  try {
    found = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  } catch {
    found = new Set();
  }
  return {
    has: (id) => found.has(id),
    add(id) {
      if (found.has(id)) return false;
      found.add(id);
      try {
        localStorage.setItem(KEY, JSON.stringify([...found]));
      } catch {}
      return true;
    }
  };
})();
