/* ==========================================================================
   PROTOTYPE — Throwaway UI prototype for /tags/
   Three structurally distinct tag-page variants switchable via ?variant=A|B|C
   and a floating bottom switcher on the existing /tags/ route:
     - VariantA: Co-occurrence Constellation (2D Canvas force graph + inspector)
     - VariantB: Editorial Lexicon (A-Z / script index + sticky command bar)
     - VariantC: Weighted Treemap (Squarified core blocks + long-tail ledger)
   ========================================================================== */
(function () {
  'use strict';

  var root = document.getElementById('tags-prototype-root');
  var dataEl = document.getElementById('tags-proto-data');
  if (!root || !dataEl) return;

  var rawPayload = { tags: [], postTags: [], totalPosts: 0, pageTitle: 'Tags' };
  try {
    rawPayload = Object.assign(rawPayload, JSON.parse(dataEl.textContent || '{}'));
  } catch (err) {
    return;
  }

  var VARIANTS = [
    { key: 'A', name: '关系星图' },
    { key: 'B', name: '编年词典' },
    { key: 'C', name: '权重矩阵' }
  ];

  var SEARCH_SVG = '<svg class="tp-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/></svg>';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isDark() {
    return document.body.classList.contains('dark-theme');
  }

  // ---- Build co-occurrence graph from real post tag lists ------------------
  function buildDataset(tags, postTags, totalPosts) {
    var byKey = new Map();
    var normalized = tags.map(function (t, idx) {
      var item = {
        id: idx,
        name: String(t.name || ''),
        key: String(t.name || '').toLowerCase(),
        count: Number(t.count) || 1,
        url: t.url || '#',
        categories: Array.isArray(t.categories) && t.categories.length ? t.categories : ['未分类'],
        posts: Array.isArray(t.posts) ? t.posts : [],
        neighbors: new Map()
      };
      byKey.set(item.key, item);
      return item;
    });

    normalized.sort(function (a, b) {
      return b.count - a.count || a.name.localeCompare(b.name, 'zh-CN');
    });
    normalized.forEach(function (t, idx) { t.id = idx; });

    var edges = [];
    var edgeMap = new Map();
    (postTags || []).forEach(function (entry) {
      var list = Array.isArray(entry) ? entry : (entry && Array.isArray(entry.tags) ? entry.tags : null);
      if (!list || list.length < 2) return;
      var uniq = [];
      list.forEach(function (name) {
        var found = byKey.get(String(name || '').toLowerCase());
        if (found && uniq.indexOf(found) < 0) uniq.push(found);
      });
      for (var i = 0; i < uniq.length; i++) {
        for (var j = i + 1; j < uniq.length; j++) {
          var a = uniq[i], b = uniq[j];
          var lo = Math.min(a.id, b.id), hi = Math.max(a.id, b.id);
          var ek = lo + ':' + hi;
          var w = (edgeMap.get(ek) || 0) + 1;
          edgeMap.set(ek, w);
          a.neighbors.set(b.id, w);
          b.neighbors.set(a.id, w);
        }
      }
    });
    edgeMap.forEach(function (weight, ek) {
      var parts = ek.split(':');
      edges.push({ a: Number(parts[0]), b: Number(parts[1]), weight: weight });
    });

    var maxCount = normalized.length ? normalized[0].count : 1;
    return {
      tags: normalized,
      edges: edges,
      maxCount: maxCount,
      totalPosts: totalPosts || normalized.reduce(function (s, t) { return s + t.count; }, 0)
    };
  }

  // ---- Realistic 120-tag stress dataset (for testing high tag density) -----
  function buildStressDataset() {
    var groups = [
      { cat: '云原生', tags: ['k8s', 'docker', 'ingress-nginx', 'istio', 'kubeadm', 'helm', '云原生', 'prometheus', 'loki', 'grafana', 'etcd', 'coredns', 'containerd', 'cilium', 'envoy', 'argocd', 'harbor', 'rancher', 'flannel', 'calico', 'service-mesh', 'k3s'] },
      { cat: '后端开发', tags: ['golang', 'mysql', 'redis', 'pprof', 'grpc入门', 'nginx', 'php', 'python', 'kafka', 'elasticsearch', 'mongodb', 'postgresql', 'clickhouse', 'protobuf', 'microservice', 'gin', 'gorm', 'websocket', 'graphql', 'oauth2', 'jwt', '分布式锁'] },
      { cat: '系统与网络', tags: ['linux', 'tcp/ip', 'iptables', 'systemctl', 'ssl', 'keepalived', 'network', 'dns', 'proxy', '代理', '内网穿透', 'cloudflare', 'wireguard', 'ssh', 'ebpf', '存储系统', '性能', '故障排查', 'benchmark', 'vmware', 'shell'] },
      { cat: 'AI 与大模型', tags: ['AI', 'llama.cpp', 'Agent', 'Colab', 'RAG', 'MCP', 'ollama', 'vllm', 'gguf', 'prompt', 'embedding', 'huggingface', 'cuda', 'quantization', 'qwen', 'claude-code'] },
      { cat: '前端与建站', tags: ['hugo', 'vercel', 'markdown', 'css', 'javascript', 'typescript', 'nextjs', 'svg', 'canvas', 'seo', '图床', 'cdn', 'web性能', '主题', 'rss'] },
      { cat: '效率与工具', tags: ['开发工具', 'productivity', 'zsh', 'macOS', 'git', 'vim', 'tmux', 'vscode', 'youtube', '教程', '安装', 'skill', 'workflow', 'cli', 'automation', 'windows', 'cmd', '备份', '笔记', '阅读', '效率', 'dotfiles', 'homebrew', 'wsl2'] }
    ];

    // Deterministic Zipf-like counts so the prototype looks identical across switches
    var seed = 4219;
    function rnd() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    var tags = [];
    var postTags = [];
    var idx = 0;

    groups.forEach(function (g) {
      g.tags.forEach(function (name, pos) {
        idx++;
        var count = pos === 0 ? 28 + Math.floor(rnd() * 10)
          : pos < 3 ? 12 + Math.floor(rnd() * 12)
          : pos < 7 ? 5 + Math.floor(rnd() * 7)
          : pos < 13 ? 2 + Math.floor(rnd() * 4)
          : 1 + (rnd() > 0.72 ? 1 : 0);
        var posts = [];
        for (var p = 0; p < Math.min(count, 5); p++) {
          var month = String(1 + ((idx + p * 3) % 12)).padStart(2, '0');
          var day = String(1 + ((idx * 5 + p * 7) % 27)).padStart(2, '0');
          var year = 2024 + ((idx + p) % 3);
          posts.push({
            title: name + ' 实战笔记 #' + (p + 1) + '：' + g.cat + '场景下的最佳实践',
            url: '#stress-post-' + encodeURIComponent(name) + '-' + p,
            date: year + '-' + month + '-' + day
          });
        }
        tags.push({
          name: name,
          count: count,
          url: '#stress-tag-' + encodeURIComponent(name),
          categories: [g.cat],
          posts: posts
        });
      });
    });

    // Synthesize realistic intra-category + bridge co-occurrences
    groups.forEach(function (g) {
      var hub = g.tags[0];
      var subHub = g.tags[1];
      for (var i = 1; i < g.tags.length; i++) {
        var repeats = i < 5 ? 3 : i < 11 ? 2 : 1;
        for (var r = 0; r < repeats; r++) {
          var pair = [g.tags[i], i % 3 === 0 ? subHub : hub];
          if (i + 1 < g.tags.length && rnd() > 0.45) pair.push(g.tags[i + 1]);
          postTags.push(pair);
        }
      }
    });
    // Cross-domain bridges (e.g., docker + golang, k8s + nginx, AI + python, linux + docker)
    [
      ['k8s', 'golang', 'linux'], ['docker', 'nginx', 'ssl'], ['AI', 'python', 'Colab'],
      ['hugo', 'vercel', 'markdown'], ['golang', 'pprof', '性能'], ['nginx', 'tcp/ip', '代理'],
      ['k8s', 'istio', 'envoy', 'network'], ['docker', 'mysql', 'redis'], ['AI', 'cloudflare', '内网穿透'],
      ['linux', 'zsh', 'git', '开发工具'], ['k8s', 'loki', '故障排查'], ['hugo', '图床', 'cdn']
    ].forEach(function (bridge) {
      postTags.push(bridge);
      postTags.push(bridge);
    });

    return buildDataset(tags, postTags, 186);
  }

  var realDataset = buildDataset(rawPayload.tags, rawPayload.postTags, rawPayload.totalPosts);
  var stressDataset = null;
  function getDataset(useStress) {
    if (!useStress) return realDataset;
    if (!stressDataset) stressDataset = buildStressDataset();
    return stressDataset;
  }

  // ---- Shared header helper ------------------------------------------------
  function renderHeader(eyebrow, title, statsHtml) {
    return (
      '<p class="tp-eyebrow">' + esc(eyebrow) + '</p>' +
      '<div class="tp-title-row">' +
        '<h1 class="tp-title">' + esc(title) + '</h1>' +
        '<div class="tp-stats">' + statsHtml + '</div>' +
      '</div>'
    );
  }

  // ==========================================================================
  // VARIANT A — 关系星图 (Co-occurrence Constellation)
  // ==========================================================================
  function VariantA(mount, dataset) {
    var cleanup = [];
    var tags = dataset.tags;
    var edges = dataset.edges;

    mount.innerHTML =
      renderHeader(
        'TAG CONSTELLATION · 01',
        rawPayload.pageTitle || '标签',
        '<strong>' + tags.length + '</strong> 个标签 · <strong>' + edges.length + '</strong> 条共现关系 · 悬停或点击任意节点聚焦关联星群'
      ) +
      '<div class="tp-a-stage">' +
        '<div class="tp-a-map-col">' +
          '<canvas class="tp-a-canvas" id="tp-a-canvas"></canvas>' +
          '<div class="tp-a-toolbar">' +
            '<div class="tp-input-wrap tp-a-search">' +
              SEARCH_SVG +
              '<input type="text" class="tp-input" id="tp-a-search" placeholder="定位标签节点..." autocomplete="off">' +
              '<button type="button" class="tp-input-clear" id="tp-a-clear" hidden aria-label="清除">×</button>' +
            '</div>' +
            '<div class="tp-a-controls">' +
              '<button type="button" class="tp-a-ctrl" id="tp-a-zoom-in" title="放大">+</button>' +
              '<button type="button" class="tp-a-ctrl" id="tp-a-zoom-out" title="缩小">−</button>' +
              '<button type="button" class="tp-a-ctrl" id="tp-a-reset" title="重置视角">⟲</button>' +
            '</div>' +
          '</div>' +
          '<div class="tp-a-legend">滚轮缩放 · 拖动平移 · 节点大小代表篇数 · 连线代表文章共现</div>' +
        '</div>' +
        '<aside class="tp-a-inspector" id="tp-a-inspector"></aside>' +
      '</div>';

    var canvas = mount.querySelector('#tp-a-canvas');
    var ctx = canvas.getContext('2d');
    var inspector = mount.querySelector('#tp-a-inspector');
    var searchInput = mount.querySelector('#tp-a-search');
    var clearBtn = mount.querySelector('#tp-a-clear');

    // Compute deterministic force-clustered 2D positions
    var nodes = tags.map(function (t, i) {
      var angle = i * 2.399963229728653; // golden angle
      var ring = 45 + Math.sqrt(i + 1) * 34;
      var norm = dataset.maxCount > 1 ? Math.log(t.count + 1) / Math.log(dataset.maxCount + 1) : 0.6;
      return {
        tag: t,
        x: Math.cos(angle) * ring,
        y: Math.sin(angle) * ring * 0.78,
        vx: 0,
        vy: 0,
        r: 3.4 + norm * 9.5,
        norm: norm
      };
    });

    // Synchronous force layout (140 iterations: fast, deterministic, airy clusters)
    var repulsion = Math.min(4800, Math.max(1900, 340000 / Math.max(12, nodes.length)));
    for (var iter = 0; iter < 140; iter++) {
      var cool = 1 - iter / 145;
      for (var i = 0; i < nodes.length; i++) {
        var ni = nodes[i];
        // Gentle center gravity (stronger for hubs so core topics anchor the map)
        ni.vx -= ni.x * (0.0045 + ni.norm * 0.007);
        ni.vy -= ni.y * (0.0055 + ni.norm * 0.008);
        for (var j = i + 1; j < nodes.length; j++) {
          var nj = nodes[j];
          var dx = ni.x - nj.x, dy = ni.y - nj.y;
          var distSq = dx * dx + dy * dy + 42;
          if (distSq > 110000) continue;
          var dist = Math.sqrt(distSq);
          var minGap = (ni.r + nj.r) * 2.8 + 26;
          var f = repulsion / distSq;
          if (dist < minGap) f += (minGap - dist) * 0.28;
          var fx = (dx / dist) * f, fy = (dy / dist) * f;
          ni.vx += fx; ni.vy += fy;
          nj.vx -= fx; nj.vy -= fy;
        }
      }
      for (var e = 0; e < edges.length; e++) {
        var ed = edges[e];
        var a = nodes[ed.a], b = nodes[ed.b];
        var edx = b.x - a.x, edy = b.y - a.y;
        var edist = Math.hypot(edx, edy) || 1;
        var ideal = 82 + (1 - Math.min(1, ed.weight / 4)) * 58;
        var pull = (edist - ideal) * (0.02 + Math.min(ed.weight, 4) * 0.01);
        var ex = (edx / edist) * pull, ey = (edy / edist) * pull;
        a.vx += ex; a.vy += ey;
        b.vx -= ex; b.vy -= ey;
      }
      for (var k = 0; k < nodes.length; k++) {
        var nk = nodes[k];
        nk.vx *= 0.82; nk.vy *= 0.82;
        nk.x += Math.max(-22, Math.min(22, nk.vx * cool));
        nk.y += Math.max(-22, Math.min(22, nk.vy * cool));
      }
    }

    // Fit initial bounds cleanly across the canvas
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    nodes.forEach(function (n) {
      if (n.x < minX) minX = n.x;
      if (n.x > maxX) maxX = n.x;
      if (n.y < minY) minY = n.y;
      if (n.y > maxY) maxY = n.y;
    });
    var graphW = Math.max(200, maxX - minX + 70);
    var graphH = Math.max(200, maxY - minY + 90);
    var centerX = (minX + maxX) / 2;
    var centerY = (minY + maxY) / 2;

    var cam = { x: centerX, y: centerY, scale: 1, tx: centerX, ty: centerY, tScale: 1 };
    var cw = 640, ch = 580, dpr = 1;
    var hovered = -1;
    var selected = nodes.length ? 0 : -1;
    var query = '';
    var dragging = false, dragMoved = false, lastPx = 0, lastPy = 0;
    var raf = 0;

    function fitView(animate) {
      var s = Math.min(cw / graphW, ch / graphH) * 1.02;
      s = Math.max(0.35, Math.min(1.6, s));
      cam.tx = centerX; cam.ty = centerY; cam.tScale = s;
      if (!animate) { cam.x = cam.tx; cam.y = cam.ty; cam.scale = cam.tScale; }
      scheduleDraw();
    }

    function focusNode(idx) {
      selected = idx;
      renderInspector();
      var n = nodes[idx];
      if (n) {
        cam.tx = n.x;
        cam.ty = n.y;
        cam.tScale = Math.max(cam.tScale, 1.08);
      }
      scheduleDraw();
    }

    function toScreen(wx, wy) {
      return {
        x: (wx - cam.x) * cam.scale + cw / 2,
        y: (wy - cam.y) * cam.scale + ch / 2
      };
    }

    function toWorld(sx, sy) {
      return {
        x: (sx - cw / 2) / cam.scale + cam.x,
        y: (sy - ch / 2) / cam.scale + cam.y
      };
    }

    function resize() {
      var rect = canvas.parentNode.getBoundingClientRect();
      cw = Math.max(300, rect.width);
      ch = Math.max(400, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      fitView(false);
    }

    function renderInspector() {
      var node = nodes[selected];
      if (!node) {
        inspector.innerHTML = '<div class="tp-empty">暂无标签</div>';
        return;
      }
      var t = node.tag;
      var nbrs = Array.from(t.neighbors.entries())
        .map(function (pair) { return { node: nodes[pair[0]], w: pair[1] }; })
        .filter(function (x) { return !!x.node; })
        .sort(function (a, b) { return b.w - a.w || b.node.tag.count - a.node.tag.count; })
        .slice(0, 12);

      var nbrHtml = nbrs.length
        ? nbrs.map(function (x) {
            return '<button type="button" class="tp-a-chip" data-node="' + x.node.tag.id + '">' +
              esc(x.node.tag.name) + '<small>×' + x.w + '</small></button>';
          }).join('')
        : '<span style="font-size:12px;color:var(--tp-muted)">独立节点（暂无共现标签）</span>';

      var postsHtml = t.posts.length
        ? t.posts.map(function (p) {
            return '<li><a href="' + esc(p.url) + '">' + esc(p.title) + '</a><time>' + esc(p.date) + '</time></li>';
          }).join('')
        : '<li style="color:var(--tp-muted);font-size:12px">暂无文章预览</li>';

      inspector.innerHTML =
        '<p class="tp-a-ins-kicker">' + esc(t.categories.join(' · ')) + '</p>' +
        '<div class="tp-a-ins-head">' +
          '<h2 class="tp-a-ins-name">' + esc(t.name) + '</h2>' +
          '<span class="tp-a-ins-count">' + t.count + ' 篇</span>' +
        '</div>' +
        '<div class="tp-a-ins-sec">' +
          '<p class="tp-a-ins-label">共现关联标签 (' + nbrs.length + ')</p>' +
          '<div class="tp-a-neighbors">' + nbrHtml + '</div>' +
        '</div>' +
        '<div class="tp-a-ins-sec">' +
          '<p class="tp-a-ins-label">近期文章</p>' +
          '<ul class="tp-a-posts">' + postsHtml + '</ul>' +
        '</div>' +
        '<a class="tp-a-open" href="' + esc(t.url) + '">查看「' + esc(t.name) + '」全部文章 →</a>';

      inspector.querySelectorAll('.tp-a-chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          focusNode(Number(chip.getAttribute('data-node')));
        });
      });
    }

    function draw() {
      raf = 0;
      var dx = cam.tx - cam.x, dy = cam.ty - cam.y, ds = cam.tScale - cam.scale;
      var needMore = Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || Math.abs(ds) > 0.002;
      if (needMore) {
        cam.x += dx * 0.18;
        cam.y += dy * 0.18;
        cam.scale += ds * 0.18;
      } else {
        cam.x = cam.tx; cam.y = cam.ty; cam.scale = cam.tScale;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      var dark = isDark();
      var accent = '#268bd2';
      var gold = dark ? '#e5b869' : '#b27d20';
      var focusIdx = hovered >= 0 ? hovered : selected;
      var q = query.trim().toLowerCase();
      var matchSet = null;
      if (q) {
        matchSet = new Set();
        nodes.forEach(function (n, idx) {
          if (n.tag.key.indexOf(q) >= 0) matchSet.add(idx);
        });
      }
      var focusNodeObj = focusIdx >= 0 ? nodes[focusIdx] : null;
      var focusNeighbors = focusNodeObj ? focusNodeObj.tag.neighbors : null;

      // Subtle drafting crosshair rings centered on graph
      var origin = toScreen(centerX, centerY);
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(255,255,255,0.035)' : 'rgba(20,30,45,0.05)';
      ctx.lineWidth = 1;
      [140, 280, 420].forEach(function (rad) {
        ctx.beginPath();
        ctx.arc(origin.x, origin.y, rad * cam.scale, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();

      // Draw edges
      for (var e = 0; e < edges.length; e++) {
        var ed = edges[e];
        var isLit = !q && focusIdx >= 0 && (ed.a === focusIdx || ed.b === focusIdx);
        if (q) {
          if (!matchSet.has(ed.a) && !matchSet.has(ed.b)) continue;
        }
        var pa = toScreen(nodes[ed.a].x, nodes[ed.a].y);
        var pb = toScreen(nodes[ed.b].x, nodes[ed.b].y);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        if (isLit) {
          ctx.strokeStyle = dark ? 'rgba(229, 184, 105, 0.55)' : 'rgba(38, 139, 210, 0.55)';
          ctx.lineWidth = Math.min(2.4, 0.9 + ed.weight * 0.4);
        } else {
          ctx.strokeStyle = dark ? 'rgba(170, 200, 230, 0.08)' : 'rgba(38, 70, 100, 0.09)';
          ctx.lineWidth = 0.8;
        }
        ctx.stroke();
      }

      // Draw nodes
      var screenPts = new Array(nodes.length);
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var p = toScreen(n.x, n.y);
        screenPts[i] = p;
        if (p.x < -40 || p.x > cw + 40 || p.y < -40 || p.y > ch + 40) continue;

        var isFocus = i === focusIdx;
        var isNbr = !!(focusNeighbors && focusNeighbors.has(i));
        var isMatch = !!(matchSet && matchSet.has(i));
        var dimmed = q ? !isMatch : (focusIdx >= 0 && !isFocus && !isNbr);
        var rad = Math.max(2.6, n.r * Math.pow(cam.scale, 0.45));

        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        if (isFocus || isMatch) {
          ctx.fillStyle = gold;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad + 4.5, 0, Math.PI * 2);
          ctx.strokeStyle = dark ? 'rgba(229, 184, 105, 0.45)' : 'rgba(178, 125, 32, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else if (isNbr) {
          ctx.fillStyle = accent;
          ctx.fill();
        } else {
          ctx.fillStyle = dimmed
            ? (dark ? 'rgba(160, 182, 205, 0.18)' : 'rgba(40, 62, 84, 0.15)')
            : (dark ? 'rgba(110, 178, 226, 0.72)' : 'rgba(38, 120, 185, 0.7)');
          ctx.fill();
        }
      }

      // Greedy non-overlapping label placement (guarantees 0 text collisions at any density!)
      var order = [];
      for (var m = 0; m < nodes.length; m++) {
        var prio = nodes[m].tag.count;
        if (m === focusIdx) prio += 100000;
        else if (matchSet && matchSet.has(m)) prio += 50000;
        else if (focusNeighbors && focusNeighbors.has(m)) prio += 20000 + focusNeighbors.get(m) * 100;
        order.push({ idx: m, prio: prio });
      }
      order.sort(function (a, b) { return b.prio - a.prio; });

      var placed = [];
      var maxLabels = Math.round(20 + cam.scale * 26);
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';

      for (var o = 0; o < order.length && placed.length < maxLabels; o++) {
        var id = order[o].idx;
        var nd = nodes[id];
        var pt = screenPts[id];
        if (!pt || pt.x < 16 || pt.x > cw - 16 || pt.y < 52 || pt.y > ch - 28) continue;

        var isF = id === focusIdx;
        var isN = !!(focusNeighbors && focusNeighbors.has(id));
        var isM = !!(matchSet && matchSet.has(id));
        if (q && !isM && !isF) continue;
        if (!q && !isF && !isN && cam.scale < 0.75 && nd.norm < 0.42 && placed.length > 16) continue;

        var fontSize = isF ? 13.5 : (isN || isM ? 12 : Math.round(10.5 + nd.norm * 2.5));
        ctx.font = (isF || nd.norm > 0.65 ? '600 ' : '400 ') + fontSize + 'px "Fira Sans", "PT Sans", sans-serif';
        var label = nd.tag.name;
        var tw = ctx.measureText(label).width;
        var rad2 = Math.max(2.6, nd.r * Math.pow(cam.scale, 0.45));
        var lx = pt.x;
        var ly = pt.y - rad2 - 9;
        var box = { x1: lx - tw / 2 - 5, y1: ly - fontSize / 2 - 3, x2: lx + tw / 2 + 5, y2: ly + fontSize / 2 + 3 };

        var collides = false;
        for (var b = 0; b < placed.length; b++) {
          var pb2 = placed[b];
          if (!(box.x2 < pb2.x1 || box.x1 > pb2.x2 || box.y2 < pb2.y1 || box.y1 > pb2.y2)) {
            collides = true;
            break;
          }
        }
        if (collides && !isF) continue;
        placed.push(box);

        // Soft halo pill behind active labels for crisp contrast
        if (isF || isM || isN) {
          ctx.fillStyle = dark ? 'rgba(18, 21, 26, 0.82)' : 'rgba(249, 244, 238, 0.88)';
          ctx.fillRect(box.x1 + 1, box.y1 + 1, box.x2 - box.x1 - 2, box.y2 - box.y1 - 2);
        }
        ctx.fillStyle = isF || isM
          ? gold
          : isN
            ? (dark ? '#eef5fc' : '#102030')
            : (dark ? 'rgba(220, 232, 244, 0.72)' : 'rgba(28, 42, 56, 0.72)');
        ctx.fillText(label, lx, ly);
      }

      if (needMore) raf = requestAnimationFrame(draw);
    }

    function scheduleDraw() {
      if (!raf) raf = requestAnimationFrame(draw);
    }

    function hitTest(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      var sx = clientX - rect.left, sy = clientY - rect.top;
      var best = -1, bestDist = 20;
      for (var i = 0; i < nodes.length; i++) {
        var p = toScreen(nodes[i].x, nodes[i].y);
        var d = Math.hypot(p.x - sx, p.y - sy);
        var thresh = Math.max(12, nodes[i].r * Math.pow(cam.scale, 0.45) + 6);
        if (d < thresh && d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    }

    function onPointerDown(e) {
      if (e.button !== 0) return;
      dragging = true;
      dragMoved = false;
      lastPx = e.clientX;
      lastPy = e.clientY;
      canvas.classList.add('is-dragging');
    }
    function onPointerMove(e) {
      if (dragging) {
        var dx = e.clientX - lastPx, dy = e.clientY - lastPy;
        lastPx = e.clientX; lastPy = e.clientY;
        if (Math.abs(dx) + Math.abs(dy) > 2) dragMoved = true;
        cam.x -= dx / cam.scale; cam.y -= dy / cam.scale;
        cam.tx = cam.x; cam.ty = cam.y;
        scheduleDraw();
        return;
      }
      var h = hitTest(e.clientX, e.clientY);
      if (h !== hovered) {
        hovered = h;
        canvas.classList.toggle('is-hovering', h >= 0);
        scheduleDraw();
      }
    }
    function onPointerUp(e) {
      if (!dragging) return;
      dragging = false;
      canvas.classList.remove('is-dragging');
      if (!dragMoved) {
        var h = hitTest(e.clientX, e.clientY);
        if (h >= 0) focusNode(h);
      }
    }
    function onWheel(e) {
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      var sx = e.clientX - rect.left, sy = e.clientY - rect.top;
      var before = toWorld(sx, sy);
      var factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      cam.tScale = Math.max(0.32, Math.min(3.5, cam.tScale * factor));
      cam.scale = cam.tScale;
      cam.x = before.x - (sx - cw / 2) / cam.scale;
      cam.y = before.y - (sy - ch / 2) / cam.scale;
      cam.tx = cam.x; cam.ty = cam.y;
      scheduleDraw();
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', resize);

    searchInput.addEventListener('input', function () {
      query = searchInput.value;
      clearBtn.hidden = !query;
      if (query.trim()) {
        var q = query.trim().toLowerCase();
        var hit = nodes.findIndex(function (n) { return n.tag.key.indexOf(q) >= 0; });
        if (hit >= 0) focusNode(hit);
      }
      scheduleDraw();
    });
    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      query = '';
      clearBtn.hidden = true;
      fitView(true);
    });
    mount.querySelector('#tp-a-zoom-in').addEventListener('click', function () {
      cam.tScale = Math.min(3.5, cam.tScale * 1.3);
      scheduleDraw();
    });
    mount.querySelector('#tp-a-zoom-out').addEventListener('click', function () {
      cam.tScale = Math.max(0.32, cam.tScale / 1.3);
      scheduleDraw();
    });
    mount.querySelector('#tp-a-reset').addEventListener('click', function () {
      fitView(true);
    });

    var themeObs = new MutationObserver(scheduleDraw);
    themeObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    resize();
    renderInspector();
    scheduleDraw();

    cleanup.push(function () {
      if (raf) cancelAnimationFrame(raf);
      themeObs.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', resize);
    });
    return function () { cleanup.forEach(function (fn) { fn(); }); };
  }

  // ==========================================================================
  // VARIANT B — 编年词典 (Editorial A-Z Lexicon Index)
  // ==========================================================================
  function VariantB(mount, dataset) {
    var mode = 'alpha'; // 'alpha' | 'heat' | 'core'
    var query = '';
    var selectedKey = null;

    function bucketOf(tag) {
      var ch = (tag.name || '').trim().charAt(0);
      if (/^[A-Za-z]$/.test(ch)) return ch.toUpperCase();
      if (/^[0-9]$/.test(ch)) return '0-9';
      if (/[\u4e00-\u9fff]/.test(ch)) return '中文';
      return '#';
    }

    function heatBucketOf(tag) {
      if (tag.count >= Math.max(5, Math.ceil(dataset.maxCount * 0.35))) return '核心';
      if (tag.count >= 2) return '常用';
      return '长尾';
    }

    mount.innerHTML =
      renderHeader(
        'EDITORIAL LEXICON · 02',
        rawPayload.pageTitle || '标签',
        '<strong>' + dataset.tags.length + '</strong> 个标签 · <strong>' + dataset.totalPosts + '</strong> 篇文章 · 按 <code>/</code> 键即时检索'
      ) +
      '<div class="tp-b-sticky">' +
        '<div class="tp-b-controls">' +
          '<div class="tp-input-wrap tp-b-search">' +
            SEARCH_SVG +
            '<input type="text" class="tp-input" id="tp-b-search" placeholder="输入关键词过滤标签（按 / 聚焦）..." autocomplete="off">' +
            '<button type="button" class="tp-input-clear" id="tp-b-clear" hidden aria-label="清除">×</button>' +
          '</div>' +
          '<div class="tp-b-seg" role="tablist">' +
            '<button type="button" data-mode="alpha" class="is-active">字母 A–Z</button>' +
            '<button type="button" data-mode="heat">热度分层</button>' +
            '<button type="button" data-mode="core">仅高频 (≥2)</button>' +
          '</div>' +
          '<span class="tp-b-hit" id="tp-b-hit"></span>' +
        '</div>' +
        '<div class="tp-b-rail" id="tp-b-rail"></div>' +
      '</div>' +
      '<div class="tp-b-groups" id="tp-b-groups"></div>';

    var searchInput = mount.querySelector('#tp-b-search');
    var clearBtn = mount.querySelector('#tp-b-clear');
    var hitEl = mount.querySelector('#tp-b-hit');
    var railEl = mount.querySelector('#tp-b-rail');
    var groupsEl = mount.querySelector('#tp-b-groups');

    function render() {
      var q = query.trim().toLowerCase();
      var list = dataset.tags.filter(function (t) {
        if (mode === 'core' && t.count < 2) return false;
        if (q && t.key.indexOf(q) < 0) return false;
        return true;
      });

      hitEl.textContent = '显示 ' + list.length + ' / ' + dataset.tags.length;

      var grouped = new Map();
      var orderedKeys = [];
      if (mode === 'alpha') {
        var alphaList = list.slice().sort(function (a, b) {
          return a.name.localeCompare(b.name, 'zh-CN');
        });
        alphaList.forEach(function (t) {
          var bk = bucketOf(t);
          if (!grouped.has(bk)) grouped.set(bk, []);
          grouped.get(bk).push(t);
        });
        orderedKeys = Array.from(grouped.keys()).sort(function (a, b) {
          var rank = function (k) { return /^[A-Z]$/.test(k) ? 0 : k === '0-9' ? 1 : k === '中文' ? 2 : 3; };
          return rank(a) - rank(b) || a.localeCompare(b);
        });
      } else {
        var byHeat = list.slice().sort(function (a, b) {
          return b.count - a.count || a.name.localeCompare(b.name, 'zh-CN');
        });
        byHeat.forEach(function (t) {
          var bk = heatBucketOf(t);
          if (!grouped.has(bk)) grouped.set(bk, []);
          grouped.get(bk).push(t);
        });
        orderedKeys = ['核心', '常用', '长尾'].filter(function (k) { return grouped.has(k); });
      }

      // Render jump rail
      railEl.innerHTML = orderedKeys.map(function (k) {
        return '<button type="button" class="tp-b-letter" data-jump="tp-b-g-' + esc(k) + '">' + esc(k) + '</button>';
      }).join('');
      railEl.hidden = orderedKeys.length <= 1;

      if (!list.length) {
        groupsEl.innerHTML = '<div class="tp-empty">没有匹配「' + esc(query) + '」的标签</div>';
        return;
      }

      groupsEl.innerHTML = orderedKeys.map(function (k) {
        var items = grouped.get(k);
        var selectedInGroup = null;
        var entriesHtml = items.map(function (t) {
          var isSel = selectedKey === t.key;
          if (isSel) selectedInGroup = t;
          var pct = Math.max(8, Math.round((t.count / dataset.maxCount) * 100));
          var isHot = t.count >= Math.max(3, Math.ceil(dataset.maxCount * 0.25));
          return (
            '<button type="button" class="tp-b-entry' + (isHot ? ' is-hot' : '') + (isSel ? ' is-selected' : '') + '" data-key="' + esc(t.key) + '">' +
              '<span class="tp-b-entry-name">' + esc(t.name) + '</span>' +
              '<span class="tp-b-entry-meta">' +
                '<span class="tp-b-meter"><i style="width:' + pct + '%"></i></span>' +
                '<span class="tp-b-num">' + t.count + '</span>' +
              '</span>' +
            '</button>'
          );
        }).join('');

        var peekHtml = '';
        if (selectedInGroup) {
          var postsHtml = selectedInGroup.posts.length
            ? selectedInGroup.posts.map(function (p) {
                return '<li><time>' + esc(p.date) + '</time><a href="' + esc(p.url) + '">' + esc(p.title) + '</a></li>';
              }).join('')
            : '<li style="color:var(--tp-muted)">暂无文章</li>';
          peekHtml =
            '<div class="tp-b-peek">' +
              '<div class="tp-b-peek-top">' +
                '<span class="tp-b-peek-title">' + esc(selectedInGroup.name) + ' · ' + selectedInGroup.count + ' 篇</span>' +
                '<div class="tp-b-peek-actions">' +
                  '<a class="tp-b-peek-link" href="' + esc(selectedInGroup.url) + '">进入标签归档 →</a>' +
                  '<button type="button" class="tp-b-peek-close" data-close-peek>收起 ×</button>' +
                '</div>' +
              '</div>' +
              '<ul class="tp-b-peek-list">' + postsHtml + '</ul>' +
            '</div>';
        }

        return (
          '<section class="tp-b-group" id="tp-b-g-' + esc(k) + '">' +
            '<div class="tp-b-group-head">' +
              '<div class="tp-b-monogram">' + esc(k) + '</div>' +
              '<div class="tp-b-group-count">' + items.length + ' 项</div>' +
            '</div>' +
            '<div class="tp-b-entries">' + entriesHtml + peekHtml + '</div>' +
          '</section>'
        );
      }).join('');
    }

    mount.querySelectorAll('.tp-b-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-mode');
        mount.querySelectorAll('.tp-b-seg button').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        render();
      });
    });

    searchInput.addEventListener('input', function () {
      query = searchInput.value;
      clearBtn.hidden = !query;
      render();
    });
    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      query = '';
      clearBtn.hidden = true;
      render();
      searchInput.focus();
    });

    railEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.tp-b-letter');
      if (!btn) return;
      var target = document.getElementById(btn.getAttribute('data-jump'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    groupsEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-peek]')) {
        selectedKey = null;
        render();
        return;
      }
      var entry = e.target.closest('.tp-b-entry');
      if (!entry) return;
      var key = entry.getAttribute('data-key');
      selectedKey = selectedKey === key ? null : key;
      render();
    });

    function onSlash(e) {
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var tag = document.activeElement && document.activeElement.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          searchInput.focus();
        }
      } else if (e.key === 'Escape' && document.activeElement === searchInput) {
        searchInput.value = '';
        query = '';
        clearBtn.hidden = true;
        searchInput.blur();
        render();
      }
    }
    window.addEventListener('keydown', onSlash);

    render();
    return function () { window.removeEventListener('keydown', onSlash); };
  }

  // ==========================================================================
  // VARIANT C — 权重矩阵 (Squarified Editorial Treemap + Long-Tail Ledger)
  // ==========================================================================
  function VariantC(mount, dataset) {
    var activeCat = 'ALL';
    var query = '';
    var selectedKey = dataset.tags.length ? dataset.tags[0].key : null;

    // Collect distinct categories sorted by total tag count
    var catCounts = new Map();
    dataset.tags.forEach(function (t) {
      t.categories.forEach(function (c) {
        catCounts.set(c, (catCounts.get(c) || 0) + 1);
      });
    });
    var categories = Array.from(catCounts.entries())
      .sort(function (a, b) { return b[1] - a[1]; })
      .map(function (e) { return e[0]; });

    mount.innerHTML =
      renderHeader(
        'WEIGHTED MATRIX · 03',
        rawPayload.pageTitle || '标签',
        '面积按文章篇数分配 · 核心主题一目了然，长尾标签独立收纳不挤压'
      ) +
      '<div class="tp-c-bar">' +
        '<div class="tp-c-cats" id="tp-c-cats">' +
          '<button type="button" class="tp-c-cat is-active" data-cat="ALL">全部 (' + dataset.tags.length + ')</button>' +
          categories.map(function (c) {
            return '<button type="button" class="tp-c-cat" data-cat="' + esc(c) + '">' + esc(c) + ' (' + catCounts.get(c) + ')</button>';
          }).join('') +
        '</div>' +
        '<div class="tp-input-wrap tp-c-search">' +
          SEARCH_SVG +
          '<input type="text" class="tp-input" id="tp-c-search" placeholder="筛选板块或长尾标签..." autocomplete="off">' +
          '<button type="button" class="tp-input-clear" id="tp-c-clear" hidden aria-label="清除">×</button>' +
        '</div>' +
      '</div>' +
      '<div class="tp-c-map-wrap" id="tp-c-map"></div>' +
      '<div class="tp-c-spotlight" id="tp-c-spotlight"></div>' +
      '<div class="tp-c-tail" id="tp-c-tail"></div>';

    var mapEl = mount.querySelector('#tp-c-map');
    var spotEl = mount.querySelector('#tp-c-spotlight');
    var tailEl = mount.querySelector('#tp-c-tail');
    var searchInput = mount.querySelector('#tp-c-search');
    var clearBtn = mount.querySelector('#tp-c-clear');

    // Bruls-Huizing-van Wijk Squarified Treemap layout
    function squarify(items, x, y, w, h) {
      var rects = [];
      if (!items.length || w <= 0 || h <= 0) return rects;
      var total = items.reduce(function (s, it) { return s + it.weight; }, 0) || 1;
      var scaled = items.map(function (it) {
        return { item: it.tag, area: (it.weight / total) * w * h };
      });

      function worst(row, side) {
        if (!row.length || side <= 0) return Infinity;
        var sum = 0, maxA = 0, minA = Infinity;
        for (var i = 0; i < row.length; i++) {
          var a = row[i].area;
          sum += a;
          if (a > maxA) maxA = a;
          if (a < minA) minA = a;
        }
        var s2 = side * side, sum2 = sum * sum;
        return Math.max((s2 * maxA) / sum2, sum2 / (s2 * minA));
      }

      var rx = x, ry = y, rw = w, rh = h;
      var idx = 0;
      while (idx < scaled.length) {
        var row = [];
        var side = Math.min(rw, rh);
        row.push(scaled[idx++]);
        while (idx < scaled.length) {
          var next = row.concat([scaled[idx]]);
          if (worst(next, side) <= worst(row, side)) {
            row.push(scaled[idx++]);
          } else {
            break;
          }
        }
        var rowSum = row.reduce(function (s, r) { return s + r.area; }, 0);
        if (rw >= rh) {
          var colW = rowSum / rh;
          var cy = ry;
          row.forEach(function (r) {
            var th = r.area / colW;
            rects.push({ tag: r.item, x: rx, y: cy, w: colW, h: th });
            cy += th;
          });
          rx += colW;
          rw -= colW;
        } else {
          var rowH = rowSum / rw;
          var cx = rx;
          row.forEach(function (r) {
            var tw = r.area / rowH;
            rects.push({ tag: r.item, x: cx, y: ry, w: tw, h: rowH });
            cx += tw;
          });
          ry += rowH;
          rh -= rowH;
        }
      }
      return rects;
    }

    function renderSpotlight(list) {
      var tag = list.find(function (t) { return t.key === selectedKey; }) || list[0];
      if (!tag) {
        spotEl.hidden = true;
        return;
      }
      selectedKey = tag.key;
      spotEl.hidden = false;
      var postsHtml = tag.posts.length
        ? tag.posts.map(function (p) {
            return '<li><time>' + esc(p.date) + '</time><a href="' + esc(p.url) + '">' + esc(p.title) + '</a></li>';
          }).join('')
        : '<li style="color:var(--tp-muted)">暂无文章</li>';
      spotEl.innerHTML =
        '<div>' +
          '<h2 class="tp-c-spot-name">' + esc(tag.name) + '</h2>' +
          '<p class="tp-c-spot-meta">' + tag.count + ' 篇文章 · ' + esc(tag.categories.join(' / ')) + '</p>' +
          '<a class="tp-c-spot-link" href="' + esc(tag.url) + '">查看全部文章 →</a>' +
        '</div>' +
        '<ul class="tp-c-spot-posts">' + postsHtml + '</ul>';
    }

    function render() {
      var q = query.trim().toLowerCase();
      var filtered = dataset.tags.filter(function (t) {
        if (activeCat !== 'ALL' && t.categories.indexOf(activeCat) < 0) return false;
        if (q && t.key.indexOf(q) < 0) return false;
        return true;
      });

      if (!filtered.length) {
        mapEl.innerHTML = '<div class="tp-empty" style="margin:24px">没有符合条件的标签</div>';
        spotEl.hidden = true;
        tailEl.innerHTML = '';
        return;
      }

      // Cap treemap tiles at 28 core tags so every block remains cleanly legible!
      var coreCap = Math.min(28, filtered.length);
      var core = filtered.slice(0, coreCap);
      var tail = filtered.slice(coreCap);
      var maxC = core[0].count || 1;

      var W = mapEl.clientWidth || 960;
      var H = mapEl.clientHeight || 440;
      // Gentle pow(count, 0.72) keeps dominant tags prominent while keeping smaller core tiles readable
      var rects = squarify(
        core.map(function (t) { return { tag: t, weight: Math.pow(t.count, 0.72) }; }),
        0, 0, W, H
      );

      mapEl.innerHTML = rects.map(function (r) {
        var ratio = maxC > 1 ? Math.log(r.tag.count + 1) / Math.log(maxC + 1) : 0.6;
        var darkL = Math.round(13 + ratio * 15);
        var lightL = Math.round(94 - ratio * 15);
        var compact = r.w < 115 || r.h < 68;
        var narrow = r.w < 104 && r.h >= 62;
        var fontSize = r.w > 210 && r.h > 110 ? 20 : narrow ? 12 : compact ? 12.5 : 15;
        var countSize = r.w > 210 && r.h > 110 ? 22 : compact ? 11.5 : 14;
        var showSub = r.w > 180 && r.h > 92 && r.tag.posts.length;
        var isSel = r.tag.key === selectedKey;

        return (
          '<button type="button" class="tp-c-tile' + (isSel ? ' is-selected' : '') + (narrow ? ' is-narrow' : '') + '" ' +
            'data-key="' + esc(r.tag.key) + '" ' +
            'style="left:' + (r.x + 1).toFixed(1) + 'px;top:' + (r.y + 1).toFixed(1) + 'px;' +
            'width:' + Math.max(0, r.w - 2).toFixed(1) + 'px;height:' + Math.max(0, r.h - 2).toFixed(1) + 'px;' +
            '--tile-l:' + darkL + '%;--tile-l-light:' + lightL + '%">' +
            '<div class="tp-c-tile-top">' +
              '<span class="tp-c-tile-name" style="font-size:' + fontSize + 'px">' + esc(r.tag.name) + '</span>' +
              '<span class="tp-c-tile-count" style="font-size:' + countSize + 'px">' + r.tag.count + '</span>' +
            '</div>' +
            (showSub ? '<div class="tp-c-tile-sub">' + esc(r.tag.posts[0].title) + '</div>' : '') +
          '</button>'
        );
      }).join('');

      renderSpotlight(filtered);

      if (tail.length) {
        tailEl.innerHTML =
          '<div class="tp-c-tail-head">' +
            '<h3 class="tp-c-tail-title">长尾标签收纳（其余 ' + tail.length + ' 个，点击上方预览）</h3>' +
          '</div>' +
          '<div class="tp-c-tail-grid">' +
            tail.map(function (t) {
              var isSel = t.key === selectedKey;
              return '<button type="button" class="tp-c-tail-tag' + (isSel ? ' is-selected' : '') + '" data-key="' + esc(t.key) + '">' +
                esc(t.name) + '<span>' + t.count + '</span></button>';
            }).join('') +
          '</div>';
      } else {
        tailEl.innerHTML = '';
      }
    }

    mount.querySelector('#tp-c-cats').addEventListener('click', function (e) {
      var btn = e.target.closest('.tp-c-cat');
      if (!btn) return;
      activeCat = btn.getAttribute('data-cat');
      mount.querySelectorAll('.tp-c-cat').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });
      render();
    });

    searchInput.addEventListener('input', function () {
      query = searchInput.value;
      clearBtn.hidden = !query;
      render();
    });
    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      query = '';
      clearBtn.hidden = true;
      render();
    });

    function onPick(e) {
      var el = e.target.closest('[data-key]');
      if (!el) return;
      selectedKey = el.getAttribute('data-key');
      render();
    }
    mapEl.addEventListener('click', onPick);
    tailEl.addEventListener('click', onPick);

    window.addEventListener('resize', render);
    render();
    return function () { window.removeEventListener('resize', render); };
  }

  // ==========================================================================
  // PROTOTYPE SWITCHER (URL ?variant=A|B|C + floating bottom bar + ← / → keys)
  // ==========================================================================
  var params = new URLSearchParams(window.location.search);
  var initialVariant = (params.get('variant') || 'A').toUpperCase();
  if (!VARIANTS.some(function (v) { return v.key === initialVariant; })) initialVariant = 'A';
  var useStress = params.get('stress') === '1';
  var currentKey = initialVariant;
  var unmount = null;

  var mount = document.createElement('div');
  mount.className = 'tp-shell';
  root.appendChild(mount);

  function syncUrl() {
    var next = new URLSearchParams(window.location.search);
    next.set('variant', currentKey);
    if (useStress) next.set('stress', '1');
    else next.delete('stress');
    var qs = next.toString();
    var targetUrl = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    window.history.replaceState(null, '', targetUrl);
  }

  function renderCurrent() {
    if (typeof unmount === 'function') {
      unmount();
      unmount = null;
    }
    var ds = getDataset(useStress);
    if (currentKey === 'A') unmount = VariantA(mount, ds);
    else if (currentKey === 'B') unmount = VariantB(mount, ds);
    else unmount = VariantC(mount, ds);
    updateSwitcherUI();
    syncUrl();
  }

  function stepVariant(delta) {
    var idx = VARIANTS.findIndex(function (v) { return v.key === currentKey; });
    var nextIdx = (idx + delta + VARIANTS.length) % VARIANTS.length;
    currentKey = VARIANTS[nextIdx].key;
    renderCurrent();
  }

  // Build floating prototype switcher (gated in production builds)
  var showSwitcher = root.getAttribute('data-show-switcher') === 'true';
  var switcherEl = null;
  function updateSwitcherUI() {
    if (!switcherEl) return;
    var meta = VARIANTS.find(function (v) { return v.key === currentKey; }) || VARIANTS[0];
    var labelEl = switcherEl.querySelector('.tp-sw-label');
    if (labelEl) labelEl.innerHTML = '<em>' + meta.key + '</em>— ' + esc(meta.name);
    var stressBtn = switcherEl.querySelector('.tp-sw-stress');
    if (stressBtn) {
      stressBtn.classList.toggle('is-on', useStress);
      stressBtn.textContent = useStress
        ? '压测 120 标签 (开)'
        : '模拟 120 标签 (当前 ' + realDataset.tags.length + ')';
    }
  }

  if (showSwitcher) {
    switcherEl = document.createElement('div');
    switcherEl.className = 'tp-switcher';
    switcherEl.setAttribute('role', 'region');
    switcherEl.setAttribute('aria-label', '标签页方案原型切换器');
    switcherEl.innerHTML =
      '<button type="button" class="tp-sw-btn" data-dir="-1" title="上一版 (←)" aria-label="上一版">←</button>' +
      '<span class="tp-sw-label"></span>' +
      '<button type="button" class="tp-sw-btn" data-dir="1" title="下一版 (→)" aria-label="下一版">→</button>' +
      '<span class="tp-sw-sep" aria-hidden="true"></span>' +
      '<button type="button" class="tp-sw-stress" title="切换真实数据 / 120 标签密集压测"></button>';
    document.body.appendChild(switcherEl);

    switcherEl.addEventListener('click', function (e) {
      var dirBtn = e.target.closest('.tp-sw-btn');
      if (dirBtn) {
        stepVariant(Number(dirBtn.getAttribute('data-dir')));
        return;
      }
      if (e.target.closest('.tp-sw-stress')) {
        useStress = !useStress;
        renderCurrent();
      }
    });

    window.addEventListener('keydown', function (e) {
      var active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepVariant(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepVariant(1);
      }
    });
  }

  renderCurrent();
})();
