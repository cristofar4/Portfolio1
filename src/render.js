import { readFileSync } from 'node:fs';
import site from '../site.config.js';
import { projects, playlist, tracks, tech } from './projects.js';
import { icon, brand, sprite } from './icons.js';
import { big } from './lib/big.js';

const media = JSON.parse(readFileSync(new URL('./data/media.json', import.meta.url), 'utf8'));
const by = id => projects.find(p => p.id === id);
const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const host = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const M = (id, f) => `./media/${id}/${f}`;
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const N = projects.length;
const FILM = 104; // the film's length in seconds: every place that shows or needs it reads it from here

// widths of Inter Bold capitals in em, so the giant word fits edge to edge before any script runs
const EM = { A: .713, B: .645, C: .726, D: .701, E: .608, F: .582, G: .736, H: .718, I: .259, J: .562, K: .686, L: .557, M: .894, N: .725, O: .748, P: .631, Q: .748, R: .65, S: .652, T: .635, U: .704, V: .706, W: .997, X: .697, Y: .69, Z: .634, 0: .65, 1: .39, 2: .599, 3: .62, 4: .657, 5: .6, 6: .617, 7: .55, 8: .614, 9: .617 };
const sum = [...site.wordmark].reduce((n, c) => n + (EM[c.toUpperCase()] || .7), 0).toFixed(3);

/* you, in one of the studio lighting setups. The still is only fetched when WebGL or JavaScript is missing. */
const SIZE = { hedge: [1068, 1414], barber: [1200, 1296], sky: [980, 1090] };
const me = (photo, mode, cls, alt) => `
<div class="me ${cls}" data-photo="${photo}" data-mode="${mode}" style="aspect-ratio:${SIZE[photo].join('/')}"${alt ? ` role="img" aria-label="${alt}"` : ' aria-hidden="true"'}>
  <canvas></canvas><noscript><img class="me__still" src="./me/still-${mode}.webp" width="${SIZE[photo][0]}" height="${SIZE[photo][1]}" alt=""></noscript>
</div>`;

const links = [['Websites', 'websites'], ['Playlist', 'playlist'], ['Case Studies', 'case-studies'], ['Top Tracks', 'top-tracks'], ['About', 'about']];

const phone = n => `+${n}`.replace(/^(\+234)(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3 $4');
const contacts = () => [
  site.whatsapp && { k: 'WhatsApp', v: phone(site.whatsapp), copy: `+${site.whatsapp}`, href: `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(site.opener)}`, i: brand('whatsapp') },
  site.email && { k: 'Email', v: site.email, copy: site.email, href: `mailto:${site.email}?subject=${encodeURIComponent('A new website')}&body=${encodeURIComponent(site.opener)}`, i: icon('envelope-simple', 'fill') },
  site.instagram && { k: 'Instagram', v: host(site.instagram).split('/').pop(), href: site.instagram, i: brand('instagram') },
  site.x && { k: 'X', v: host(site.x).split('/').pop(), href: site.x, i: brand('x') },
  site.linkedin && { k: 'LinkedIn', v: site.name, href: site.linkedin, i: icon('linkedin-logo', 'fill') },
  site.github && { k: 'GitHub', v: site.handle, href: site.github, i: brand('github') },
].filter(Boolean);

const nav = () => `
<a class="skip" href="#websites">Skip to the websites</a>
<header class="nav" data-tone="dark">
  <nav class="nav__links" aria-label="Main">${links.map(([t, h]) => `<a href="#${h}">${t}</a>`).join('')}</nav>
  <button class="nav__menu" type="button" aria-haspopup="dialog">${icon('list', 'bold')}<span>Menu</span></button>
  <a class="nav__name" href="#top" aria-label="${site.name}, back to the top">${site.wordmark}</a>
  <a class="nav__cta" href="#contact">Contact</a>
</header>
<dialog class="menu" aria-label="Menu">
  <button class="menu__x" type="button" aria-label="Close menu">${icon('x', 'bold')}</button>
  <nav aria-label="Mobile">${links.map(([t, h]) => `<a href="#${h}">${t}</a>`).join('')}<a href="#contact">Contact</a></nav>
</dialog>`;

const hero = () => `
<section class="hero" id="top" data-tone="dark" style="--sum:${sum}">
  <div class="hero__pin">
    <canvas class="hero__around" aria-hidden="true"></canvas>
    <div class="hero__frame">
      <canvas class="hero__bg" aria-hidden="true"></canvas>
      <p class="word" aria-hidden="true">${[...site.wordmark].map(c => `<span><b>${c}</b></span>`).join('')}</p>
      ${me('hedge', 'hero', 'hero__me', `${site.name}, looking down over their glasses, in a deep red studio light`)}
      <div class="hero__shade" aria-hidden="true"></div>
      <div class="hero__copy">
        <h1><span class="sr">${site.name}, web designer and developer. </span>${site.headline.map(l => `<span class="ln"><span>${l}</span></span>`).join(' ')}</h1>
        <p class="hero__sub">${site.intro}</p>
        <div class="hero__cta">
          <a class="pill pill--white" href="#contact">Start Your Project ${icon('arrow-right', 'bold')}</a>
          <a class="round" href="./film/chris-wide.mp4" data-film aria-label="Watch the film, ${Math.floor(FILM / 60)} minute ${FILM % 60} seconds">${icon('play', 'fill')}</a>
        </div>
      </div>
    </div>
  </div>
</section>`;

const laptop = () => `
<section class="lap sheet" id="websites" data-tone="light" style="--n:${N}">
  <div class="lap__pin">
    <div class="lap__wall" aria-hidden="true"></div>
    <div class="lap__title">
      <h2><span>Build Your</span> <b>Website</b></h2>
      <div class="lap__cross"><i></i><i></i><p data-lap="line">${projects[0].line}</p></div>
    </div>
    ${me('barber', 'lap', 'lap__me', `${site.name} in profile, looking down at the laptop`)}
    <div class="mac" aria-hidden="true">
      <div class="mac__rig">
        <div class="mac__edge"></div>
        <div class="mac__lid">
          <div class="mac__back"></div>
          <div class="mac__face">
            <div class="mac__screen">
              <div class="mac__url"><i></i><i></i><i></i><span data-lap="url">${host(projects[0].url)}</span></div>
              <div class="mac__view"><div class="feed">${projects.map((p, i) => {
                const [w, h] = media[p.id].strip;
                return `<img ${i ? `data-` : ''}src="${M(p.id, 'strip-s.webp')}" ${i ? 'data-' : ''}srcset="${M(p.id, 'strip-s.webp')} 640w, ${M(p.id, 'strip.webp')} 1120w" sizes="(max-width:760px) 92vw, 64vw" width="${w}" height="${h}" alt="" decoding="async">`;
              }).join('')}</div></div>
              <div class="mac__glare"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="desk">
      <div class="desk__now"><p><b data-lap="name">${projects[0].name}</b><span data-lap="kind">${projects[0].kind}</span></p>
        <a class="desk__go" data-lap="go" href="${projects[0].url}" target="_blank" rel="noopener">Visit site ${icon('arrow-up-right', 'bold')}</a></div>
      <div class="desk__move">
        <button class="desk__step" type="button" data-lap="prev" aria-label="Previous website">${icon('caret-left', 'bold')}</button>
        <button class="desk__step" type="button" data-lap="next" aria-label="Next website">${icon('caret-right', 'bold')}</button>
        <p class="desk__hint"><span>Drag to read it, flick to move on.</span><span>Scroll slowly over the screen to read it, or fast to move on.</span></p>
        <a class="desk__skip" href="#playlist">Skip ${icon('caret-double-down', 'bold')}</a></div>
      <ol class="desk__list">${projects.map((p, i) => `<li><a href="${p.url}" data-i="${i}" aria-label="${esc(p.name)}"${i ? '' : ' aria-current="true"'}><i><s></s></i><span>${p.name}</span></a></li>`).join('')}</ol>
    </div>
  </div>
</section>`;

const total = playlist.reduce((s, id) => s + (media[id].dur || 12), 0);
const wall = () => {
  const f = by(playlist[0]);
  return `
<section class="wall sheet" id="playlist" data-tone="dark" style="--a:${f.tint[0]};--b:${f.tint[1]}">
  <div class="wall__room" aria-hidden="true"></div>
  <header class="wall__head">${icon('playlist', 'bold')}<h2>Websites by ${site.name}</h2></header>
  <div class="flow" role="group" aria-label="${N} websites, playing one at a time. Left and right arrow keys change the website.">
    ${playlist.map((id, i) => {
      const p = by(id);
      return `<button class="disc" type="button" data-i="${i}" aria-label="Play ${esc(p.name)}, ${p.kind.toLowerCase()}">
      <span class="disc__art"><img src="${M(id, 'home.webp')}" width="1120" height="700" alt="" loading="lazy" decoding="async"></span>
      <span class="disc__info"><b>${p.name}</b> <span>${p.kind}</span></span></button>`;
    }).join('')}
  </div>
  <div class="bar">
    <div class="bar__ctl">
      <button type="button" data-wall="prev" aria-label="Previous website">${icon('rewind', 'fill')}</button>
      <button type="button" data-wall="play" aria-label="Play">${icon('play', 'fill', 'is-play')}${icon('pause', 'fill', 'is-pause')}</button>
      <button type="button" data-wall="next" aria-label="Next website">${icon('fast-forward', 'fill')}</button>
      <button type="button" data-wall="shuffle" aria-label="Shuffle" aria-pressed="false">${icon('shuffle', 'bold')}</button>
    </div>
    <div class="bar__now">
      <img data-wall="thumb" src="${M(f.id, 'home.webp')}" width="1120" height="700" alt="" loading="lazy">
      <p aria-live="polite"><b data-wall="name">${f.name}</b><span data-wall="kind">${f.kind}</span></p>
      <div class="bar__seek" data-wall="seek" role="slider" tabindex="0" aria-label="Position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    </div>
    <div class="bar__more">
      <button type="button" data-wall="full" aria-label="Watch full screen">${icon('corners-out', 'bold')}</button>
      <a data-wall="open" href="${f.url}" target="_blank" rel="noopener" aria-label="Open this website">${icon('arrow-square-out', 'bold')}</a>
    </div>
  </div>
  ${me('hedge', 'wall', 'wall__me', '')}
  <p class="wall__foot">${N} websites, ${Math.floor(total / 60)} min ${Math.round(total % 60)} s</p>
</section>`;
};

const cases = () => {
  const f = by('field');
  return `
<section class="case sheet" id="case-studies" data-tone="light">
  <header class="case__head"><h2><span>Case ${`<i class="tube">${icon('play', 'fill')}</i>`}</span><b>Studies</b></h2></header>
  <div class="pz" style="--wipe:1">
    <div class="pz__side pz__side--live">
      <div class="pz__red" aria-hidden="true"></div>
      <div class="pz__shot"><img data-pz="shot" src="${M(f.id, 'home.webp')}" width="1120" height="700" alt="The ${f.name} home page" loading="lazy" decoding="async"></div>
      <div data-pz="big">${big(f)}</div>
      ${me('sky', 'poster', 'pz__me', `${site.name} against a red wall`)}
    </div>
    <div class="pz__side pz__side--pencil" aria-hidden="true">
      <div class="pz__red"></div>
      <div class="pz__shot"><img data-pz="sketch" src="${M(f.id, 'sketch.webp')}" width="900" height="562" alt="" loading="lazy" decoding="async"></div>
      <div data-pz="big2">${big(f)}</div>
      <img class="pz__me" src="./me/sky-sketch.webp" width="980" height="1090" alt="" loading="lazy" decoding="async">
      <svg class="pz__notes" data-pz="notes"></svg>
    </div>
    <ol class="pz__list" aria-label="Choose a website">${projects.map((p, i) => `<li><button type="button" data-id="${p.id}"${p.id === f.id ? ' aria-current="true"' : ''}>${p.name}</button></li>`).join('')}</ol>
    <div class="pz__grip" role="slider" tabindex="0" aria-label="Drag between the sketch and the live site" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><span>${icon('pencil-simple', 'fill')}</span></div>
    <button class="tube tube--big" type="button" data-pz="play" aria-label="Watch the ${f.name} walkthrough">${icon('play', 'fill')}</button>
  </div>
  <div class="case__by">
    <img src="./me/avatar.webp" width="240" height="240" alt="" loading="lazy">
    <p><b>${site.name}</b><span>Web Designer and Developer</span></p>
    <a class="dm" href="#contact">DM FOR YOURS<i class="ink" aria-hidden="true"><svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M1 11.4C70 3.6 182 1.2 299 6.6C182 5 70 8 2 14.6Z"/></svg><svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M64 19.6C130 11 210 8.6 274 12.6C210 11.8 130 15 65 22.2Z"/></svg></i></a>
  </div>
  <div class="studies">
    ${projects.map((p, i) => `
    <article class="study${p.id === f.id ? ' is-on' : ''}" id="case-${p.id}">
      <div class="study__a"><h3>${esc(p.full)}</h3><p class="study__kind">${p.kind}${p.concept ? '<em>Concept</em>' : ''}</p><p>${p.what}</p>
        <nav class="study__nav" aria-label="More websites"><button type="button" data-go="${(i + N - 1) % N}">${icon('arrow-left', 'bold')}${projects[(i + N - 1) % N].name}</button><button type="button" data-go="${(i + 1) % N}">${projects[(i + 1) % N].name}${icon('arrow-right', 'bold')}</button></nav></div>
      <div class="study__b"><h4>How it works</h4><p>${p.built}</p><h4>Try this</h4><p>${esc(p.tryit)}</p>
        <ul class="study__tech" aria-label="Built with">${p.stack.map(s => `<li>${brand(s)}<span>${tech[s]}</span></li>`).join('')}</ul>
        <a class="pill pill--black" href="${p.url}" target="_blank" rel="noopener">Visit ${p.name} ${icon('arrow-up-right', 'bold')}</a></div>
      <div class="study__c"><div class="phone"><img loading="lazy" decoding="async" src="${M(p.id, 'phone.webp')}" width="${media[p.id].phone[0]}" height="${media[p.id].phone[1]}" alt="${esc(p.name)} on a phone"></div></div>
    </article>`).join('')}
  </div>
</section>`;
};

const tunes = () => `
<section class="tunes sheet" id="top-tracks" data-tone="light">
  <div class="tunes__pin">
    <h2 class="tunes__word" aria-label="Top Tracks"><span>Top</span> <span>Tracks</span></h2>
    ${me('barber', 'tunes', 'tunes__me', `${site.name} in profile, lit from the front`)}
    <canvas class="tunes__dust" aria-hidden="true"></canvas>
    <div class="tunes__field">
      ${tracks.map(t => {
        const p = by(t.site), d = media.tracks?.[t.id] || 6;
        return `
      <article class="mp mp--${t.tone}" data-t="${t.id}">
        <div class="mp__in">
          <button type="button" class="mp__art" data-mp="big" aria-label="Watch ${esc(t.title)}"><img src="./media/tracks/${t.id}.webp" width="400" height="250" alt="" loading="lazy" decoding="async"><span class="mp__pause" aria-hidden="true">${icon('play', 'fill', 'is-play')}${icon('pause', 'fill', 'is-pause')}</span></button>
          <div class="mp__txt"><p class="mp__by">${brand(t.icon)}<span>${tech[t.icon]}</span></p><h3>${t.title}</h3><p class="mp__site">${p.name}</p></div>
          <div class="mp__bar"><i></i></div><p class="mp__time"><span>0:00</span><span>-${mmss(d)}</span></p>
          <div class="mp__ctl">
            <button type="button" tabindex="-1" data-mp="prev" aria-label="Previous track">${icon('rewind', 'fill')}</button>
            <a class="mp__play" data-mp="play" href="${p.url}" target="_blank" rel="noopener" aria-label="Play ${esc(t.title)} on the ${esc(p.name)} website">${icon('play', 'fill')}</a>
            <button type="button" tabindex="-1" data-mp="next" aria-label="Next track">${icon('fast-forward', 'fill')}</button>
          </div>
          <a class="mp__link" data-mp="link" href="${p.url}" target="_blank" rel="noopener"><span>Visit ${esc(p.name)}</span>${icon('arrow-up-right', 'bold')}</a>
        </div>
      </article>`;
      }).join('')}
    </div>
  </div>
</section>`;

const who = () => `
<section class="who sheet" id="about" data-tone="dark">
  <div class="who__pin">
    ${me('hedge', 'who', 'who__me', '')}
    <div class="glass">
      <div class="glass__in">
        <div class="glass__top">${icon('caret-left', 'bold')}<h2>${site.handle}</h2><a href="${site.github}" target="_blank" rel="noopener" aria-label="GitHub profile">${brand('github')}</a><button type="button" data-share aria-label="Share this page">${icon('share-network', 'bold')}${icon('check', 'bold')}</button></div>
        <div class="glass__id">
          <span class="glass__pic"><img src="./me/avatar.webp" width="240" height="240" alt="${site.name}" loading="lazy"></span>
          <div><p class="glass__name">${site.name} | Design and Code</p>
          <dl><div><dt>live sites</dt><dd data-count="${N}">${N}</dd></div><div><dt>repositories</dt><dd data-count="${site.repos}">${site.repos}</dd></div><div><dt>person</dt><dd>1</dd></div></dl></div>
        </div>
        <div class="glass__bio">
          <p class="glass__role">Web designer</p>
          <p>${icon('palette', 'fill')}<span>Designs every screen</span></p>
          <p>${icon('code', 'bold')}<span>Builds it with ${['react', 'nextdotjs', 'gsap', 'threedotjs', 'webgl'].map(s => `<i title="${tech[s]}">${brand(s)}<em class="sr">${tech[s]} </em></i>`).join('')}</span></p>
          <p>${icon('rocket-launch', 'fill')}<span>Puts it live on <i title="Vercel">${brand('vercel')}</i> Vercel</span></p>
          <a href="${site.github}" target="_blank" rel="noopener">${icon('link', 'bold')}${host(site.github)}</a>
        </div>
      </div>
    </div>
    <div class="who__hands me" aria-hidden="true" style="aspect-ratio:${SIZE.hedge.join('/')}"><canvas></canvas></div>
  </div>
</section>`;

const contact = () => `
<section class="dms sheet" id="contact" data-tone="light">
  <h2 class="dms__h"><span>DM FOR</span> <span>YOURS</span><i class="ink" aria-hidden="true"><svg viewBox="0 0 900 60" preserveAspectRatio="none"><path d="M3 27C200 8 560 2 898 15C560 12 200 20 5 35Z"/></svg><svg viewBox="0 0 900 60" preserveAspectRatio="none"><path d="M188 50C380 31 640 24 824 32C640 31 380 41 190 57Z"/></svg></i></h2>
  <p class="dms__p">Tell me what the business is and what the website has to do. A sentence is enough to start.</p>
  <div class="box">
    <div class="box__ways">
      <h3>Message me directly</h3>
      <ul>${contacts().map(c => `<li class="way way--${c.k.toLowerCase()}"><a href="${esc(c.href)}" target="_blank" rel="noopener">${c.i}<span><b>${c.k}</b><em>${esc(c.v).replace('@', '<wbr>@')}</em></span>${icon('arrow-up-right', 'bold')}</a>${c.copy ? `<button type="button" data-copy="${esc(c.copy)}" aria-label="Copy ${c.k === 'Email' ? 'the email address' : 'the number'}">${icon('copy', 'bold')}${icon('check', 'bold')}</button>` : ''}</li>`).join('')}</ul>
      ${me('sky', 'poster', 'box__me', '')}
    </div>
    ${site.whatsapp || site.email ? `<form class="box__form" action="${site.whatsapp ? `https://wa.me/${site.whatsapp}` : `mailto:${site.email}`}" method="get" target="_blank"${site.whatsapp ? ` data-wa="${site.whatsapp}"` : ''}${site.email ? ` data-mail="${esc(site.email)}"` : ''} data-to="${esc(site.name)}">
      <h3>Or write it here</h3>
      <p class="field field--js"><label for="f-name">Your name</label><input id="f-name" type="text" autocomplete="name" maxlength="60"></p>
      <fieldset class="field field--js"><legend>What do you need?</legend><div class="chips">${site.needs.map((n, i) => `<label><input type="radio" name="f-need" value="${esc(n)}"${i ? '' : ' checked'}><span>${n}</span></label>`).join('')}</div></fieldset>
      <p class="field"><label for="f-text">About the project</label><textarea id="f-text" name="${site.whatsapp ? 'text' : 'body'}" rows="4" maxlength="900"></textarea></p>
      <div class="box__send">
        ${site.whatsapp ? `<button class="pill pill--wa" type="submit" value="wa">${brand('whatsapp')}Send on WhatsApp</button>` : ''}
        ${site.email ? `<button class="pill pill--line${site.whatsapp ? ' field--js' : ''}" type="submit" value="mail">${icon('envelope-simple', 'fill')}Send by email</button>` : ''}
      </div>
      <p class="box__note">This opens ${site.whatsapp && site.email ? 'WhatsApp or your email app' : site.whatsapp ? 'WhatsApp' : 'your email app'} with the message ready. You press send.</p>
    </form>` : ''}
  </div>
</section>`;

/* the film: one cut for wide screens, one for phones held upright. Without JavaScript the link opens the video itself. */
const film = () => `
<section class="cine sheet" id="film" data-tone="dark">
  <a class="cine__screen" href="./film/chris-wide.mp4" data-film>
    <div class="cine__pic"><picture><source media="(max-aspect-ratio:1/1)" srcset="./film/poster-tall.webp" width="720" height="1280"><img src="./film/poster-wide.webp" width="1600" height="900" alt="" loading="lazy" decoding="async"></picture>
    <video muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video></div>
    <div class="cine__copy">
      <h2><span>Watch The Film</span></h2>
      <p>Fifteen websites in under two minutes. Best with the sound on.</p>
      <span class="pill pill--white">${icon('play', 'fill')}Play with sound <em>${mmss(FILM)}</em></span>
    </div>
  </a>
  <p class="cine__by">Music: <a href="https://www.scottbuckley.com.au/library/escape-velocity/" target="_blank" rel="noopener">Escape Velocity</a> by Scott Buckley, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>
</section>`;

const player = () => `
<dialog class="film" aria-label="The film">
  <video playsinline preload="none"><track kind="captions" srclang="en" label="English" src="./film/captions.vtt"></video>
  <p class="film__cap" aria-hidden="true"></p>
  <button type="button" class="round film__x" data-fm="x" aria-label="Close the film">${icon('x', 'bold')}</button>
  <div class="film__end"><p>Bring your idea.</p><div><a class="pill pill--white" href="#contact" data-fm="go">Start your project ${icon('arrow-right', 'bold')}</a><button type="button" class="pill film__again" data-fm="again">${icon('arrow-counter-clockwise', 'bold')}Watch again</button></div></div>
  <div class="film__ctl">
    <button type="button" class="round" data-fm="play" aria-label="Pause">${icon('play', 'fill', 'is-play')}${icon('pause', 'fill', 'is-pause')}</button>
    <input type="range" min="0" max="${FILM * 10}" value="0" step="1" data-fm="seek" aria-label="Position in the film">
    <p class="film__t"><span data-fm="now">0:00</span><span>${mmss(FILM)}</span></p>
    <button type="button" class="round" data-fm="cc" aria-label="Subtitles" aria-pressed="false">${icon('closed-captioning', 'fill')}</button>
    <button type="button" class="round" data-fm="sound" aria-label="Sound" aria-pressed="true">${icon('speaker-high', 'fill', 'is-on')}${icon('speaker-slash', 'fill', 'is-off')}</button>
    <button type="button" class="round" data-fm="full" aria-label="Full screen">${icon('corners-out', 'bold')}</button>
  </div>
</dialog>`;

const footer = () => `
<footer class="foot sheet" data-tone="dark" style="--sum:${sum}">
  <canvas class="foot__bg" aria-hidden="true"></canvas>
  <ul class="foot__all">${projects.map(p => `<li><a href="${p.url}" target="_blank" rel="noopener">${p.name}<span>${p.kind}</span></a></li>`).join('')}</ul>
  <p class="word foot__word" aria-hidden="true">${[...site.wordmark].map(c => `<span><b>${c}</b></span>`).join('')}</p>
  <div class="foot__end"><p>Designed and built by ${site.name}</p>${contacts().filter(c => c.copy).map(c => `<a href="${esc(c.href)}" target="_blank" rel="noopener">${c.i}${esc(c.v)}</a>`).join('')}<a href="#top">Back to top ${icon('arrow-up', 'bold')}</a></div>
</footer>`;

const reel = () => `
<dialog class="reel" aria-label="Showreel">
  <canvas class="reel__glow" width="16" height="10" aria-hidden="true"></canvas>
  <div class="reel__segs">${projects.map((p, i) => `<button type="button" data-i="${i}" aria-label="${esc(p.name)}"><i></i></button>`).join('')}</div>
  <div class="reel__top"><p><b data-reel-name></b><span data-reel-kind></span></p><a class="pill pill--white" data-reel-go href="#" target="_blank" rel="noopener">Visit site ${icon('arrow-up-right', 'bold')}</a><button type="button" class="round" data-reel-x aria-label="Close">${icon('x', 'bold')}</button></div>
  <div class="reel__stage"><video muted playsinline preload="none"></video><p data-reel-line></p></div>
  <div class="reel__ctl"><button type="button" class="round" data-reel-prev aria-label="Previous">${icon('rewind', 'fill')}</button><button type="button" class="round" data-reel-play aria-label="Pause">${icon('play', 'fill', 'is-play')}${icon('pause', 'fill', 'is-pause')}</button><button type="button" class="round" data-reel-next aria-label="Next">${icon('fast-forward', 'fill')}</button></div>
</dialog>`;

// absolute address for link previews: site.url, or the Vercel domain at build time
const home = (site.url || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '.')).replace(/\/$/, '') + '/';

export const page = html => {
  const body = [nav(), '<main>', hero(), laptop(), wall(), cases(), tunes(), who(), contact(), film(), '</main>', footer(), reel(), player()].join('\n');
  return html.replaceAll('<!--title-->', site.title).replaceAll('<!--description-->', site.description).replaceAll('<!--home-->', home).replace('<!--body-->', sprite() + body);
};
