/* ═══════════════════════════════════════════════════════
   Research Explorer — D3.js force-directed knowledge graph
   ═══════════════════════════════════════════════════════ */

import * as d3 from 'd3';
import { projectsData } from './projects.js';
import { bioData } from './about.js';

let simulation = null;
let svg = null;

export function initExplorer() {
    const container = document.getElementById('explorerGraph');
    if (!container) return;

    // Wait for data
    if (!projectsData.length || !bioData) {
        setTimeout(() => initExplorer(), 200);
        return;
    }

    const graph = buildGraph();
    renderGraph(container, graph);
}

function buildGraph() {
    const nodes = [];
    const links = [];
    const techSet = new Set();
    const domainSet = new Set();

    // Add project nodes
    projectsData.forEach((p) => {
        nodes.push({
            id: p.id,
            label: p.title,
            type: 'project',
            status: p.status,
            data: p,
        });

        // Collect techs
        p.tech.forEach((t) => {
            if (!techSet.has(t)) {
                techSet.add(t);
                nodes.push({ id: `tech-${t}`, label: t, type: 'tech' });
            }
            links.push({ source: p.id, target: `tech-${t}` });
        });

        // Extract domain from category (first part before " / ")
        const domain = p.category.split(' / ')[0].trim();
        if (!domainSet.has(domain)) {
            domainSet.add(domain);
            nodes.push({ id: `domain-${domain}`, label: domain, type: 'domain' });
        }
        links.push({ source: p.id, target: `domain-${domain}` });
    });

    // Add domain nodes from bio if not already present
    if (bioData && bioData.skillCategories) {
        const domainCat = bioData.skillCategories.find((c) => c.items);
        if (domainCat) {
            domainCat.items.forEach((item) => {
                if (!domainSet.has(item)) {
                    domainSet.add(item);
                    nodes.push({ id: `domain-${item}`, label: item, type: 'domain' });
                }
            });
        }
    }

    return { nodes, links };
}

function renderGraph(container, graph) {
    const rect = container.getBoundingClientRect();
    const width = rect.width || 800;
    const height = 500;

    // Clear existing
    container.innerHTML = '';

    svg = d3
        .select(container)
        .append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .attr('class', 'explorer__svg');

    const defs = svg.append('defs');

    // Glow filter for project nodes
    const filter = defs.append('filter').attr('id', 'glow');
    filter
        .append('feGaussianBlur')
        .attr('stdDeviation', '2')
        .attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Tooltip
    const tooltip = d3
        .select(container)
        .append('div')
        .attr('class', 'explorer__tooltip')
        .style('opacity', 0);

    // Simulation
    simulation = d3
        .forceSimulation(graph.nodes)
        .force(
            'link',
            d3
                .forceLink(graph.links)
                .id((d) => d.id)
                .distance(80)
        )
        .force('charge', d3.forceManyBody().strength(-200))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius(30))
        .force('x', d3.forceX(width / 2).strength(0.05))
        .force('y', d3.forceY(height / 2).strength(0.05));

    // Links
    const link = svg
        .append('g')
        .attr('class', 'explorer__links')
        .selectAll('line')
        .data(graph.links)
        .join('line')
        .attr('class', 'explorer__link');

    // Nodes
    const node = svg
        .append('g')
        .attr('class', 'explorer__nodes')
        .selectAll('g')
        .data(graph.nodes)
        .join('g')
        .attr('class', (d) => `explorer__node explorer__node--${d.type}`)
        .call(drag(simulation));

    // Node circles
    node
        .append('circle')
        .attr('r', (d) => (d.type === 'project' ? 12 : d.type === 'domain' ? 10 : 7))
        .attr('class', (d) => `explorer__circle explorer__circle--${d.type}`);

    // Node labels
    node
        .append('text')
        .attr('class', 'explorer__label')
        .attr('dy', (d) => (d.type === 'project' ? 24 : 20))
        .attr('text-anchor', 'middle')
        .text((d) => d.label.length > 16 ? d.label.slice(0, 14) + '…' : d.label);

    // Hover interactions
    node
        .on('mouseenter', (event, d) => {
            const hintText = getTooltipText(d);
            tooltip
                .html(hintText)
                .style('opacity', 1)
                .style('left', event.offsetX + 12 + 'px')
                .style('top', event.offsetY - 10 + 'px');

            // Highlight connected
            const connected = new Set();
            graph.links.forEach((l) => {
                const srcId = typeof l.source === 'object' ? l.source.id : l.source;
                const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
                if (srcId === d.id) connected.add(tgtId);
                if (tgtId === d.id) connected.add(srcId);
            });
            connected.add(d.id);

            node.classed('dimmed', (n) => !connected.has(n.id));
            link.classed('dimmed', (l) => {
                const srcId = typeof l.source === 'object' ? l.source.id : l.source;
                const tgtId = typeof l.target === 'object' ? l.target.id : l.target;
                return srcId !== d.id && tgtId !== d.id;
            });
        })
        .on('mouseleave', () => {
            tooltip.style('opacity', 0);
            node.classed('dimmed', false);
            link.classed('dimmed', false);
        })
        .on('click', (event, d) => {
            if (d.type === 'project') {
                const section = document.getElementById('projects');
                if (section) section.scrollIntoView({ behavior: 'smooth' });
            } else if (d.type === 'domain') {
                const section = document.getElementById('about');
                if (section) section.scrollIntoView({ behavior: 'smooth' });
            }
        });

    // Tick
    simulation.on('tick', () => {
        link
            .attr('x1', (d) => d.source.x)
            .attr('y1', (d) => d.source.y)
            .attr('x2', (d) => d.target.x)
            .attr('y2', (d) => d.target.y);

        node.attr('transform', (d) => {
            d.x = Math.max(20, Math.min(width - 20, d.x));
            d.y = Math.max(20, Math.min(height - 20, d.y));
            return `translate(${d.x},${d.y})`;
        });
    });

    // Resize handler
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            const newRect = container.getBoundingClientRect();
            const newW = newRect.width || 800;
            svg.attr('viewBox', `0 0 ${newW} ${height}`);
            simulation.force('center', d3.forceCenter(newW / 2, height / 2));
            simulation.force('x', d3.forceX(newW / 2).strength(0.05));
            simulation.alpha(0.3).restart();
        }, 200);
    });
}

function getTooltipText(d) {
    if (d.type === 'project') {
        return `<strong>${d.label}</strong><br><span class="explorer__tooltip-sub">${d.data.category}</span><br><span class="explorer__tooltip-status explorer__tooltip-status--${d.status}">${d.status}</span>`;
    }
    if (d.type === 'tech') {
        return `<strong>${d.label}</strong><br><span class="explorer__tooltip-sub">Technology</span>`;
    }
    return `<strong>${d.label}</strong><br><span class="explorer__tooltip-sub">Research Domain</span>`;
}

function drag(sim) {
    return d3
        .drag()
        .on('start', (event, d) => {
            if (!event.active) sim.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        })
        .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
        })
        .on('end', (event, d) => {
            if (!event.active) sim.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        });
}
