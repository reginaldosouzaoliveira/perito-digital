(function () {
    "use strict";

    const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PRIMARY = '#38C8F0';
    const secs = Array.from(document.querySelectorAll('body > section'));
    let parado = QUIETO;
    const ativo = id => { const s = document.getElementById(id); return s && s.closest('section').classList.contains('ativa') && !parado; };

    // Títulos: cada palavra sobe de dentro de uma máscara. Os demais blocos (.r) entram em cascata.
    secs.forEach((s, k) => {
        s.querySelectorAll('.pd-t').forEach(h => { let i = 0; h.querySelectorAll('.l').forEach(l => { l.innerHTML = l.textContent.trim().split(' ').map(w => `<span class="m"><span class="w" style="--i:${i++}">${w}</span></span>`).join(' '); }); });
        s.querySelectorAll('.r').forEach((e, i) => e.style.setProperty('--i', i + 3));
        const n = document.createElement('div'); n.className = 'pagina'; n.innerHTML = `${k + 1}<span> / ${secs.length}</span>`; s.appendChild(n);
    });

    // ===== Partículas em rede (D3), fixas sobre as fotos =====
    (function () {
        const svg = d3.select('#pd-rede'), g = svg.append('g'), N = innerWidth < 700 ? 16 : 34;
        const ps = d3.range(N).map(() => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00022, vy: (Math.random() - .5) * .0003, r: 1.6 + Math.random() * 2.6, f: Math.random() * 6.3 }));
        const li = g.append('g').selectAll('line').data(d3.range(26)).join('line').attr('stroke', PRIMARY).attr('stroke-width', 1);
        const ds = g.append('g').selectAll('circle').data(ps).join('circle').attr('r', d => d.r).attr('fill', PRIMARY);
        const passo = t => {
            const W = innerWidth, H = innerHeight;
            ps.forEach(p => { p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1; });
            ds.attr('cx', d => d.x * W).attr('cy', d => d.y * H).attr('opacity', d => .28 + .22 * Math.sin(t / 1300 + d.f));
            const pares = []; for (let i = 0; i < N && pares.length < 26; i++) for (let j = i + 1; j < N && pares.length < 26; j++) { const d = Math.hypot((ps[i].x - ps[j].x) * W, (ps[i].y - ps[j].y) * H); if (d < 150) pares.push([ps[i], ps[j], d]); }
            li.each(function (_, i) { const p = pares[i], e = d3.select(this); if (!p) { e.attr('opacity', 0); return; } e.attr('x1', p[0].x * W).attr('y1', p[0].y * H).attr('x2', p[1].x * W).attr('y2', p[1].y * H).attr('opacity', .26 * (1 - p[2] / 150)); });
        };
        passo(0); d3.timer(t => { if (!parado && !document.hidden) passo(t); });
    })();

    // ===== Contadores =====
    function contar(s) { s.querySelectorAll('[data-count]').forEach(el => { const f = +el.dataset.count; if (QUIETO) { el.textContent = f; return; } d3.select(el).interrupt().transition().delay(450).duration(1500).ease(d3.easeExpOut).tween('t', () => t => el.textContent = Math.round(f * t)); }); }

    // ===== Fluxo da evidência (D3): o pulso percorre as etapas =====
    (function () {
        const box = document.getElementById('fluxo'); const et = [['Contato', 'sem arquivos'], ['Impedimento', 'conflito de interesses'], ['Recebimento', 'com registro'], ['Hash', 'integridade'], ['Análise', 'escopo e método'], ['Laudo', 'ou parecer'], ['Suporte', 'nos autos']];
        const em = innerWidth < 760, W = em ? 340 : 1100, H = em ? 560 : 190, svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`);
        const P = i => em ? [38, 40 + i * 80] : [80 + i * 156.6, 62], a = P(0), b = P(6);
        svg.append('line').attr('x1', a[0]).attr('y1', a[1]).attr('x2', b[0]).attr('y2', b[1]).attr('stroke', 'rgba(255,255,255,.22)').attr('stroke-width', 3);
        const feito = svg.append('line').attr('x1', a[0]).attr('y1', a[1]).attr('x2', a[0]).attr('y2', a[1]).attr('stroke', PRIMARY).attr('stroke-width', 4).style('filter', `drop-shadow(0 0 8px ${PRIMARY})`);
        const n = svg.selectAll('g.n').data(et).join('g').attr('transform', (_, i) => `translate(${P(i)})`);
        const c = n.append('circle').attr('r', 27).attr('fill', '#04090d').attr('stroke', PRIMARY).attr('stroke-width', 2.5), nu = n.append('text').attr('text-anchor', 'middle').attr('dy', 7).attr('font-size', 20).attr('font-weight', 800).attr('fill', PRIMARY).text((_, i) => i + 1);
        n.append('text').attr('x', em ? 48 : 0).attr('y', em ? -2 : 62).attr('text-anchor', em ? 'start' : 'middle').attr('font-size', 20).attr('font-weight', 800).attr('fill', '#fff').text(d => d[0]);
        n.append('text').attr('x', em ? 48 : 0).attr('y', em ? 20 : 87).attr('text-anchor', em ? 'start' : 'middle').attr('font-size', 15).attr('fill', '#c4d2da').text(d => d[1]);
        const pulso = svg.append('circle').attr('r', 9).attr('fill', '#fff').style('filter', `drop-shadow(0 0 12px ${PRIMARY})`);
        let t = 0, ant = 0; const des = () => { const k = Math.min(6, t / 1.25), i = Math.floor(k), e = d3.easeCubicInOut(k - i), z = Math.min(6, i + e), q = [a[0] + (b[0] - a[0]) * z / 6, a[1] + (b[1] - a[1]) * z / 6]; pulso.attr('cx', q[0]).attr('cy', q[1]).attr('opacity', t > 8.4 ? 0 : 1); feito.attr('x2', q[0]).attr('y2', q[1]); c.attr('fill', (_, j) => j <= z + .02 ? PRIMARY : '#04090d').attr('r', (_, j) => 27 + 6 * Math.max(0, 1 - Math.abs(z - j) * 4)); nu.attr('fill', (_, j) => j <= z + .02 ? '#04090d' : PRIMARY); };
        if (QUIETO) t = 7.5; des(); d3.timer(ms => { const dt = Math.min(.1, (ms - ant) / 1000); ant = ms; if (!ativo('fluxo')) return; t = t > 10 ? 0 : t + dt; des(); });
    })();

    // ===== Hash real (SHA-256): uma vírgula muda, o código inteiro muda =====
    const sha = (() => { const p = []; for (let k = 2; p.length < 64; k++) if (p.every(x => k % x)) p.push(k); const fr = x => (x - Math.floor(x)) * 2 ** 32 | 0, K = p.map(x => fr(Math.cbrt(x))), H0 = p.slice(0, 8).map(x => fr(Math.sqrt(x))), r = (x, n) => x >>> n | x << 32 - n;
        return s => { const b = [...new TextEncoder().encode(s)], L = b.length * 8, H = [...H0]; b.push(128); while (b.length % 64 != 56) b.push(0); for (let i = 7; i >= 0; i--) b.push(Math.floor(L / 2 ** (8 * i)) & 255);
            for (let o = 0; o < b.length; o += 64) { const w = []; for (let i = 0; i < 16; i++) w[i] = b[o + 4 * i] << 24 | b[o + 4 * i + 1] << 16 | b[o + 4 * i + 2] << 8 | b[o + 4 * i + 3]; for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ x >>> 3) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ y >>> 10) | 0; }
                let [a, c, d, e, f, g, h, j] = H; for (let i = 0; i < 64; i++) { const t = j + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & h) + K[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0; j = h; h = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; } [a, c, d, e, f, g, h, j].forEach((v, i) => H[i] = H[i] + v | 0); }
            return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join(''); }; })();
    (function () {
        const el = document.getElementById('hash'), msg = document.getElementById('hash-msg'), st = document.getElementById('hash-st'), F = ['Combinado, pago na sexta.', 'Combinado pago na sexta.'], h = F.map(sha); el.innerHTML = '<i></i>'.repeat(64); const cs = [...el.children];
        const mostra = v => { let n = 0; cs.forEach((c, i) => { const m = v && h[0][i] !== h[1][i]; n += m ? 1 : 0; const p = () => { c.textContent = h[v][i]; c.className = m ? 'x' : ''; }; if (QUIETO) p(); else { let k = 0; const it = setInterval(() => { c.textContent = '0123456789abcdef'[Math.random() * 16 | 0]; if (++k > 4 + i / 8) { clearInterval(it); p(); } }, 40); } }); msg.textContent = F[v]; st.innerHTML = v ? `<b class="a">Sem a vírgula:</b> ${n} de 64 posições mudaram` : '<b>Original:</b> o hash confere'; };
        let v = 0; mostra(0); setInterval(() => { if (ativo('hash')) { v = 1 - v; mostra(v); } }, 4200);
    })();

    // ===== Listas que acendem item a item e registro de eventos =====
    document.querySelectorAll('[data-ciclo]').forEach(b => { const it = [...b.children]; let k = 0; const f = () => it.forEach((e, i) => e.classList.toggle('on', i === k)); f(); if (!b.id) b.id = 'c' + Math.random().toString(36).slice(2); setInterval(() => { if (ativo(b.id)) { k = (k + 1) % it.length; f(); } }, 1500); });
    (function () { const l = [...document.querySelectorAll('#eventos > div')]; let k = QUIETO ? 99 : 0; const f = () => l.forEach((e, i) => e.classList.toggle('on', i < k)); f(); setInterval(() => { if (ativo('eventos')) { k = k > l.length + 4 ? 0 : k + 1; f(); } }, 750); })();

    // ===== Passagem de tela: teclado, roda, pontos, botão e links internos =====
    const tela = { atual: -1, travada: false, total: secs.length };
    const el = { barra: document.getElementById('barra'), avancar: document.getElementById('avancar'), pontos: document.getElementById('pd-pontos'), pausa: document.getElementById('pd-pausa') };
    const cinema = () => !QUIETO && innerWidth >= 900 && innerHeight >= 560;

    el.pontos.append(...secs.map((s, i) => {
        const b = document.createElement('button'), nome = document.createElement('span');
        b.type = 'button'; b.setAttribute('aria-label', `Tela ${i + 1}: ${s.dataset.nome}`); nome.textContent = s.dataset.nome;
        b.append(nome); b.addEventListener('click', () => irPara(i)); return b;
    }));

    function marcar(i) {
        if (i === tela.atual) return;
        const nova = secs[i], ultima = i === tela.total - 1;
        if (tela.atual >= 0) { secs[tela.atual].classList.remove('ativa'); el.pontos.children[tela.atual].removeAttribute('aria-current'); }
        tela.atual = i; nova.classList.add('ativa', 'vista'); el.pontos.children[i].setAttribute('aria-current', 'true');
        Object.assign(document.body.dataset, { lado: nova.dataset.lado, fim: ultima ? '1' : '' });
        el.barra.style.width = `${i / (tela.total - 1) * 100}%`;
        el.avancar.classList.toggle('volta', ultima); el.avancar.setAttribute('aria-label', ultima ? 'Voltar ao início' : 'Próxima tela');
        pdFundo.ir(nova); contar(nova);
    }

    function irPara(alvo) {
        const i = Math.min(tela.total - 1, Math.max(0, alvo));
        if (tela.travada || i === tela.atual) return;
        if (!cinema()) return secs[i].scrollIntoView({ behavior: QUIETO ? 'instant' : 'smooth' });
        const antiga = secs[tela.atual]; tela.travada = true; antiga.classList.add('sai');
        setTimeout(() => { antiga.classList.remove('sai'); secs[i].scrollIntoView({ behavior: 'instant' }); marcar(i); }, 330);
        setTimeout(() => { tela.travada = false; }, 1250);
    }

    // Rolagem livre (celular): vale a tela que cruza o meio da janela.
    const noMeio = () => { const meio = innerHeight / 2; let achada = 0; for (let i = 0; i < tela.total; i++) if (secs[i].getBoundingClientRect().top <= meio) achada = i; return achada; };
    addEventListener('scroll', () => { if (!tela.travada) marcar(noMeio()); }, { passive: true });

    addEventListener('wheel', ev => {
        if (ev.ctrlKey || !cinema()) return;
        const desce = ev.deltaY > 0, { top, bottom } = secs[tela.atual].getBoundingClientRect(), sobra = desce ? bottom - innerHeight : -top;
        if (sobra > 4) return; // tela mais alta que a janela: deixa rolar até a borda
        ev.preventDefault(); if (Math.abs(ev.deltaY) > 4) irPara(tela.atual + (desce ? 1 : -1));
    }, { passive: false });

    const TECLAS = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, Home: -Infinity, End: Infinity };
    addEventListener('keydown', ev => {
        const passo = TECLAS[ev.key];
        if (!passo || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.key === ' ' && ev.target.closest('a, button'))) return;
        ev.preventDefault(); irPara(tela.atual + passo);
    });

    el.avancar.addEventListener('click', () => irPara(tela.atual === tela.total - 1 ? 0 : tela.atual + 1));
    document.querySelectorAll('a[data-ir]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); irPara(secs.findIndex(s => s.id === a.dataset.ir)); }));

    const aplicarPausa = () => { el.pausa.textContent = parado ? 'Ativar movimento' : 'Pausar movimento'; pdFundo.pausa = parado; };
    el.pausa.addEventListener('click', () => { parado = !parado; aplicarPausa(); });
    aplicarPausa(); marcar(noMeio());
})();
