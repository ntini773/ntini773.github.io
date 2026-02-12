/* ═══════════════════════════════════════════════════════
   GitHub Terminal — Live activity feed from GitHub API
   ═══════════════════════════════════════════════════════ */

const GITHUB_USER = 'ntini773';
const CACHE_KEY = 'gh-terminal-cache';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

export function initTerminal() {
    const container = document.getElementById('githubTerminal');
    if (!container) return;

    renderShell(container);
    loadAndDisplay(container);
}

function renderShell(container) {
    container.innerHTML = `
    <div class="terminal__header">
      <div class="terminal__dots">
        <span class="terminal__dot terminal__dot--red"></span>
        <span class="terminal__dot terminal__dot--yellow"></span>
        <span class="terminal__dot terminal__dot--green"></span>
      </div>
      <span class="terminal__title">nitin@portfolio ~ /github</span>
    </div>
    <div class="terminal__body" id="terminalBody">
      <div class="terminal__line">
        <span class="terminal__prompt">$</span>
        <span class="terminal__cmd">gh activity --user ${GITHUB_USER}</span>
      </div>
      <div class="terminal__line terminal__line--dim">
        <span>Connecting to GitHub API...</span>
        <span class="terminal__cursor">█</span>
      </div>
    </div>
  `;
}

async function loadAndDisplay(container) {
    const body = container.querySelector('#terminalBody');

    try {
        const data = await fetchGitHubData();
        body.innerHTML = '';

        // Header command
        addLine(body, `<span class="terminal__prompt">$</span> <span class="terminal__cmd">gh activity --user ${GITHUB_USER}</span>`);

        // Stats
        addLine(body, '');
        addLine(body, `<span class="terminal__accent">╭─ Profile ─────────────────────────╮</span>`);
        addLine(body, `<span class="terminal__accent">│</span>  Repos: <span class="terminal__value">${data.publicRepos}</span>  │  Followers: <span class="terminal__value">${data.followers}</span>`);
        addLine(body, `<span class="terminal__accent">╰───────────────────────────────────╯</span>`);

        // Top repos
        addLine(body, '');
        addLine(body, `<span class="terminal__prompt">$</span> <span class="terminal__cmd">gh repos --sort updated --limit 5</span>`);
        addLine(body, '');

        if (data.repos.length) {
            data.repos.forEach((repo) => {
                const stars = repo.stargazers_count > 0 ? ` ★${repo.stargazers_count}` : '';
                const lang = repo.language ? `<span class="terminal__lang">[${repo.language}]</span>` : '';
                addLine(body, `  <span class="terminal__repo">${repo.name}</span> ${lang}${stars}`);
                if (repo.description) {
                    addLine(body, `    <span class="terminal__dim">${repo.description.slice(0, 60)}${repo.description.length > 60 ? '…' : ''}</span>`);
                }
            });
        } else {
            addLine(body, `  <span class="terminal__dim">No public repositories found</span>`);
        }

        // Recent activity
        addLine(body, '');
        addLine(body, `<span class="terminal__prompt">$</span> <span class="terminal__cmd">gh events --limit 5</span>`);
        addLine(body, '');

        if (data.events.length) {
            data.events.forEach((ev) => {
                const time = getRelativeTime(new Date(ev.created_at));
                const desc = formatEvent(ev);
                if (desc) {
                    addLine(body, `  <span class="terminal__dim">${time}</span>  ${desc}`);
                }
            });
        } else {
            addLine(body, `  <span class="terminal__dim">No recent activity</span>`);
        }

        addLine(body, '');
        addLine(body, `<span class="terminal__prompt">$</span> <span class="terminal__cursor">█</span>`);

    } catch (err) {
        body.innerHTML = '';
        addLine(body, `<span class="terminal__prompt">$</span> <span class="terminal__cmd">gh activity --user ${GITHUB_USER}</span>`);
        addLine(body, '');
        addLine(body, `<span class="terminal__error">Error: API rate limit exceeded or network issue</span>`);
        addLine(body, `<span class="terminal__dim">Try again later — public API allows 60 req/hour</span>`);
        addLine(body, '');
        addLine(body, `<span class="terminal__prompt">$</span> <span class="terminal__cursor">█</span>`);
    }
}

function addLine(container, html) {
    const line = document.createElement('div');
    line.className = 'terminal__line';
    line.innerHTML = html;
    container.appendChild(line);
}

async function fetchGitHubData() {
    // Check cache
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
        const parsed = JSON.parse(cached);
        if (Date.now() - parsed.timestamp < CACHE_TTL) {
            return parsed.data;
        }
    }

    // Fetch fresh data
    const [userRes, reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${GITHUB_USER}`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=5`),
        fetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=10`),
    ]);

    if (!userRes.ok) throw new Error('API request failed');

    const user = await userRes.json();
    const repos = await reposRes.json();
    const events = await eventsRes.json();

    const data = {
        publicRepos: user.public_repos || 0,
        followers: user.followers || 0,
        repos: Array.isArray(repos) ? repos : [],
        events: Array.isArray(events) ? events.slice(0, 5) : [],
    };

    // Cache
    sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), data })
    );

    return data;
}

function formatEvent(ev) {
    switch (ev.type) {
        case 'PushEvent': {
            const count = ev.payload?.commits?.length || 0;
            const repo = ev.repo?.name?.split('/')[1] || ev.repo?.name;
            return `<span class="terminal__event-push">pushed</span> ${count} commit${count !== 1 ? 's' : ''} to <span class="terminal__repo">${repo}</span>`;
        }
        case 'CreateEvent': {
            const what = ev.payload?.ref_type || 'repository';
            const repo = ev.repo?.name?.split('/')[1] || ev.repo?.name;
            return `<span class="terminal__event-create">created</span> ${what} — <span class="terminal__repo">${repo}</span>`;
        }
        case 'WatchEvent': {
            const repo = ev.repo?.name || '';
            return `<span class="terminal__event-star">starred</span> <span class="terminal__repo">${repo}</span>`;
        }
        case 'ForkEvent': {
            const repo = ev.repo?.name || '';
            return `<span class="terminal__event-fork">forked</span> <span class="terminal__repo">${repo}</span>`;
        }
        case 'IssuesEvent': {
            const action = ev.payload?.action || 'updated';
            const repo = ev.repo?.name?.split('/')[1] || '';
            return `<span class="terminal__dim">${action}</span> issue in <span class="terminal__repo">${repo}</span>`;
        }
        default:
            return null;
    }
}

function getRelativeTime(date) {
    const diff = Date.now() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}
