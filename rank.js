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

  return {
    async add(name, score, timeMs) {
      const entry = { name, score, timeMs, at: Date.now() };
      const list = load();
      list.push(entry);
      list.sort(sortFn);
      try {
        localStorage.setItem(KEY, JSON.stringify(list.slice(0, 500)));
      } catch {}
      return { rank: list.indexOf(entry) + 1, total: list.length, top: list.slice(0, 10), entry };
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
