// Статистика нестабильных браузерных тестов.
//
// Смотрит прошлые запуски «Проверки» на GitHub и считает, какие e2e-тесты падали, как часто
// и падали ли они там, где код не менялся. Главный признак «виноват тест, а не код»:
//   • тест упал и прошёл на одном и том же коммите (перезапуск проверки);
//   • тест упал на main сразу после слияния, хотя в PR перед слиянием прошёл;
//   • тест падал в разных, не связанных между собой PR.
//
// Запуск у себя:  GITHUB_TOKEN=$(gh auth token) npm run flaky        (или просто npm run flaky, если есть gh)
//   --runs 150        сколько последних запусков смотреть
//   --current FILE    JSON-отчёт Playwright текущего запуска: показать историю только упавших сейчас тестов
//   --out FILE        дописать отчёт в файл (в CI это $GITHUB_STEP_SUMMARY)
// В CI отчёт появляется на странице запуска (Summary), если браузерные тесты упали.

import { execFileSync } from 'node:child_process';
import { readFileSync, appendFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const MAX_RUNS = Number(opt('--runs', 150));
const CURRENT = opt('--current');
const OUT = opt('--out');
const REPO = process.env.GITHUB_REPOSITORY || repoFromGit();
const WORKFLOW = 'check.yml';
const E2E_STEP = /npm run e2e/;
const SELF_RUN = process.env.GITHUB_RUN_ID;

function repoFromGit() {
  const url = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
  return url.replace(/^.*github\.com[:/]/, '').replace(/\.git$/, '');
}

async function api(path) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', maxBuffer: 64 << 20 }));
  const res = await fetch(`https://api.github.com/${path}`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status} на ${path}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

// «tests/e2e/road.e2e.js:45:5 › уровень 4: Рынок › во время поездки… ───» → файл и название без номера строки
function parseTestLine(line) {
  const m = line.trim().replace(/[\s─]+$/, '').match(/^(?:\[[^\]]+\] › )?(\S+?\.e2e\.js):\d+:\d+ › (.+)$/);
  return m && { file: m[1], title: m[2].trim() };
}
const keyOf = t => `${t.file} › ${t.title}`;
// разные уровни одного и того же теста — одна группа: «уровень 4: Рынок › …» → «уровень N › …»
const groupOf = t => `${t.file} › ${t.title.replace(/уровень \d+(?:: [^›]+(?= › ))?/gi, 'уровень N').trim()}`;

// итог Playwright из аннотации «🎭 Playwright Run Summary»: списки упавших и нестабильных, число прошедших
function parseSummary(msg) {
  const out = { failed: [], flaky: [], passed: 0 };
  let list = null;
  for (const line of msg.split('\n')) {
    const head = line.match(/^\s*(\d+) (failed|flaky|passed|skipped|did not run|interrupted)/);
    if (head) {
      list = head[2] === 'failed' ? out.failed : head[2] === 'flaky' ? out.flaky : null;
      if (head[2] === 'passed') out.passed = Number(head[1]);
      continue;
    }
    const t = list && parseTestLine(line);
    if (t) list.push(t);
  }
  return out;
}

// первая строка ошибки упавшего теста, чтобы было видно, на чём именно он спотыкается
function firstError(msg) {
  const lines = msg.split('\n').map(s => s.trim()).filter(Boolean);
  const err = lines.find(s => /^Error:|^TimeoutError:|^Test timeout/.test(s));
  return err ? err.replace(/^Error:\s*/, '').slice(0, 140) : '';
}

async function collectRuns() {
  const runs = [];
  for (let page = 1; runs.length < MAX_RUNS && page <= 10; page++) {
    const r = await api(`repos/${REPO}/actions/workflows/${WORKFLOW}/runs?per_page=100&page=${page}`);
    if (!r.workflow_runs.length) break;
    runs.push(...r.workflow_runs.filter(x => String(x.id) !== SELF_RUN && x.status === 'completed'));
  }
  return runs.slice(0, MAX_RUNS);
}

// один запуск = одна попытка проверки одного коммита; перезапуски — отдельные попытки того же коммита
async function collectAttempts(runs) {
  const attempts = [];
  for (const run of runs) {
    for (let n = 1; n <= run.run_attempt; n++) {
      const { jobs } = await api(`repos/${REPO}/actions/runs/${run.id}/attempts/${n}/jobs?per_page=100`);
      for (const job of jobs) {
        const step = (job.steps || []).find(s => E2E_STEP.test(s.name));
        if (!step || !['success', 'failure'].includes(step.conclusion)) continue; // e2e не запускались
        const notes = await api(`repos/${REPO}/check-runs/${job.id}/annotations?per_page=100`);
        const summary = notes.find(a => /Playwright Run Summary/.test(a.title || ''));
        if (!summary) continue;
        const errors = {};
        for (const a of notes) {
          const t = a.annotation_level === 'failure' && parseTestLine(a.title || '');
          if (t) errors[a.path + '|' + t.title.slice(0, 40)] = firstError(a.message || '');
        }
        const s = parseSummary(summary.message || '');
        attempts.push({
          run, attempt: n, sha: run.head_sha, branch: run.head_branch, event: run.event,
          date: (job.completed_at || run.created_at).slice(0, 10),
          url: `${run.html_url}/attempts/${n}`, ...s,
          errorOf: t => errors[t.file + '|' + t.title.slice(0, 40)] || '',
        });
      }
    }
  }
  return attempts;
}

// второй родитель merge-коммита на main — это последний коммит PR, который проверялся перед слиянием
async function prHeadOf(sha, cache) {
  if (!cache.has(sha)) {
    const c = await api(`repos/${REPO}/commits/${sha}`).catch(() => null);
    cache.set(sha, c && c.parents.length > 1 ? c.parents[1].sha : null);
  }
  return cache.get(sha);
}

async function analyse(attempts) {
  const tests = new Map(); // ключ теста → статистика
  const get = (t) => {
    const k = keyOf(t);
    if (!tests.has(k)) tests.set(k, { ...t, group: groupOf(t), fails: 0, flaky: 0, sameCode: 0, afterMerge: 0, branches: new Set(), last: '', lastUrl: '', errors: new Map() });
    return tests.get(k);
  };
  const failedOn = new Map(); // sha → тесты, упавшие на этом коммите
  const greenOn = new Map();  // sha → были ли попытки, где тест не упал
  for (const a of attempts) {
    const fset = new Set(a.failed.map(keyOf));
    if (!failedOn.has(a.sha)) failedOn.set(a.sha, []);
    failedOn.get(a.sha).push(fset);
    for (const t of a.failed) {
      const s = get(t);
      s.fails++;
      s.branches.add(a.branch);
      if (a.date >= s.last) { s.last = a.date; s.lastUrl = a.url; }
      const e = a.errorOf(t);
      if (e) s.errors.set(e, (s.errors.get(e) || 0) + 1);
    }
    for (const t of a.flaky) get(t).flaky++;
  }
  // упал и прошёл на одном коммите: среди попыток этого коммита есть такая, где теста нет в упавших
  for (const s of tests.values()) {
    const k = keyOf(s);
    for (const [, sets] of failedOn) {
      if (sets.length > 1 && sets.some(f => f.has(k)) && sets.some(f => !f.has(k))) s.sameCode++;
    }
  }
  // упал на main после слияния, а в PR этот же тест прошёл
  const cache = new Map();
  for (const a of attempts) {
    if (a.event !== 'push' || !a.failed.length) continue;
    const head = await prHeadOf(a.sha, cache);
    const prSets = head && failedOn.get(head);
    if (!prSets) continue;
    for (const t of a.failed) if (prSets.some(f => !f.has(keyOf(t)))) get(t).afterMerge++;
  }
  return [...tests.values()];
}

const verdict = s => {
  if (s.sameCode || s.afterMerge || s.flaky) return '🟠 скорее всего тест';
  if (s.branches.size >= 2) return '🟡 вероятно тест';
  return '⚪ пока мало данных';
};
const why = s => [
  s.sameCode && `падал и проходил на одном коммите: ${s.sameCode}`,
  s.afterMerge && `упал на main после зелёного PR: ${s.afterMerge}`,
  s.flaky && `прошёл со второй попытки: ${s.flaky}`,
  s.branches.size >= 2 && `в разных ветках: ${s.branches.size}`,
].filter(Boolean).join('; ');
const topError = s => [...s.errors].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
const cell = s => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

function currentFailures(file) {
  if (!file || !existsSync(file)) return null;
  const report = JSON.parse(readFileSync(file, 'utf8'));
  const failed = [];
  const walk = (suite, path) => {
    const here = suite.title && !/\.e2e\.js$/.test(suite.title) ? [...path, suite.title] : path;
    for (const spec of suite.specs || []) {
      const bad = spec.tests.some(t => ['unexpected', 'flaky'].includes(t.status));
      if (bad) failed.push({ file: 'tests/e2e/' + spec.file.replace(/^.*tests\/e2e\//, ''), title: [...here, spec.title].join(' › ') });
    }
    for (const s of suite.suites || []) walk(s, here);
  };
  for (const s of report.suites || []) walk(s, []);
  return failed;
}

async function main() {
  const current = currentFailures(CURRENT);
  if (current && !current.length) { console.log('Сейчас ни один браузерный тест не упал — отчёт не нужен.'); return; }

  const runs = await collectRuns();
  const attempts = await collectAttempts(runs);
  const stats = await analyse(attempts);
  const total = attempts.length;
  const lines = [];
  const p = s => lines.push(s);

  if (current) {
    p(`## Упавшие сейчас браузерные тесты: что о них говорит история`);
    p('');
    p(`История — ${total} прошлых запусков e2e (${runs.length} проверок с перезапусками).`);
    p('');
    p('| Тест | Падал раньше | Признаки | Вывод |');
    p('|---|---|---|---|');
    for (const t of current) {
      const s = stats.find(x => keyOf(x) === keyOf(t));
      const same = stats.filter(x => x.group === groupOf(t) && keyOf(x) !== keyOf(t)).reduce((n, x) => n + x.fails, 0);
      if (!s) {
        p(`| ${cell(keyOf(t))} | ни разу${same ? ` (тот же тест на других уровнях: ${same})` : ''} | — | ${same ? '🟡 вероятно тест' : '🔴 скорее всего код: раньше не падал'} |`);
      } else {
        p(`| ${cell(keyOf(t))} | ${s.fails} из ${total}${same ? ` (+${same} на других уровнях)` : ''} | ${cell(why(s) || '—')} | ${verdict(s)} |`);
      }
    }
    p('');
    p('Если вывод «скорее всего тест» — проверку можно перезапустить (Re-run failed jobs): код тут, скорее всего, ни при чём. Если «скорее всего код» — смотрите, что поменялось в PR.');
  } else {
    p(`## Нестабильные браузерные тесты`);
    p('');
    p(`Просмотрено ${total} запусков e2e (${runs.length} проверок с перезапусками). В ${attempts.filter(a => a.failed.length).length} из них что-то упало.`);
    p('');
    if (!stats.length) p('Ни один тест не падал.');
    else {
      p('| Тест | Падений | Признаки | Вывод | Последний раз | Чаще всего ошибка |');
      p('|---|---|---|---|---|---|');
      stats.sort((a, b) => (b.sameCode + b.afterMerge) - (a.sameCode + a.afterMerge) || b.fails - a.fails);
      for (const s of stats) {
        p(`| ${cell(keyOf(s))} | ${s.fails} (${Math.round((100 * s.fails) / total)}%) | ${cell(why(s) || '—')} | ${verdict(s)} | [${s.last}](${s.lastUrl}) | ${cell(topError(s))} |`);
      }
      const groups = new Map();
      for (const s of stats) groups.set(s.group, (groups.get(s.group) || 0) + s.fails);
      if ([...groups.values()].some(n => n > 1)) {
        p('');
        p('### По тестам, без разбивки на уровни');
        p('');
        p('| Тест | Падений |');
        p('|---|---|');
        for (const [g, n] of [...groups].sort((a, b) => b[1] - a[1])) p(`| ${cell(g)} | ${n} |`);
      }
    }
  }
  const text = lines.join('\n') + '\n';
  if (OUT) appendFileSync(OUT, text);
  console.log(text);
}

main().catch(e => { console.error('Не удалось собрать статистику:', e.message); process.exitCode = 1; });
