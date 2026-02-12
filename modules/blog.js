/* ═══════════════════════════════════════════════════════
   Blog — Markdown-based technical blog
   ═══════════════════════════════════════════════════════ */

import { marked } from 'marked';

let posts = [];
let isArticleOpen = false;

export async function initBlog() {
    const container = document.getElementById('blogGrid');
    if (!container) return;

    // Load all markdown files via Vite glob import (raw text)
    const modules = import.meta.glob('/content/blog/*.md', { query: '?raw', import: 'default' });

    for (const [path, loader] of Object.entries(modules)) {
        try {
            const raw = await loader();
            const { frontmatter, content } = parseFrontmatter(raw);
            const slug = path.split('/').pop().replace('.md', '');
            posts.push({ slug, ...frontmatter, content });
        } catch (e) {
            console.warn('Blog: failed to load', path, e);
        }
    }

    // Sort by date descending
    posts.sort((a, b) => new Date(b.date) - new Date(a.date));

    renderPostList(container);
}

function parseFrontmatter(raw) {
    const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
    if (!match) return { frontmatter: {}, content: raw };

    const frontmatter = {};
    match[1].split('\n').forEach((line) => {
        const kv = line.match(/^(\w+):\s*(.+)/);
        if (kv) {
            let value = kv[2].trim();
            // Parse arrays like [a, b, c]
            if (value.startsWith('[') && value.endsWith(']')) {
                value = value
                    .slice(1, -1)
                    .split(',')
                    .map((s) => s.trim());
            }
            frontmatter[kv[1]] = value;
        }
    });

    return { frontmatter, content: match[2].trim() };
}

function renderPostList(container) {
    const articleView = document.getElementById('blogArticle');
    if (articleView) articleView.style.display = 'none';
    container.style.display = '';
    isArticleOpen = false;

    if (posts.length === 0) {
        container.innerHTML = `
      <div class="blog__empty">
        <p>No posts yet — check back soon.</p>
      </div>
    `;
        return;
    }

    container.innerHTML = posts
        .map(
            (post) => `
    <article class="blog-card" data-slug="${post.slug}">
      <div class="blog-card__meta">
        <time class="blog-card__date">${formatDate(post.date)}</time>
        ${post.tags
                    ? `<div class="blog-card__tags">${(Array.isArray(post.tags) ? post.tags : [post.tags])
                        .map((t) => `<span class="blog-card__tag">${t}</span>`)
                        .join('')}</div>`
                    : ''
                }
      </div>
      <h3 class="blog-card__title">${post.title}</h3>
      <p class="blog-card__excerpt">${post.excerpt || ''}</p>
      <span class="blog-card__read">Read article →</span>
    </article>
  `
        )
        .join('');

    // Click handlers
    container.querySelectorAll('.blog-card').forEach((card) => {
        card.addEventListener('click', () => {
            const slug = card.dataset.slug;
            const post = posts.find((p) => p.slug === slug);
            if (post) openArticle(post, container);
        });
    });
}

function openArticle(post, gridContainer) {
    const articleView = document.getElementById('blogArticle');
    if (!articleView) return;

    gridContainer.style.display = 'none';
    articleView.style.display = 'block';
    isArticleOpen = true;

    // Configure marked
    marked.setOptions({
        gfm: true,
        breaks: false,
    });

    const html = marked.parse(post.content);

    articleView.innerHTML = `
    <button class="blog-article__back" id="blogBack">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M19 12H5M12 19l-7-7 7-7"/>
      </svg>
      <span>All Posts</span>
    </button>
    <article class="blog-article">
      <div class="blog-article__meta">
        <time>${formatDate(post.date)}</time>
        ${post.tags
            ? (Array.isArray(post.tags) ? post.tags : [post.tags])
                .map((t) => `<span class="blog-card__tag">${t}</span>`)
                .join('')
            : ''
        }
      </div>
      <h1 class="blog-article__title">${post.title}</h1>
      <div class="blog-article__body prose">${html}</div>
    </article>
  `;

    // Back button
    document.getElementById('blogBack').addEventListener('click', () => {
        renderPostList(gridContainer);
        // Scroll back to blog section
        document.getElementById('blog').scrollIntoView({ behavior: 'smooth' });
    });

    // Scroll to top of blog section
    document.getElementById('blog').scrollIntoView({ behavior: 'smooth' });
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
