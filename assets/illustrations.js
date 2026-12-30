// Shared, self-contained artwork. No external requests, including for file:// pages.
(() => {
  const artwork = {
    book: `
      <path d="M7 29Q30 24 56 36Q81 24 105 29L107 86Q79 81 56 92Q33 81 5 86Z" fill="#576F6C"/>
      <path d="M13 28Q31 17 56 30Q81 17 99 28L100 81Q78 76 56 87Q34 76 12 81Z" fill="#BFAE90"/>
      <g class="page-left">
      <path d="M14 21Q32 17 54.7 27V81Q35 71 13 75Z" fill="#E7E0D2"/>
      <path d="M23 37Q33 36 45 41 M23 49Q33 48 45 53" fill="none" stroke="#89A39A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="page-right">
      <path d="M98 21Q80 17 57.3 27V81Q77 71 99 75Z" fill="#E7E0D2"/>
      <path d="M67 41Q79 36 89 37 M67 53Q79 48 89 49" fill="none" stroke="#89A39A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="ribbon">
      <path d="M73 78Q79 76 85 76V101L79 96 73 101Z" fill="#C58D79"/>
      </g>
      <g class="sprig">
      <path d="M56 21Q43 22 40 10Q52 9 56 21Z" fill="#76988C"/>
      <path d="M57 20Q58 5 72 4Q71 17 57 20Z" fill="#577872"/>
      <circle cx="34" cy="14" r="2.25" fill="#C7A362"/>
      </g>`,
    compass: `
      <circle cx="56" cy="50" r="43" fill="#BFAE90"/>
      <circle cx="56" cy="50" r="37" fill="#576F6C"/>
      <circle cx="56" cy="7" r="4.2" fill="#BF978B"/>
      <circle cx="13" cy="50" r="4.2" fill="#89A39A"/>
      <circle cx="99" cy="50" r="4.2" fill="#89A39A"/>
      <path d="M56 19v4M56 77v4M25 50h4M83 50h4" fill="none" stroke="#BECBC2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="needle">
      <path d="M33 73 48 42 64 58Z" fill="#ABA8BF"/>
      <path d="M79 27 48 42 64 58Z" fill="#F1EDE3"/>
      <circle cx="56" cy="50" r="4.6" fill="#576F6C"/>
      </g>
      <path d="M56 86 64 96 56 106 48 96Z" fill="#817F98"/>
      <g class="wink">
      <g transform="translate(91 15) scale(0.98)">
      <path d="M0-10 Q1.4-1.1 8.6 0 Q1.6 1.1 0 10 Q-1.5 1.1-8.6 0 Q-1.5-1.1 0-10Z" fill="#C7A362"/>
      </g>
      <circle cx="102" cy="27" r="2.2" fill="#C58D79"/>
      </g>
      <path d="M20 82Q24 88 31 91" fill="none" stroke="#76988C" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="14" cy="78" r="1.9" fill="#918AA7"/>`,
    film: `
      <g class="reel">
      <circle cx="47" cy="44" r="38" fill="#817F98"/>
      <circle cx="29" cy="44" r="9" fill="#DDDFE0"/>
      <circle cx="47" cy="26" r="9" fill="#DDDFE0"/>
      <circle cx="65" cy="44" r="9" fill="#DDDFE0"/>
      <circle cx="47" cy="62" r="9" fill="#DDDFE0"/>
      <circle cx="47" cy="44" r="5.4" fill="#F1EDE3"/>
      </g>
      <g class="filmstrip">
      <path d="M44 73C65 79 82 52 104 59V89C82 82 65 109 44 103Z" fill="#576F6C"/>
      <path d="M50 80Q56 80 62 77V93Q56 96 50 96Z M67 75L80 69V85L67 91Z M85 67Q92 64 98 65V81Q92 80 85 83Z" fill="#BECBC2"/>
      <path d="M49 76.8l2.3-.1m5.9-.8 2.25-.6m5.7-2.2 2.2-1m5.7-2.9 2.2-1.2m5.7-2.7 2.2-1.1m5.6-2.1 2.25-.55m5.8-.6h2.2" fill="none" stroke="#F1EDE3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="swoop">
      <path d="M84 21q7 8 7 20 M94 24q3 5 3 11" fill="none" stroke="#C58D79" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <circle cx="16" cy="84" r="3" fill="#C7A362"/>`,
    gallery: `
      <g transform="rotate(4 56 56)">
      <rect x="9" y="18" width="94" height="75" rx="7" fill="#767F7E"/>
      <rect x="15" y="24" width="82" height="63" rx="2" fill="#F1EDE3"/>
      <rect x="19" y="28" width="74" height="55" rx="1" fill="#D4D4D8"/>
      <g class="sun-dot">
      <circle cx="72" cy="44" r="10" fill="#BF978B"/>
      </g>
      <path d="M19 64 43 42 85 83H19Z" fill="#576F6C"/>
      <path d="M32 83 69 56 93 72V83Z" fill="#89A39A"/>
      <g class="gulls">
      <path d="M29 39q4-2 8 2 2-6 7-6 M48 36q3-1 5 2 1-4 4-4" fill="none" stroke="#577872" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      </g>
      <g class="tape">
      <path d="M62 8 94 14 90 25 58 19Z" fill="#C7A362"/>
      </g>
      <circle cx="9" cy="94" r="2.6" fill="#C58D79"/>`,
    journal: `
      <g transform="rotate(-7 56 56)">
      <rect x="21" y="11" width="71" height="87" rx="8" fill="#576F6C"/>
      <path d="M34 11H85Q93 11 93 19V83H34Z" fill="#89A39A"/>
      <path d="M28 83H93V94H28A5.5 5.5 0 0 1 28 83" fill="#F1EDE3"/>
      <path d="M28 93H93V98H29Q23 98 22 93Z" fill="#576F6C"/>
      <rect x="45" y="31" width="36" height="20" rx="2" fill="#F1EDE3"/>
      <path d="M53 41H72" fill="none" stroke="#89A39A" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="ribbon">
      <path d="M65 84H78V105L71.5 100 65 105Z" fill="#C58D79"/>
      </g>
      </g>
      <g class="leaves">
      <path d="M75 18Q70 7 78 2Q85 12 75 18" fill="#76988C"/>
      <path d="M80 19Q84 6 98 9Q96 20 80 19" fill="#577872"/>
      </g>
      <path d="M14 26 8 23M19 19l-3-6" fill="none" stroke="#C7A362" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    layers: `
      <g class="layer-top">
      <path d="M11 36 56 12 101 36 56 60Z" fill="#ABA8BF"/>
      <path d="M53 40 64 34 74 39.5 63 45Z" fill="#D9D4DE"/>
      </g>
      <g class="layer-mid">
      <path d="M11 56 25 48.5 56 65.5 87 48.5 101 56 56 80Z" fill="#7B97A0"/>
      </g>
      <g class="layer-base">
      <path d="M11 76 25 68.5 56 85.5 87 68.5 101 76 56 100Z" fill="#817F98"/>
      </g>
      <g class="pixels">
      <rect x="78" y="7" width="7" height="7" rx="1.1" fill="#C58D79"/>
      <rect x="90" y="14" width="5" height="5" rx="1.1" fill="#C7A362"/>
      <rect x="77" y="19" width="4.6" height="4.6" rx="1.1" fill="#918AA7"/>
      </g>
      <path d="M7 70v-7m6 4v-9" fill="none" stroke="#76988C" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
    rise: `
      <g transform="translate(4.5 10) scale(.92)">
      <g class="layer-top">
      <path d="M23 37 56 12 89 37 80 49 56 31 32 49Z" fill="#ABA8BF"/>
      </g>
      <g class="layer-mid">
      <path d="M17 66 56 37 95 66 86 78 56 56 26 78Z" fill="#7B97A0"/>
      </g>
      <g class="layer-base">
      <path d="M12 94 56 62 100 94 91 106 56 81 21 106Z" fill="#817F98"/>
      </g>
      </g>
      <g class="wink">
      <g transform="translate(56 10) scale(0.9)">
      <path d="M0-10 Q1.4-1.1 8.6 0 Q1.6 1.1 0 10 Q-1.5 1.1-8.6 0 Q-1.5-1.1 0-10Z" fill="#C7A362"/>
      </g>
      <circle cx="70" cy="14" r="2.1" fill="#C58D79"/>
      </g>
      <path d="M16 45l-5-4M23 38l-3-7" fill="none" stroke="#76988C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
    terminal: `
      <g transform="translate(2 6) scale(.96)">
      <path d="M26 16H84L99 31V74L84 89H26L11 74V31Z" fill="#89A39A"/>
      <path d="M30 24H80L91 35V70L80 81H30L19 70V35Z" fill="#505F67"/>
      <path d="M35 40 49 52 35 64" fill="none" stroke="#F1EDE3" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="cursor">
      <path d="M58 64H74" fill="none" stroke="#BECBC2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <path d="M104.4 86L99.2 95.01L88.8 95.01L83.6 86L88.8 76.99L99.2 76.99Z" fill="#576F6C"/>
      </g>
      <g class="rays">
      <path d="M80 14l2-7M90 18l6-7M98 24l7-3" fill="none" stroke="#C58D79" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="float">
      <path d="M19.6 90L16.8 94.85L11.2 94.85L8.4 90L11.2 85.15L16.8 85.15Z" fill="#BFAE90"/>
      <circle cx="27" cy="99" r="2.2" fill="#918AA7"/>
      </g>`,
    flight: `
      <path class="trail" d="M9 78C60 93 115 71 122 40C126 13 76 18 88 54C107 106 214 89 277 44" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3.3 6.2"/>
      <circle fill="#C58D79" cx="9" cy="78" r="3.6"/>
      <path d="M219 37q1.4 8 7 9-6 1.2-7 9-1.3-7.8-7-9 6-1 7-9" fill="#C7A362"/>
      <circle fill="#A6A2BA" cx="233" cy="39" r="2.6"/>
      <g class="plane">
      <path fill="#779B92" d="M266 31 329 13 297 62 291 41Z"/>
      <path fill="#536F70" d="M291 41 329 13 280 45 280 58Z"/>
      <path fill="#B6C9BF" d="M266 31 329 13 280 45Z"/>
      <path fill="#C18E7C" d="M280 58 291 41 293 50Z"/>
      </g>`,
  };

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flight = document.querySelector('.flight');
  const targets = [];
  const timers = new WeakMap();

  function play(element, ms = 0) {
    if (reduced.matches) return;
    clearTimeout(timers.get(element));
    element.classList.remove('playing');
    element.style.setProperty('--delay', ms + 'ms');
    void element.offsetWidth;
    element.classList.add('playing');
    timers.set(element, setTimeout(() => element.classList.remove('playing'), 1350 + ms));
  }

  // The SVG strings above are fixed site assets, never user content.
  for (const slot of document.querySelectorAll('[data-art]')) {
    const name = slot.dataset.art;
    if (!Object.hasOwn(artwork, name)) continue;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', name === 'flight' ? '0 0 350 110' : '0 0 112 112');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = artwork[name];
    slot.replaceChildren(svg);
    const target = slot.closest('a, button') || slot;
    targets.push(target);
    const once = () => {
      if (!target.classList.contains('playing')) play(target);
    };
    target.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') once();
    });
    target.addEventListener('focus', () => {
      if (target.matches(':focus-visible')) once();
    });
    if (target === slot && slot !== flight) slot.addEventListener('pointerdown', once);
  }

  if (flight) {
    function setMotion() {
      flight.disabled = reduced.matches;
      flight.title = reduced.matches ? '' : '播放图标动效';
    }
    setMotion();
    flight.hidden = false;
    reduced.addEventListener('change', setMotion);
    flight.addEventListener('click', () => {
      targets.forEach((target, i) => play(target, i < 2 ? 0 : 160 + (i - 2) * 100));
    });
  }
})();
