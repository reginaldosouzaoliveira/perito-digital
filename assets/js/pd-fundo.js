/* ==============================================================
   pd-fundo.js · fotos em tela cheia com transições em WebGL
   Cada <section> declara a foto e a transição de entrada:
     data-foto="nome"  data-lado="e|d|c"  (lado do texto)
     data-corte="zoom,cx,cy"  data-trans="0..4"  data-lupa="x,y"
   Transições: 0 mosaico · 1 varredura · 2 líquida · 3 lente · 4 lâminas
   ============================================================== */
(function () {
    'use strict';
    var QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cv = document.getElementById('pd-fundo'), gl = cv.getContext('webgl', { antialias: false, alpha: false });
    var cor = getComputedStyle(document.documentElement).getPropertyValue('--mira-primary').trim() || '#38C8F0';
    var rgb = [1, 3, 5].map(function (i) { return parseInt(cor.slice(i, i + 2), 16) / 255; });
    var api = window.pdFundo = { ir: function () {}, pausa: false, ok: false };
    if (!gl) {   // sem WebGL: a foto vira fundo comum de cada slide
        document.querySelectorAll('section[data-foto]').forEach(function (s) { if (PD_FOTOS[s.dataset.foto]) { s.style.background = 'linear-gradient(rgba(0,0,0,.72),rgba(0,0,0,.82)),url(' + PD_FOTOS[s.dataset.foto] + ') center/cover'; } });
        return;
    }
    var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
    var FS = 'precision highp float;varying vec2 v;uniform sampler2D A,B;uniform vec4 cA,cB;uniform vec2 iA,iB,res,mouse;uniform float p,tipo,t,kA,kB;uniform vec3 cor,lupa;' +
    'float H(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}' +
    'float N(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}' +
    'float F(vec2 q){return N(q)*.55+N(q*2.1+7.)*.3+N(q*4.3+3.)*.15;}' +
    /* cobre a tela com a foto; no celular em pé, a foto ocupa a metade de cima */
    'vec2 cob(vec2 u,vec2 im,vec4 c,float k){float em=step(res.x,res.y*.85);vec2 r=vec2(res.x,res.y*mix(1.,.5,em));u.y/=mix(1.,.5,em);float s=r.x/r.y;vec2 vis=s>im.x?vec2(1.,im.x/s):vec2(s/im.x,1.);vis/=c.x*k;vec2 ce=clamp(c.yz+mouse*.012,vis*.5,1.-vis*.5);return ce+(u-.5)*vis;}' +
    'vec3 aur(vec2 u){float n=F(u*2.2+vec2(t*.03,-t*.02));float d=distance(u,vec2(.5,.42));return cor*(.10*smoothstep(.75,.0,d)+.05*n*smoothstep(.95,.2,d));}' +
    'vec3 luz(vec3 c,vec2 u,float lado,float im){float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.82)*vec3(.88,.98,1.06);float em=step(res.x,res.y*.85);' +
      'float x=lado<-.5?u.x:(lado>.5?1.-u.x:.5);float m=abs(lado)<.5?mix(.24,.86,smoothstep(.22,.60,distance(u,vec2(.5,.52)))):mix(.09,.92,smoothstep(.34,.80,x));m=mix(m,mix(.80,.0,smoothstep(.20,.47,u.y)),em);' +
      'm*=mix(1.,.35,smoothstep(.72,1.,u.y)*(1.-em));m*=1.-.35*smoothstep(.12,.0,u.y);return c*m;}' +
    'vec3 pa(vec2 u,vec2 su){if(iA.y<.5)return aur(su);vec2 q=cob(u,iA,cA,kA);return luz(texture2D(A,q).rgb,su,cA.w,iA.x);}' +
    'vec3 pb(vec2 u,vec2 su){if(iB.y<.5)return aur(su);vec2 q=cob(u,iB,cB,kB);return luz(texture2D(B,q).rgb,su,cB.w,iB.x);}' +
    'void main(){vec2 u=v,as=vec2(res.x/res.y,1.);vec3 c;' +
      /* lupa: amplia a foto dentro do aro */
      'float dl=distance(u*as,lupa.xy*as);vec2 w=u;float aro=0.;if(lupa.z>.001){float q=dl/lupa.z;if(q<1.){w=lupa.xy+(u-lupa.xy)*mix(.50,.62,q*q);}aro=smoothstep(.045,.0,abs(q-1.))*1.;}' +
      'if(p<=0.)c=pa(w,u);else if(p>=1.)c=pb(w,u);' +
      'else if(tipo<.5){float n=min(res.x,res.y)/13.;vec2 ce=floor(u*res/n),lo=fract(u*res/n);float h=H(ce)*.55+.25*(ce.x*n/res.x);float q=smoothstep(h,h+.2,p);vec2 pix=(ce+.5)*n/res;float s=sin(q*3.1416);vec2 uq=mix(u,pix+(lo-.5)*n/res*.35,s);c=mix(pa(uq,u),pb(uq,u),step(.5,q));float bd=smoothstep(.44,.5,max(abs(lo.x-.5),abs(lo.y-.5)));c+=cor*s*(.20+.9*bd);}' +
      'else if(tipo<1.5){float x=p*1.3-.15,d=u.x-x;float pe=exp(-abs(d)*22.);float bl=floor(u.y*46.);float gl=(H(vec2(bl,floor(t*22.)))-.5)*pe*.16;vec2 g=u+vec2(gl,0.);vec3 o;if(d<0.){o=vec3(pb(g+vec2(.012*pe,0.),u).r,pb(g,u).g,pb(g-vec2(.012*pe,0.),u).b);}else{o=vec3(pa(g+vec2(.012*pe,0.),u).r,pa(g,u).g,pa(g-vec2(.012*pe,0.),u).b);}c=o+cor*(exp(-abs(d)*190.)*1.5+pe*.28);}' +
      'else if(tipo<2.5){float f=F(u*as*2.6+t*.05)-.5;float e=p*p*(3.-2.*p);vec2 dA=vec2(f,F(u*as*2.6+9.)-.5)*e*.55,dB=vec2(f,F(u*as*2.6+9.)-.5)*(e-1.)*.55;float k=smoothstep(0.,1.,clamp((e*1.7-.35)+(f*1.1),0.,1.));c=mix(pa(.5+(u-.5)*(1.-.12*e)+dA,u),pb(.5+(u-.5)*(1.+.12*(1.-e))+dB,u),k);c+=cor*.35*k*(1.-k)*2.;}' +
      'else if(tipo<3.5){vec2 o=vec2(.5);float r=p*p*1.15+.0001,d=distance(u*as,o*as);float q=d/r;vec2 dir=(u-o);float bo=smoothstep(.72,1.,q);c=q<1.?pb(o+dir*(1.-.38*bo*(1.-p)),u):pa(o+dir*(1.-.10*p),u);c+=cor*exp(-abs(d-r)*42.)*(1.-p)*1.3;}' +
      'else{float n=10.,i=floor(u.x*n);float de=i/n*.42;float q=clamp((p-de)/.52,0.,1.);q=1.-pow(1.-q,4.);float sg=mod(i,2.)<.5?1.:-1.;vec2 uA=u+vec2(0.,q*sg),uB=u+vec2(0.,(q-1.)*sg);bool eB=sg>0.?u.y>1.-q:u.y<q;c=eB?pb(uB,u):pa(uA,u);float ln=sg>0.?1.-q:q;c+=cor*exp(-abs(u.y-ln)*60.)*step(.001,q)*step(q,.999)*1.1;}' +
      'c+=cor*aro*.95;if(lupa.z>.001&&dl<lupa.z)c=c*1.18+.02;' +
      'c+=(H(u*res+fract(t)*91.)-.5)*.028;gl_FragColor=vec4(c,1.);}';
    function sh(tp, src) { var s = gl.createShader(tp); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 'cA', 'cB', 'iA', 'iB', 'res', 'mouse', 'p', 'tipo', 't', 'kA', 'kB', 'cor', 'lupa'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var vazia = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, vazia); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0]));
    var tex = {};
    Object.keys(PD_FOTOS).forEach(function (n) {
        var im = new Image(); im.onload = function () {
            var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
            [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); });
            tex[n] = { x: x, a: im.naturalWidth / im.naturalHeight };
        }; im.src = PD_FOTOS[n];
    });
    function cena(s) { var c = (s.dataset.corte || '1,.5,.5').split(',').map(Number); return { n: s.dataset.foto, c: [c[0], c[1], c[2], { e: -1, d: 1 }[s.dataset.lado] || 0], l: s.dataset.lupa ? s.dataset.lupa.split(',').map(Number) : null, t0: performance.now() }; }
    var de = null, para = null, ini = 0, tipo = 0, DUR = QUIETO ? 1 : 1350, m = [0, 0], ma = [0, 0], pos = [.5, .5], mexeu = -1e9, lp = [.5, .5, 0], tempo = 0, ant = 0;
    api.ok = true;
    api.ir = function (s) { var n = cena(s); if (!para) { para = n; de = { n: null, c: [1, .5, .5, 0], t0: n.t0 }; } else { de = para; para = n; } ini = performance.now(); tipo = QUIETO ? 2 : +(s.dataset.trans || 0); };
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; pos = [e.clientX / innerWidth, e.clientY / innerHeight]; m = [pos[0] * 2 - 1, pos[1] * 2 - 1]; mexeu = performance.now(); });
    function liga(un, sl, o) { var T = o && o.n && tex[o.n]; gl.activeTexture(gl.TEXTURE0 + un); gl.bindTexture(gl.TEXTURE_2D, T ? T.x : vazia); gl.uniform1i(U[sl], un); gl.uniform2f(U['i' + sl], T ? T.a : 1, T ? 1 : 0); gl.uniform4fv(U['c' + sl], o ? o.c : [1, .5, .5, 0]); }
    function quadro(agora) {
        requestAnimationFrame(quadro); if (document.hidden || !para) return;
        var dt = Math.min(60, agora - ant); ant = agora; if (!api.pausa && !QUIETO) tempo += dt / 1000;
        var d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(innerWidth * d), Hh = Math.round(innerHeight * d); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh); }
        var q = api.fixar != null ? api.fixar : Math.min(1, (agora - ini) / DUR), p = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
        ma[0] += (m[0] - ma[0]) * .05; ma[1] += (m[1] - ma[1]) * .05;
        var alvo = null, R = 0;
        if (para.l && q >= 1 && innerWidth > innerHeight * .85) { var segue = agora - mexeu < 2200; alvo = segue ? [Math.min(pos[0], .38), pos[1]] : [para.l[0] + Math.sin(tempo * .7) * .08, para.l[1] + Math.sin(tempo * 1.1) * .07]; R = .19; }
        if (alvo) { lp[0] += (alvo[0] - lp[0]) * .10; lp[1] += (alvo[1] - lp[1]) * .10; } lp[2] += (R - lp[2]) * .10; if (lp[2] < .004) { lp[2] = 0; if (para.l) { lp[0] = para.l[0]; lp[1] = para.l[1]; } }
        function kb(o) { return 1.03 + (QUIETO ? 0 : .055 * (1 - Math.cos(Math.min(1, Math.max(0, (agora - o.t0) / 16000)) * Math.PI)) / 2); }
        liga(0, 'A', de); liga(1, 'B', para);
        gl.uniform2f(U.res, W, Hh); gl.uniform2f(U.mouse, QUIETO ? 0 : ma[0], QUIETO ? 0 : ma[1]); gl.uniform1f(U.p, q >= 1 ? 1 : p); gl.uniform1f(U.tipo, tipo); gl.uniform1f(U.t, tempo); gl.uniform1f(U.kA, kb(de)); gl.uniform1f(U.kB, kb(para)); gl.uniform3fv(U.cor, rgb); gl.uniform3fv(U.lupa, lp);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(quadro);
})();
