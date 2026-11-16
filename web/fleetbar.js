/* fleetbar.js - the one fleet bar, and the only copy.
 *
 * Drop exactly one tag into any page on any box, before </body>:
 *
 *   <script src="/fleetbar.js" defer data-section="fleet"></script>
 *
 * The tag draws the whole bar (brand, sections, More menu, theme toggle), picks LAN or tailnet
 * addresses to match how the page itself was reached, and marks the current section. No page
 * carries bar markup, so no page can drift from another and no menu fights another menu.
 *
 * data-section is one of: fleet, architecture, design, agency, seo, tools, health, models,
 * links, decisions. Leave it off and the bar works it out from the URL.
 *
 * Source of truth: /root/system/fleetbar/fleetbar.js (vault, git). Deploy a copy to every box's
 * web root with bin/fleetbar-deploy, then prove the copies match with bin/fleetbar-check.
 * Nothing depends on another box at runtime: each box serves its own copy of this file.
 */
(function () {
  if (window.__fleetbar) return;
  window.__fleetbar = 1;

  /* The reader's choice follows them from page to page (Ollie, 2026-11-14: "when I click on fleet it
     automatically goes to black... light > light, let the user decide always"). Every page used to
     declare its own theme, so leaving a light page landed on a dark one. This runs at the top of the
     file, before the bar or the page paints, and takes the theme from the link's ud_theme parameter
     first (that is how it crosses to another box, where the cookie and local storage do not reach),
     then the cookie, then local storage. The parameter is dropped from the address bar once read, so
     a copied URL does not pin someone else's theme. A page with no light/dark palette is unaffected:
     the attribute simply matches nothing there. */
  (function theme() {
    var t = null, chosen = false;
    try {
      var q = location.search.match(/[?&]ud_theme=(light|dark)(?=&|$)/);
      if (q) {
        t = q[1]; chosen = true;
        try {
          var clean = location.search.replace(/([?&])ud_theme=(light|dark)&?/, '$1').replace(/[?&]$/, '');
          history.replaceState(null, '', location.pathname + clean + location.hash);
        } catch (e) {}
      }
    } catch (e) {}
    if (!t) {
      try {
        var m = document.cookie.match(/(?:^|; )ud_theme=([^;]*)/);
        t = (m && m[1]) || localStorage.getItem('udh_theme');
        chosen = t === 'light' || t === 'dark';
      } catch (e) {}
    }
    /* No stored choice: follow the operating system, which is what the page already does for its own
       colours. Without this the attribute stays unset, so a light page (light by OS) handed the reader
       a dark page (dark by declaration) - exactly the fault he reported before toggling anything. */
    if (t !== 'light' && t !== 'dark') {
      t = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    var d = document.documentElement;
    d.setAttribute('data-theme', t);
    d.classList.toggle('light', t === 'light');
    if (chosen) {
      try {
        document.cookie = 'ud_theme=' + t + ';path=/;max-age=31536000;samesite=Lax';
        document.cookie = 'theme=' + t + ';path=/;max-age=31536000;samesite=lax';
        localStorage.setItem('udh_theme', t);
      } catch (e) {}
    }
    window.__fbTone = t;
  })();

  /* One list, both address families. lan is what works on the LAN, ts is what works over
     Tailscale; the bar picks whichever matches the page the reader is already on. */
  var TS = '.tail8ea96b.ts.net';
  var S = [
    { id: 'fleet',        label: 'Fleet',        lan: 'http://192.168.0.48:8088/command-centre.html',     ts: 'http://builder' + TS + ':8088/command-centre.html',
      sub: [
        { label: 'Menu',        lan: 'http://192.168.0.48:8088/menu.html',        ts: 'http://builder' + TS + ':8088/menu.html' },
        { label: 'Decisions',   lan: 'http://192.168.0.48:8088/decisions.html',   ts: 'http://builder' + TS + ':8088/decisions.html' },
        { label: 'Night checks',lan: 'http://192.168.0.48:8088/night/',           ts: 'http://builder' + TS + ':8088/night/' },
        { label: 'Wiki',        lan: 'http://192.168.0.48:8088/wiki.html',        ts: 'http://builder' + TS + ':8088/wiki.html' },
        { label: 'Claims',      lan: 'http://192.168.0.48:8088/claims.html',      ts: 'http://builder' + TS + ':8088/claims.html' }
      ] },
    { id: 'architecture', label: 'Architecture', lan: 'http://192.168.0.48:8088/architecture.html',       ts: 'http://builder' + TS + ':8088/architecture.html' },
    { id: 'design',       label: 'Design',       lan: 'http://192.168.0.166:8090/',                       ts: 'http://designer-box' + TS + ':8090/',
      /* The desk is the front door since 2026-11-14: log, links, live state. The tools it replaced are
         still served and still linked, one click down, but the desk is what a reader lands on. */
      sub: [
        { label: 'Desk',           lan: 'http://192.168.0.166:8090/',                    ts: 'http://designer-box' + TS + ':8090/' },
        { label: 'Canvas',         lan: 'http://192.168.0.166:8090/canvas/',             ts: 'http://designer-box' + TS + ':8090/canvas/' },
        { label: 'Style registry', lan: 'http://192.168.0.166:8090/registry/',           ts: 'http://designer-box' + TS + ':8090/registry/' },
        { label: 'Brand brains',   lan: 'http://192.168.0.166:8090/brands/',             ts: 'http://designer-box' + TS + ':8090/brands/' },
        { label: 'Studio console', lan: 'http://192.168.0.166:8090/studio/',             ts: 'http://designer-box' + TS + ':8090/studio/' },
        { label: 'Old hub',        lan: 'http://192.168.0.166:8090/system.html',          ts: 'http://designer-box' + TS + ':8090/system.html' }
      ] },
    { id: 'agency',       label: 'Agency',       lan: 'http://192.168.0.40:3000/',                        ts: 'http://underdog-box' + TS + ':3000/' },
    { id: 'seo',          label: 'SEO',          lan: 'http://192.168.0.40:3001/',                        ts: 'http://underdog-box' + TS + ':3001/' },
    { id: 'tools',        label: 'Tools',        lan: 'http://192.168.0.40:5055/fleet-tools',             ts: 'http://underdog-box' + TS + ':5055/fleet-tools', more: 1 },
    { id: 'health',       label: 'Health',       lan: 'http://192.168.0.48:8088/site-health.html',         ts: 'http://builder' + TS + ':8088/site-health.html', more: 1 },
    { id: 'models',       label: 'Models',       lan: 'http://192.168.0.48:8088/model-ledger.html',        ts: 'http://builder' + TS + ':8088/model-ledger.html', more: 1 },
    { id: 'today', label: 'Today', lan: 'http://192.168.0.48:8088/today/', ts: 'http://builder' + TS + ':8088/today/', more: 1 },
  { id: 'ops',          label: 'Ops',          lan: 'http://192.168.0.48:8088/ops/', ts: 'http://builder' + TS + ':8088/ops/', more: 1 },
    { id: 'links',        label: 'All links',    lan: 'http://192.168.0.48:8088/fleet-links.html',         ts: 'http://builder' + TS + ':8088/fleet-links.html', more: 1 },
    { id: 'decisions',    label: 'Decisions',    lan: 'http://192.168.0.48:8088/decisions.html',           ts: 'http://builder' + TS + ':8088/decisions.html', more: 1 }
  ];

  /* Sizes and colours are copied from the underdog bar Ollie picked: 48px tall, 0.84rem links,
     8px radius, green only where it means something. The bar carries its own two palettes instead
     of borrowing the page's tokens: some pages never load ud-palette.css, and a bar that reads a
     token the page does not define is a black stripe on a light page (seen 2026-11-14). */
  var CSS = ''
    + '#ud-fleetbar,#ud-fleetbar *{box-sizing:border-box}'
    + '#ud-fleetbar{--fb-bg:#0a0a0a;--fb-ink:#ffffff;--fb-dim:rgba(255,255,255,.62);'
    +   '--fb-line:rgba(255,255,255,.16);--fb-hover:rgba(255,255,255,.08);'
    +   '--fb-on:rgba(0,255,85,.12);--fb-accent:#00ff55;--fb-accent-ink:#04160a}'
    + '#ud-fleetbar[data-tone="light"]{--fb-bg:#f5f5f0;--fb-ink:#1a1a1a;--fb-dim:#4a4a45;'
    +   '--fb-line:#e2e0d6;--fb-hover:#efece2;--fb-on:rgba(7,122,60,.10);'
    +   '--fb-accent:#077a3c;--fb-accent-ink:#ffffff}'
    + '#ud-fleetbar{position:sticky;top:0;z-index:9999;display:flex;align-items:center;gap:8px;'
    + 'min-height:48px;height:48px;flex-shrink:0;padding:6px var(--fb-gutter,24px);background:var(--fb-bg);'
    + 'color:var(--fb-ink);border-bottom:1px solid var(--fb-line);'
    + "font-family:var(--ud-font-sans,Inter,system-ui,sans-serif);font-size:13.5px;line-height:1.2}"
    + '#ud-fleetbar .fb-brand{display:flex;align-items:center;line-height:18px;height:18px;margin-right:8px;'
    + 'flex:0 0 auto;max-height:100%;white-space:nowrap}'
    + '#ud-fleetbar .fb-brand{text-decoration:none;color:var(--fb-ink);font-weight:700;font-size:16px;letter-spacing:-.04em;'
    + "font-family:var(--ud-font-heading,'Rethink Sans',Inter,sans-serif)}"
    + '#ud-fleetbar .fb-brand > span{margin:0!important;padding:0!important;align-self:center;line-height:18px}'
    + '#ud-fleetbar .fb-brand .dot{color:var(--fb-accent);font-size:1.05em;line-height:1;align-self:center;margin-inline:1px;transform:translateY(-.06em)}'
    + '#ud-fleetbar .fb-brand .sec{font-weight:600;letter-spacing:0;text-transform:lowercase;color:var(--fb-ink)}'
    + '#ud-fleetbar .fb-primary{display:flex;align-items:center;gap:2px;flex:1 1 auto;min-width:0;overflow:visible}'
    + '/* fb-primary must not scroll: an overflow container clips the dropdown to the bar and it'
    +   ' lands behind the page chrome (seen on the design hub). Links that do not fit go to More instead. */'
    + '#ud-fleetbar a.fb-link{flex:none;text-decoration:none;color:var(--fb-dim);'
    + 'padding:5px 9px;border-radius:8px;white-space:nowrap}'
    + '#ud-fleetbar a.fb-link:hover{color:var(--fb-ink);background:var(--fb-hover)}'
    + '#ud-fleetbar a.fb-link.active{color:var(--fb-ink);background:var(--fb-on)}'
    + '#ud-fleetbar a.fb-off{opacity:.45;cursor:not-allowed}'
    + '#ud-fleetbar .fb-right{margin-left:auto;display:flex;align-items:center;gap:6px;flex:none}'
    + '#ud-fleetbar .fb-item{position:relative;display:flex;flex:none}'
    + '#ud-fleetbar a.fb-parent .fb-caret{font-size:.7em;margin-left:5px;opacity:.7}'
    + '#ud-fleetbar .fb-sub{display:none;position:absolute;top:calc(100% + 7px);left:0;z-index:9;'
    +   'flex-direction:column;gap:2px;min-width:196px;padding:6px;background:var(--fb-bg);'
    +   'border:1px solid var(--fb-line);border-radius:10px;box-shadow:0 10px 26px rgba(0,0,0,.22)}'
    /* A 7px gap between a parent and its list is a dead zone: the pointer leaves the item, hover
       ends, the list vanishes before the pointer arrives. He reported exactly that on the design
       desk ("the mouse over doesn't stay, so I can't click any of the other options"). The gap is
       bridged by the item itself, only for items that have a list, so no other link grows a
       click-eating strip under the bar. */
    + '#ud-fleetbar .fb-item:has(.fb-sub)::after{content:"";display:none;position:absolute;'
    +   'left:-4px;right:-4px;top:100%;height:22px}'
    + '#ud-fleetbar .fb-item:hover::after,#ud-fleetbar .fb-item:focus-within::after,#ud-fleetbar .fb-item.open::after{display:block}'
    + '#ud-fleetbar .fb-item:hover .fb-sub,#ud-fleetbar .fb-item:focus-within .fb-sub,#ud-fleetbar .fb-item.open .fb-sub{display:flex}'
    + '#ud-fleetbar .fb-sub a.fb-link{display:block;padding:7px 10px;border-radius:7px;color:var(--fb-dim)}'
    + '#ud-fleetbar .fb-sub a.fb-link:hover{color:var(--fb-ink);background:var(--fb-hover)}'
    + '#ud-fleetbar .fb-more{position:relative}'
    + '#ud-fleetbar .fb-toggle{font:inherit;font-size:13.5px;line-height:1;color:var(--fb-dim);'
    + 'background:transparent;border:1px solid var(--fb-line);border-radius:8px;'
    + 'padding:4px 10px;height:28px;cursor:pointer}'
    + '#ud-fleetbar .fb-toggle.active{color:var(--fb-ink);border-color:var(--fb-accent);'
    + 'background:var(--fb-on)}'
    + '#ud-fleetbar .fb-toggle:hover{color:var(--fb-accent-ink);border-color:var(--fb-accent);'
    + 'background:var(--fb-accent)}'
    + '#ud-fleetbar .fb-menu{position:absolute;right:0;left:auto;top:calc(100% + 6px);min-width:180px;'
    + 'max-height:calc(100dvh - 64px);overflow-y:auto;display:flex;flex-direction:column;gap:2px;'
    + 'padding:6px;background:var(--fb-bg);border:1px solid var(--fb-line);border-radius:8px;'
    + 'box-shadow:0 10px 24px rgba(0,0,0,.35)}'
    + '#ud-fleetbar .fb-menu[hidden]{display:none}'
    + '#ud-fleetbar .fb-menu a.fb-link{display:block;padding:8px 10px}'
    + '#ud-fleetbar a:focus-visible,#ud-fleetbar button:focus-visible{outline:2px solid var(--fb-accent);outline-offset:2px}'
    + '#ud-fleetbar .fb-theme{width:30px;height:30px;padding:0;display:inline-flex;align-items:center;justify-content:center;'
    +   'border-color:transparent;background:transparent;color:var(--fb-dim)}'
    + '#ud-fleetbar .fb-theme:hover{color:var(--fb-ink);background:var(--fb-hover);border-color:transparent}'
    + '#ud-fleetbar .fb-theme svg{width:16px;height:16px;display:block;overflow:visible}'
    /* The bar owns light and dark for the whole fleet. A page that draws its own theme button puts
       two controls on one job, and they disagree: the page writes its own key, so the bar's choice
       is lost on the next load. Hide the duplicate here, once, instead of teaching every generator
       on every box to stop drawing one. The bar's own toggle is #udThemeToggle and is never
       matched. */
    + 'button[onclick*="data-theme"]:not(#udThemeToggle),'
    + '[aria-label="Toggle light and dark"]:not(#udThemeToggle),'
    + '[aria-label="Toggle dark mode"]:not(#udThemeToggle){display:none!important}'
    /* One orb, not two glyphs: the sun's disc grows into the moon's while a black circle in the
       mask slides in and takes the bite out of it, and the rays retract as it goes. Every part is
       a transition on the same 0.5s curve, so night and day are one continuous shape, in both
       directions. The geometry is CSS (r, cx, cy) so the browser interpolates it. */
    + '#ud-fleetbar .fb-rays{transform-origin:12px 12px;transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .34s ease}'
    + '#ud-fleetbar .fb-orb{transform-origin:12px 12px;transition:r .5s cubic-bezier(.2,.7,.2,1),transform .5s cubic-bezier(.2,.7,.2,1)}'
    + '#ud-fleetbar .fb-cut{transition:cx .5s cubic-bezier(.2,.7,.2,1),cy .5s cubic-bezier(.2,.7,.2,1),r .5s cubic-bezier(.2,.7,.2,1)}'
    + '#ud-fleetbar[data-tone="dark"] .fb-rays{opacity:0;transform:rotate(70deg) scale(.3)}'
    + '#ud-fleetbar[data-tone="dark"] .fb-orb{r:7.3}'
    + '#ud-fleetbar[data-tone="dark"] .fb-cut{cx:17.6;cy:6.4;r:6.9}'
    + '#ud-fleetbar[data-tone="light"] .fb-orb{r:4.1}'
    + '#ud-fleetbar[data-tone="light"] .fb-cut{cx:32;cy:1;r:6.6}'
    + '#ud-fleetbar .fb-theme:hover .fb-orb{transform:rotate(-14deg) scale(1.06)}'
    + '#ud-fleetbar .fb-theme:active svg{transform:scale(.92)}'
    + '@media(prefers-reduced-motion:reduce){#ud-fleetbar .fb-rays,#ud-fleetbar .fb-orb,#ud-fleetbar .fb-cut{transition:none}}'
    /* The page changes tone at the same time as the icon: for 420ms every element crossfades its
       colours instead of snapping. The bar is excluded so its own icon animation keeps its curve. */
    + 'html.fb-switching *:not(#ud-fleetbar, #ud-fleetbar *){transition:background-color .34s ease,color .34s ease,border-color .34s ease,fill .34s ease,stroke .34s ease}'
    + '@media(prefers-reduced-motion:reduce){html.fb-switching *:not(#ud-fleetbar, #ud-fleetbar *){transition:none}}'
    /* One page shell for the fleet (Ollie, 2026-11-14). A left-pinned column at 18px on a wide
       screen is what he called "everything is messed up with hard left aligned" - a report or a
       list starting at the left edge with half the window empty reads worse than a centred one.
       So: the body owns the gutter, and the page's own content wrapper goes back to centring and
       keeps its own horizontal padding. Pages that declare a max-width get a centred column; a
       full-bleed dashboard still fills the window minus the gutter, which is what it wants. */
    + 'html{--fb-gutter:24px!important}'
    + 'body{margin-left:0!important;margin-right:0!important;box-sizing:border-box;'
    +   'padding-left:var(--fb-gutter)!important;padding-right:var(--fb-gutter)!important}'
    /* A page whose body IS the column (a capped body, no inner wrapper) must still centre. The rule
       above forces its margins to zero, which pinned the column to the left edge with the rest of the
       window empty (Ollie, 2026-11-15). The bar measures the body and sets this attribute only when
       the body really is capped narrower than the window. */
    + 'html[data-fb-centred] body{margin-left:auto!important;margin-right:auto!important}'
    + 'body > main,body > .wrap,body > .home-wrap,body > .container,body > #app,'
    + 'body > *:not(#ud-fleetbar) > main{'
    +   'box-sizing:border-box;margin-left:auto!important;margin-right:auto!important}'
    + '@media(max-width:560px){html{--fb-gutter:12px!important}}'
    + '@media(max-width:560px){#ud-fleetbar{padding:6px var(--fb-gutter,12px);gap:4px}'
    + '#ud-fleetbar a.fb-link{padding:5px 7px}'
    + '#ud-fleetbar .fb-brand{font-size:15px}'
    /* a thumb needs 40px: the brand name, the More button and the theme switch were 27, 28 and 30 on a
       phone, so a tap missed them. The bar grows to fit rather than the targets staying small. */
    + '#ud-fleetbar{min-height:52px}'
    + '#ud-fleetbar a,#ud-fleetbar button{min-height:40px;min-width:40px;display:inline-flex;align-items:center;justify-content:center}}'
    + '#ud-fleetbar.fb-compact .fb-primary{display:none}';

  function style() {
    var s = document.createElement('style');
    s.id = 'ud-fleetbar-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function guess() {
    var h = location.hostname, p = location.port, path = location.pathname;
    if (p === '3001') return 'seo';
    if (p === '3000') return 'agency';
    if (p === '5055') return path.indexOf('/fleet-tools') === 0 ? 'tools' : 'agency';
    if (p === '8090') return 'design';
    if (/architecture/.test(path)) return 'architecture';
    if (/site-health/.test(path)) return 'health';
    if (/model-ledger/.test(path)) return 'models';
    if (/fleet-links/.test(path)) return 'links';
    if (/decisions/.test(path)) return 'decisions';
    if (p === '8088' && /^\/today/.test(path)) return 'today';
    if (p === '8088' && /^\/ops/.test(path)) return 'ops';
    if (p === '8088' && /^\/ideas/.test(path)) return 'tools';
    if (p === '8088') return 'fleet';
    return 'fleet';
  }

  function url(sec, tailnet) { return tailnet ? sec.ts : sec.lan; }

  function build() {
    var me = document.currentScript;
    var want = (me && me.getAttribute('data-section')) || document.body.getAttribute('data-section') || guess();
    var sec = S.filter(function (x) { return x.id === want; })[0] || S[0];

    /* A page opened by tailnet address gets tailnet links, otherwise its own links would be the
       one thing that stops working away from the house. LAN wins on the LAN. */
    var h = location.hostname;
    var tailnet = h.indexOf('100.') === 0 || /\.ts\.net$/.test(h);

    var bar = document.createElement('nav');
    bar.id = 'ud-fleetbar';
    bar.setAttribute('aria-label', 'Fleet sections');
    bar.innerHTML =
      '<a class="fb-brand" href="' + url(sec, tailnet) + '" aria-label="underdog.' + (sec.label || sec.id).toLowerCase() + '">' +
        '<span>underdog</span><span class="dot" aria-hidden="true">.</span>' +
        '<span class="sec">' + (sec.label || sec.id).toLowerCase() + '</span>' +
      '</a>' +
      '<div class="fb-primary"></div>' +
      '<span class="fb-right">' +
        '<span class="fb-more">' +
          '<button type="button" class="fb-toggle" id="udMore" aria-expanded="false" ' +
            'aria-haspopup="true" aria-controls="udMenu">More</button>' +
          '<span class="fb-menu" id="udMenu" hidden></span>' +
        '</span>' +
        '<button type="button" class="fb-toggle fb-theme" id="udThemeToggle" ' +
          'aria-label="Switch to light" title="Switch to light">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" ' +
            'stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' +
            '<defs><mask id="fb-mooncut" maskUnits="userSpaceOnUse" x="-3" y="-3" width="30" height="30">' +
              '<rect x="-3" y="-3" width="30" height="30" fill="#fff"/>' +
              '<circle class="fb-cut" cx="32" cy="1" r="6.6" fill="#000"/>' +
            '</mask></defs>' +
            '<g class="fb-rays">' +
              '<path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2' +
                'M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/></g>' +
            '<circle class="fb-orb" cx="12" cy="12" r="4.1" mask="url(#fb-mooncut)"/>' +
          '</svg></button>' +
      '</span>';

    var primary = bar.querySelector('.fb-primary'), menu = bar.querySelector('#udMenu');
    S.forEach(function (x) {
      var a = document.createElement('a');
      a.className = 'fb-link';
      a.href = url(x, tailnet);
      a.textContent = x.label;
      if (x.id === sec.id) { a.classList.add('active'); a.setAttribute('aria-current', 'page'); }
      if (!x.sub || x.more) { (x.more ? menu : primary).appendChild(a); return; }

      /* Two tiers, which is the shape Ollie asked for: the top row is where you are going, the row
         under an item is what is in there. Hover and keyboard open it; on a touch screen the parent
         link toggles the list, because there is no hover to rely on. */
      var item = document.createElement('span');
      item.className = 'fb-item';
      a.className += ' fb-parent';
      a.setAttribute('aria-haspopup', 'true');
      a.setAttribute('aria-expanded', 'false');
      var caret = document.createElement('span');
      caret.className = 'fb-caret'; caret.textContent = '\u25BE'; caret.setAttribute('aria-hidden', 'true');
      a.appendChild(caret);
      var sub = document.createElement('span');
      sub.className = 'fb-sub';
      x.sub.forEach(function (y) {
        var b = document.createElement('a');
        b.className = 'fb-link';
        b.href = url(y, tailnet);
        b.textContent = y.label;
        sub.appendChild(b);
      });
      item.appendChild(a);
      item.appendChild(sub);
      primary.appendChild(item);
      a.addEventListener('click', function (ev) {
        if (window.matchMedia && window.matchMedia('(hover: none)').matches) {
          ev.preventDefault();
          var open = item.classList.toggle('open');
          a.setAttribute('aria-expanded', open ? 'true' : 'false');
        }
      });
    });

    /* Settle the tone before the bar is in the document: added first, the icon would animate from
       light to dark on every page load. */
    tone();
    document.body.insertBefore(bar, document.body.firstChild);
    document.documentElement.style.setProperty('--ud-bar-h', '48px');

    /* A page that pads its own body, or caps it at a column (the night reports do both), puts the
       bar inset with a gap above it, so the same bar reads as a different one. Pull it flush to the
       top left and out to the viewport width, whatever box the page gave its body. */
    (function flush() {
      var c = getComputedStyle(document.body);
      var pt = parseFloat(c.paddingTop) || 0;
      function size() {
        var r = document.body.getBoundingClientRect();
        var pl = parseFloat(c.paddingLeft) || 0;
        /* The page's own margin counts too: a page that never resets body margin sits 8px down,
           which is exactly the kind of half-broken bar this is meant to stop. */
        bar.style.marginTop = -(r.top + pt) + 'px';
        bar.style.marginLeft = -(r.left + pl) + 'px';
        bar.style.marginRight = 'auto';
        bar.style.width = document.documentElement.clientWidth + 'px';
        /* A page rule that caps its own children at 100% shrinks the bar back inside the body's
           padding, so the width above is ignored. Say it here as well as measuring it. */
        bar.style.maxWidth = 'none';
      }
      size();
      /* A page that caps its own body narrower than the window is its own column: let it centre,
         or the forced zero margins leave it pinned to the left with the window empty. */
      (function centreCappedBody() {
        var mw = parseFloat(c.maxWidth);
        if (!isNaN(mw) && mw < document.documentElement.clientWidth) {
          document.documentElement.setAttribute('data-fb-centred', '1');
        }
      })();
      window.addEventListener('resize', size);
    })();

    /* No left-align pass here. This used to pick the widest block under the bar and zero its
       margin-left, margin-right and side padding, which is how a page that centres a column ended up
       hugging an edge with its own padding stripped (Ollie, 2026-11-15: 'it's all right aligned
       fucked'). The stylesheet above already centres the shells we know by name, and a page that
       centres its own column needs no help from the bar. */

    /* A page whose body is a flex or grid container treats the bar as one more item in that row: it
       lands mid-flow and shoves everything sideways. Designer's panel pages are built that way and
       centred their own column expecting a fixed banner (2026-11-14: ux-tools rendered its content as
       a 279px sliver at the right edge, with the page scrolling sideways). The bar owns the top of
       every page, so on that kind of body it goes out of flow and the body gets its height back. */
    (function neutralise() {
      var body = document.body, cs = getComputedStyle(body);
      // A centred capped body counts too: the bar cannot span a column that is narrower than the window,
      // and the margins that pull it flush to the left push its right edge past the viewport (measured on
      // the report pages, 2026-11-15: doc 1460 in a 1280 window). Fixed takes it out of the column.
      if (!/^(flex|grid)/.test(cs.display) && !document.documentElement.hasAttribute('data-fb-centred')) return;
      bar.style.position = 'fixed';
      bar.style.top = '0';
      bar.style.left = '0';
      bar.style.right = '0';
      bar.style.width = '100%';
      body.style.paddingTop = Math.round(bar.getBoundingClientRect().height) + 'px';
      body.dataset.fbBar = 'fixed';
    })();

    /* A link to another box carries the theme in the URL. The cookie is per host and local storage is
       per origin, so without this a light page on builder hands the reader a dark page on underdog
       (Ollie, 2026-11-14: "let the user decide always"). Same-host links are left alone: the cookie
       already travels with them. */
    bar.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      var to;
      try { to = new URL(a.href, location.href); } catch (e) { return; }
      if (to.host === location.host || !/^https?:$/.test(to.protocol)) return;
      to.searchParams.set('ud_theme', bar.getAttribute('data-tone') || 'dark');
      a.href = to.toString();
    }, true);

    /* never clip a label. When the section links do not fit, half a word ("Arch") in the bar is
       worse than a menu: they all move into More and the bar keeps brand, More and the toggle.
       Measured after the bar is at its real width. */
    (function fit() {
      if (primary.scrollWidth <= primary.clientWidth + 1) return;
      [].forEach.call([].slice.call(primary.children), function (el) { menu.appendChild(el); });
      bar.classList.add('fb-compact');
    })();

    /* The bar's own palette follows the page theme, read from the theme attribute rather than
       from tokens: auto follows the operating system, anything else is what it says. */
    function tone() {
      var d = document.documentElement, t = d.getAttribute('data-theme');
      /* A page that declares no theme (the night reports do not) is already following the operating
         system for its own colours, so the bar follows it too. Reading a missing attribute as "dark"
         put a black bar on a white page, which is the one thing Ollie notices first. */
      if (!t || t === 'auto') t = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
      bar.setAttribute('data-tone', t === 'light' ? 'light' : 'dark');
      var tb = bar.querySelector('#udThemeToggle');
      if (tb) {
        var to = t === 'light' ? 'dark' : 'light';
        tb.setAttribute('aria-label', 'Switch to ' + to);
        tb.title = 'Switch to ' + to;
      }
    }
    document.addEventListener('ud:theme', tone);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: light)');
      if (mq.addEventListener) mq.addEventListener('change', tone);
    }

    var btn = bar.querySelector('#udMore');
    /* a section that lives in More is still "where I am": say so on the closed button, or the bar
       looks like it has forgotten the page */
    if (sec.more) { btn.classList.add('active'); btn.setAttribute('aria-label', 'More, current section ' + sec.label); }
    function shut() { menu.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (menu.hasAttribute('hidden')) {
        menu.removeAttribute('hidden'); btn.setAttribute('aria-expanded', 'true');
      } else shut();
    });
    document.addEventListener('click', shut);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') shut(); });

    bar.querySelector('#udThemeToggle').addEventListener('click', function () {
      var d = document.documentElement;
      /* Read the tone the bar is actually showing, not the attribute: a page that declares no
         theme has no attribute, and the first click used to leave it on light doing nothing. */
      var next = bar.getAttribute('data-tone') === 'light' ? 'dark' : 'light';
      /* The whole page crosses over on the same beat as the icon, then the class comes off so a
         page's own transitions are its own again. */
      d.classList.add('fb-switching');
      setTimeout(function () { d.classList.remove('fb-switching'); }, 420);
      d.setAttribute('data-theme', next);
      d.classList.toggle('light', next === 'light');
      try {
        document.cookie = 'ud_theme=' + next + ';path=/;max-age=31536000;samesite=Lax';
        document.cookie = 'theme=' + next + ';path=/;max-age=31536000;samesite=lax';
      } catch (e) {}
      try { localStorage.setItem('udh_theme', next); } catch (e) {}
      document.dispatchEvent(new CustomEvent('ud:theme', { detail: next }));
      tone();
    });

    /* Anything sticky that pins itself to the very top sits *behind* the fleet bar, so a page's own
       menu bar vanished the moment you scrolled up and the article read as if it had scrolled past
       the menu (Ollie, 2026-11-15). Any sticky element at top:0 that is not the bar is docked under
       it by the bar's own height. Limited to plausible bars: asking every node on a long page costs
       more than it buys. */
    (function under() {
      var h = Math.round(bar.getBoundingClientRect().height) || 48;
      var sel = 'body > *, .ud-subnav, .fbar, [class*="bar" i], [class*="nav" i], ' +
                '[class*="crumb" i], [class*="header" i], [class*="toolbar" i]';
      var els = document.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el === bar || bar.contains(el) || el.dataset.fleetbarTop === '1') continue;
        var c = getComputedStyle(el);
        if (c.position !== 'sticky' && c.position !== '-webkit-sticky') continue;
        var t = parseFloat(c.top);
        if (isNaN(t) || t > 4) continue;
        el.style.top = h + 'px';
        el.dataset.fleetbarTop = '1';
      }
    })();

    /* A docked side panel (position:fixed, top:0, full height) would have its first 48px hidden
       under the bar, which reads as "the bar covers my menu". Push those down once, and only
       those: a short fixed banner, or anything floating above the bar, is left alone. */
    (function docked() {
      var vh = window.innerHeight;
      [].forEach.call(document.body.children, function (el) {
        if (el === bar || el.dataset.fleetbarFit === '1') return;
        var c = getComputedStyle(el);
        if (c.position !== 'fixed' || parseFloat(c.top) !== 0) return;
        if (parseFloat(c.zIndex) >= 9000 || el.getBoundingClientRect().height < vh * 0.6) return;
        el.style.top = '48px';
        el.style.maxHeight = 'calc(100dvh - 48px)';
        el.dataset.fleetbarFit = '1';
      });
    })();
  }

  // One place adds the phone stylesheet, so a page that carries the bar cannot miss it. Pages are written
  // by a dozen generators, and the ones that never linked /ud-mobile.css kept 18px prose links and 32px tabs
  // on a phone; a mechanical pass over 170 generated files would be undone by the next rebuild (2026-11-15).
  function mobileCss() {
    if (document.querySelector('link[href*="ud-mobile.css"]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '/ud-mobile.css';
    document.head.appendChild(l);
  }

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  style();
  mobileCss();
  ready(build);
})();
