// Studio physics and camera sequence ported from js/my-appointments.js (PA2).
export function mountStudio(root, frames, storageKey) {
  const get = (id) => root.querySelector('#' + id);
  const stage = get('ap-studio-stage');
  const listeners = new AbortController();
  const listen = (node, type, handler) => node.addEventListener(type, handler, { signal: listeners.signal });
  const cards = Array.from(root.querySelectorAll('[data-ap-card]'));
  const objects = cards.map((card, i) => get('ap-studio-object-' + (i + 1)));
  const fronts = cards.map((card, i) => get('ap-photo-front-' + (i + 1)));
  const swings = cards.map((card) => card.querySelector('.appointments-studio-swing'));
  const backs = cards.map((card, i) => get('ap-photo-back-' + (i + 1)));
  const clips = [1, 2, 3].map((i) => get('ap-studio-clip-' + i));
  const rope = root.querySelector('.appointments-studio-rope'),
    ropePath = rope?.querySelector('path');
  let paintedSag = 0;
  const camera = get('ap-studio-camera'),
    counter = get('ap-studio-count'),
    basket = get('ap-studio-basket');
  const status = get('ap-studio-status');
  const editor = get('ap-photo-editor'),
    note = editor.querySelector('textarea');
  let editing = null,
    restored = false,
    saveTimer;
  const media =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : { matches: false };
  const blank = () => ({
    created: false,
    placement: 'inactive',
    slot: null,
    x: 0,
    y: 0,
    angle: 0,
    vx: 0,
    vy: 0,
    spin: 0,
    face: 'front',
    tone: 'original',
    serial: 0,
    source: 0,
    swing: 0,
    swingV: 0,
    note: '',
  });
  const photos = cards.map(blank),
    memories = [-1, -1, -1];
  const paintedPhotos = cards.map(() => ({})),
    paintedClips = clips.map(() => ({}));
  const names = frames.map((photo) => photo.title);
  // With the customer's own preview photos the camera prints those; otherwise demo photos.
  const kind = frames.some((photo) => photo.own) ? 'ảnh của bạn' : 'ảnh minh họa';
  const effects = new Set(),
    flips = new Map();
  let width = 1,
    height = 1,
    sizes = [],
    anchors = [],
    basketTop = 0;
  let paintedCount, paintedBusy;
  let visible = true,
    drag = null,
    canceledPointer = null,
    suppressedClick = null;
  let busy = false,
    printing = null,
    serial = 0,
    cameraEpoch = 0;
  let frame = null,
    motionEpoch = 0,
    motionStart = 0,
    lastFrame = 0,
    quietFrames = 0,
    accumulator = 0;
  const STEP = 1 / 120;
  let simTime = 0,
    tiltTimer = null,
    lastScroll = { y: window.scrollY, t: 0 };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const dialogsOpen = () => [...document.querySelectorAll('dialog[open]')].some((dialog) => !dialog.contains(root));
  const canMove = () => !media.matches && visible && !document.hidden && !dialogsOpen();
  const ready = (i) => photos[i].created && photos[i].placement !== 'printing';
  const owner = (slot) => photos.findIndex((p) => p.created && p.placement === 'hung' && p.slot === slot);
  const free = () => photos.map((p, i) => i).filter((i) => ready(i) && photos[i].placement === 'free');
  const gripTurning = () => drag?.active && Math.abs(photos[drag.i].angle - drag.hangingAngle) > 0.2;
  // A hung photo swings like a pendulum around its clip until the motion dies down.
  const swinging = () =>
    photos.some((p) => p.placement === 'hung' && (Math.abs(p.swing) > 0.15 || Math.abs(p.swingV) > 0.6));

  function renderPhoto(i) {
    const p = photos[i];
    const image = fronts[i].querySelector('img') ?? new Image();
    image.alt = '';
    image.draggable = false;
    image.src = frames[p.source].src;
    if (!image.parentNode) fronts[i].prepend(image);
    backs[i].textContent = p.note || 'Viết lời nhắn…';
    cards[i].hidden = false;
  }
  function edit(i) {
    editing = i;
    editor.hidden = i === null;
    if (i === null) return;
    editor.querySelector('span').textContent = 'Lời nhắn cho ảnh ' + photos[i].serial;
    note.value = photos[i].note;
  }
  listen(note, 'input', () => {
    if (editing === null) return;
    photos[editing].note = note.value;
    backs[editing].textContent = note.value || 'Viết lời nhắn…';
    save();
  });

  // Store only stable coordinates and metadata. Rebuild images from the current authorized source.
  function save() {
    clearTimeout(saveTimer);
    if (!restored || drag || !width || !height) return;
    const records = photos.map((p) =>
      p.created
        ? {
            serial: p.serial,
            x: p.x / width,
            y: p.y / height,
            angle: p.angle,
            slot: p.slot,
            face: p.face,
            note: p.note,
          }
        : null,
    );
    try {
      localStorage.setItem(storageKey, JSON.stringify({ width, height, records }));
    } catch {
      get('ap-studio-warning').hidden = false;
    }
  }
  function restore() {
    restored = true;
    let saved;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey));
    } catch {
      return;
    }
    if (!Array.isArray(saved?.records)) return;
    saved.records.slice(0, cards.length).forEach((record, i) => {
      if (
        !record ||
        !Number.isSafeInteger(record.serial) ||
        record.serial < 1 ||
        ![record.x, record.y, record.angle].every(Number.isFinite)
      )
        return;
      const { serial: number, slot, angle } = record;
      serial = Math.max(serial, number);
      Object.assign(photos[i], {
        created: true,
        serial: number,
        source: (number - 1) % frames.length,
        tone: ['original', 'vintage', 'mono'][(number - 1) % 3],
        face: record.face === 'back' ? 'back' : 'front',
        note: typeof record.note === 'string' ? record.note.slice(0, 160) : '',
        x: record.x * width,
        y: record.y * height,
        angle,
        placement: 'free',
      });
      if ([0, 1, 2].includes(slot) && owner(slot) < 0) Object.assign(photos[i], { slot, placement: 'hung' });
      renderPhoto(i);
      if (photos[i].face === 'back') edit(i);
    });
    if (!serial) return;
    updateRows();
    setGeometry(measure());
    photos.forEach((p, i) => {
      if (p.placement === 'hung') pin(i, p.slot);
      else if (p.created) {
        p.y = saved.records[i].y * height;
        constrain(i);
      }
    });
    if (saved.width !== width || saved.height !== height) settleFree();
    draw();
  }
  function updateRows() {
    root.dataset.rows = String(Math.max(1, Math.ceil(photos.filter((p) => p.created).length / 3)));
  }

  function measure() {
    const box = stage.getBoundingClientRect();
    const sceneWidth = stage.clientWidth || box.width;
    const clipAnchors = clips.map((clip) => {
      const position = clip.getBoundingClientRect();
      return { x: position.left - box.left + position.width / 2, y: position.bottom - box.top - 4 };
    });
    return {
      width: sceneWidth,
      height: stage.clientHeight || box.height,
      anchors: clipAnchors,
      basketTop: basket.offsetTop,
      sizes: cards.map((card) => ({ width: card.offsetWidth || sceneWidth * 0.28, height: card.offsetHeight || 110 })),
    };
  }
  function setGeometry(geometry) {
    ({ width, height, sizes, anchors, basketTop } = geometry);
  }
  function rect(i) {
    const p = photos[i],
      size = sizes[i];
    if (size.angle !== p.angle) {
      const a = (p.angle * Math.PI) / 180;
      const cos = Math.abs(Math.cos(a)),
        sin = Math.abs(Math.sin(a));
      size.rx = (cos * size.width + sin * size.height) / 2;
      size.ry = (sin * size.width + cos * size.height) / 2;
      size.angle = p.angle;
    }
    return { x: p.x + size.width / 2, y: p.y + size.height / 2, rx: size.rx, ry: size.ry };
  }
  function constrain(i, bounce = false) {
    const p = photos[i],
      r = rect(i),
      size = sizes[i];
    const x = Math.max(7 + r.rx, Math.min(width - 7 - r.rx, r.x));
    const y = Math.max(7 + r.ry, Math.min(height - 12 - r.ry, r.y));
    if (bounce && x !== r.x) p.vx *= -0.15;
    if (bounce && y < r.y) {
      p.vy = Math.abs(p.vy) > 120 ? -p.vy * 0.18 : 0;
      p.vx *= 0.91;
      p.spin *= 0.82;
    }
    p.x = x - size.width / 2;
    p.y = y - size.height / 2;
  }
  function home(i, slot) {
    const anchor = anchors[slot];
    return { x: anchor.x - sizes[i].width / 2, y: anchor.y, angle: [-2, 1, -1][slot] };
  }
  function closestFree(slot) {
    const remembered = memories[slot];
    if (remembered >= 0 && ready(remembered) && photos[remembered].placement === 'free') return remembered;
    const anchor = anchors[slot];
    let nearest = -1,
      distance = Infinity;
    photos.forEach((p, i) => {
      if (!p.created || p.placement !== 'free') return;
      const dx = p.x + sizes[i].width / 2 - anchor.x,
        dy = p.y - anchor.y;
      const squared = dx * dx + dy * dy;
      if (squared < distance) {
        distance = squared;
        nearest = i;
      }
    });
    return nearest;
  }
  // The line sags a little more with each photo on it, and the clips ride down with it.
  // The path is a quadratic curve, so a clip at fraction t of the width drops by sag * 2t(1 - t).
  function sagRope() {
    const sag = photos.filter((p) => p.placement === 'hung').length * 14;
    if (sag === paintedSag || !ropePath) return;
    paintedSag = sag;
    ropePath.setAttribute('d', 'M16 16 Q500 ' + (112 + sag) + ' 984 16');
    const scale = (rope.clientHeight || 56) / 120;
    clips.forEach((clip) => {
      const holder = clip.parentElement;
      const t = Math.max(0, Math.min(1, ((holder.offsetLeft / (width || 1)) * 1000 - 16) / 968));
      holder.style.translate = '0 ' + (sag * 2 * t * (1 - t) * scale).toFixed(1) + 'px';
    });
    anchors = measure().anchors;
    photos.forEach((p, i) => {
      if (p.placement === 'hung') {
        const { swing, swingV } = p;
        pin(i, p.slot);
        Object.assign(p, { swing, swingV });
      }
    });
  }
  function draw() {
    sagRope();
    photos.forEach((p, i) => {
      const card = cards[i],
        previous = paintedPhotos[i];
      if (previous.created !== p.created) {
        card.hidden = !p.created;
        card.dataset.apCreated = String(p.created);
      }
      if (previous.placement !== p.placement) card.dataset.apPlacement = p.placement;
      if (previous.slot !== p.slot) card.dataset.apSlot = p.slot === null ? '' : String(p.slot + 1);
      if (previous.face !== p.face) {
        card.dataset.apFace = p.face;
        fronts[i].setAttribute('aria-hidden', String(p.face !== 'front'));
        backs[i].setAttribute('aria-hidden', String(p.face !== 'back'));
      }
      if (previous.tone !== p.tone) card.dataset.apTone = p.tone;
      if (previous.x !== p.x) card.style.left = p.x + 'px';
      if (previous.y !== p.y) card.style.top = p.y + 'px';
      if (previous.angle !== p.angle) card.style.setProperty('--ap-card-angle', p.angle + 'deg');
      if (previous.swing !== p.swing) swings[i]?.style.setProperty('--ap-swing', p.swing.toFixed(2) + 'deg');
      const hung = p.placement === 'hung',
        disabled = busy || p.placement === 'printing';
      if (previous.serial !== p.serial || previous.hung !== hung) {
        const description = names[p.source] + ', ' + kind + ' ' + p.serial;
        objects[i].setAttribute('aria-label', (hung ? 'Thả ảnh ' : 'Lật ảnh ') + description);
      }
      if (previous.disabled !== disabled) objects[i].setAttribute('aria-disabled', String(disabled));
      Object.assign(previous, p, { hung, disabled });
    });
    clips.forEach((clip, slot) => {
      const i = owner(slot);
      if (i >= 0) memories[slot] = i;
      const candidate = i >= 0 ? i : closestFree(slot);
      const serial = photos[candidate]?.serial,
        disabled = busy || candidate < 0;
      const previous = paintedClips[slot];
      if (previous.disabled !== disabled) clip.disabled = disabled;
      if (previous.owner !== i) clip.dataset.apOccupied = i < 0 ? '' : String(i + 1);
      if (previous.owner !== i || previous.candidate !== candidate || previous.serial !== serial) {
        clip.setAttribute(
          'aria-label',
          candidate < 0
            ? 'Kẹp ' + (slot + 1) + ', chưa có ảnh để treo'
            : (i >= 0 ? 'Thả ' : 'Treo ') + kind + ' ' + serial + ' ở kẹp ' + (slot + 1),
        );
        clip.setAttribute('aria-controls', candidate < 0 ? 'ap-studio-basket' : cards[candidate].id);
      }
      Object.assign(previous, { owner: i, candidate, serial, disabled });
    });
    const count =
      photos.filter((p) => p.created).length +
      '/' +
      photos.length +
      ' ảnh · Đã treo ' +
      photos.filter((p) => p.placement === 'hung').length +
      '/' +
      clips.length;
    if (restored && !drag && !busy) {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(save, 140);
    }
    if (paintedCount !== count) {
      counter.textContent = count;
      paintedCount = count;
    }
    if (paintedBusy !== busy) {
      root.dataset.apBusy = String(busy);
      camera.setAttribute('aria-busy', String(busy));
      camera.setAttribute('aria-disabled', String(busy));
      paintedBusy = busy;
    }
  }
  function cancelEffects() {
    effects.forEach((animation) => animation.cancel());
    effects.clear();
    flips.forEach((animation) => animation.cancel());
    flips.clear();
  }
  function animate(element, frames, options) {
    if (!canMove() || typeof element.animate !== 'function') return Promise.resolve();
    const animation = element.animate(frames, options);
    effects.add(animation);
    return animation.finished.catch(() => {}).then(() => effects.delete(animation));
  }
  function release(i, vx = 0, vy = 30) {
    const p = photos[i];
    p.placement = 'free';
    p.slot = null;
    p.vx = vx;
    p.vy = vy;
    p.spin = vx * 0.03;
    p.swing = p.swingV = 0;
  }
  function pin(i, slot) {
    const p = photos[i];
    Object.assign(p, home(i, slot), { placement: 'hung', slot, vx: 0, vy: 0, spin: 0 });
    constrain(i);
  }
  function hang(i, slot, origin = photos[i].slot, displaced = owner(slot)) {
    if (!ready(i) || busy) return;
    const before = { ...photos[i] };
    if (displaced >= 0 && displaced !== i && ready(displaced)) {
      if (origin !== null && origin !== slot && (owner(origin) < 0 || owner(origin) === i)) pin(displaced, origin);
      else release(displaced, displaced % 2 ? 45 : -45, 60);
    }
    pin(i, slot);
    // The photo arrives with the hand's sideways speed and keeps swinging; the line tugs its neighbours.
    const kick = Math.max(-16, Math.min(16, (before.vx || 0) * 0.025));
    photos[i].swing = Math.abs(kick) < 5 ? (slot % 2 ? 6 : -6) : kick;
    photos[i].swingV = 0;
    photos.forEach((p, j) => {
      if (j !== i && p.placement === 'hung') p.swingV += (p.slot < slot ? -1 : 1) * 18;
    });
    draw();
    animate(
      cards[i],
      [
        {
          transform:
            'translate(' +
            (before.x - photos[i].x) +
            'px,' +
            (before.y - photos[i].y) +
            'px) rotate(' +
            before.angle +
            'deg)',
        },
        { transform: 'translate(0,0) rotate(' + photos[i].angle + 'deg)' },
      ],
      { duration: 320, easing: 'ease-out' },
    );
    wake();
    status.textContent = 'Đã treo ' + kind + ' ' + photos[i].serial + ' ở kẹp ' + (slot + 1) + '.';
  }

  // Separating axis test for two rotated rectangles. Returns the smallest overlap and its
  // direction (from i towards j), or null when there is a gap of at least `gap` between them.
  function overlapOf(i, j, gap = 1) {
    const a = photos[i],
      b = photos[j];
    const boxes = [
      [a, sizes[i]],
      [b, sizes[j]],
    ].map(([p, size]) => {
      const r = (p.angle * Math.PI) / 180,
        cos = Math.cos(r),
        sin = Math.sin(r);
      return {
        x: p.x + size.width / 2,
        y: p.y + size.height / 2,
        w: size.width / 2,
        h: size.height / 2,
        axes: [
          [cos, sin],
          [-sin, cos],
        ],
      };
    });
    const [A, B] = boxes,
      dx = B.x - A.x,
      dy = B.y - A.y;
    const reach = (box, ax, ay) =>
      box.w * Math.abs(box.axes[0][0] * ax + box.axes[0][1] * ay) +
      box.h * Math.abs(box.axes[1][0] * ax + box.axes[1][1] * ay);
    let best = null;
    for (const [ax, ay] of [...A.axes, ...B.axes]) {
      const along = dx * ax + dy * ay;
      const overlap = reach(A, ax, ay) + reach(B, ax, ay) + gap - Math.abs(along);
      if (overlap <= 0) return null;
      if (!best || overlap < best.overlap) {
        const sign = along < 0 ? -1 : 1;
        best = { overlap, nx: ax * sign, ny: ay * sign, dx, dy };
      }
    }
    return best;
  }
  function contacts(held = -1, pushing = false) {
    const gap = 1;
    for (let pass = 0; pass < 5; pass++) {
      let adjusted = false;
      for (let i = 0; i < photos.length; i++)
        for (let j = i + 1; j < photos.length; j++) {
          const a = photos[i],
            b = photos[j];
          if (!ready(i) || !ready(j) || (a.placement === 'hung' && b.placement === 'hung')) continue;
          const hit = overlapOf(i, j, gap);
          if (!hit) continue;
          const ar = rect(i),
            br = rect(j),
            { dx, dy } = hit;
          if (pushing && (held === i || held === j)) {
            if (a.placement === 'hung' && held !== i) release(i, photos[held].vx * 0.25, 30);
            if (b.placement === 'hung' && held !== j) release(j, photos[held].vx * 0.25, 30);
          }
          const ia = i === held || a.placement === 'hung' ? 0 : 1;
          const ib = j === held || b.placement === 'hung' ? 0 : 1;
          if (ia + ib === 0) continue;
          adjusted = true;
          const { nx, ny } = hit;
          const penetration = hit.overlap + 0.02;
          a.x -= (nx * penetration * ia) / (ia + ib);
          a.y -= (ny * penetration * ia) / (ia + ib);
          b.x += (nx * penetration * ib) / (ia + ib);
          b.y += (ny * penetration * ib) / (ia + ib);
          const velocity = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (velocity < 0) {
            const restitution = velocity < -80 ? 0.14 : 0;
            const impulse = (-(1 + restitution) * velocity) / (ia + ib);
            a.vx -= impulse * nx * ia;
            a.vy -= impulse * ny * ia;
            b.vx += impulse * nx * ib;
            b.vy += impulse * ny * ib;
            if (restitution) {
              // Off-centre hits turn the photos: the further the centres sit beside the normal, the more.
              const lever = (nx * dy - ny * dx) / ((ar.rx + br.rx + ar.ry + br.ry) / 2);
              const twist = impulse * lever * 0.24;
              a.spin += twist * ia;
              b.spin += twist * ib;
            }
          }
          if (ia) constrain(i);
          if (ib) constrain(j);
          if (held === i || held === j) {
            const rest = overlapOf(i, j, gap);
            if (rest) {
              const remainder = rest.overlap + 0.02;
              const heldPhoto = photos[held],
                direction = held === i ? -1 : 1;
              heldPhoto.x += direction * rest.nx * remainder;
              heldPhoto.y += direction * rest.ny * remainder;
              constrain(held);
            }
          }
        }
      if (!adjusted) break;
    }
  }
  function step(dt) {
    const held = drag && drag.active ? drag.i : -1;
    simTime += dt;
    photos.forEach((p, i) => {
      if (!ready(i) || i === held) return;
      if (p.placement === 'hung') {
        // Damped pendulum: about one swing a second, mostly still after three seconds.
        p.swingV += (-27 * p.swing - 1.9 * p.swingV) * dt;
        p.swing = Math.max(-24, Math.min(24, p.swing + p.swingV * dt));
        return;
      }
      if (p.placement !== 'free') return;
      p.vy += 2100 * dt;
      p.vx *= Math.exp(-0.9 * dt);
      // Paper: air drag grows with speed, and a falling photo slips side to side and rocks.
      const air = 0.0011 * Math.hypot(p.vx, p.vy);
      p.vx -= p.vx * air * dt;
      p.vy -= p.vy * air * dt;
      const fall = Math.max(0, Math.min(1, p.vy / 700));
      const phase = simTime * 7 + p.serial * 1.9;
      p.vx += Math.sin(phase) * 320 * fall * dt;
      p.spin += Math.cos(phase) * 90 * fall * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const lean = Math.max(0, Math.abs(p.angle) - 8) * Math.sign(p.angle);
      p.spin -= lean * 18 * dt;
      const angleLimit = Math.max(24, Math.abs(p.angle));
      p.angle = Math.max(-angleLimit, Math.min(angleLimit, p.angle + p.spin * dt));
      p.spin *= Math.exp(-2 * dt);
      constrain(i, true);
    });
    contacts(held, held >= 0);
  }
  function settleFree() {
    const columns = [0, 0, 0];
    const indices = free().sort((a, b) => photos[b].y - photos[a].y || photos[a].serial - photos[b].serial);
    if (!indices.length) return;
    const gap = 4;
    const usableWidth = width - 14;
    const widestCard = Math.max(...indices.map((i) => sizes[i].width));
    const tallestCard = Math.max(...indices.map((i) => sizes[i].height));
    // Keep enough horizontal room for three rotated cards in each row.
    const tiltRoom = (usableWidth - 2 * gap) / 3 - widestCard;
    const tiltLimit = Math.min(5, Math.max(0, ((tiltRoom / tallestCard) * 180) / Math.PI));
    const angles = [-4, 3, -2, 5, -5, 1, -1, 4, -3];
    indices.forEach((i) => {
      const angle = angles[(photos[i].serial - 1) % angles.length];
      photos[i].angle = Math.max(-tiltLimit, Math.min(tiltLimit, angle));
    });
    const footprints = indices.map(rect);
    const cellWidth = 2 * Math.max(...footprints.map((r) => r.rx));
    const rowHeight = 2 * Math.max(...footprints.map((r) => r.ry)) + gap;
    const play = Math.max(0, Math.min(2, (usableWidth - 3 * cellWidth - 2 * gap) / 6));
    const pitch = cellWidth + gap + 2 * play;
    indices.forEach((i, index) => {
      const p = photos[i];
      const offset = ((((p.serial * 5) % 9) - 4) * play) / 4;
      const target = (column) => (width - sizes[i].width) / 2 + (column - 1) * pitch + offset;
      const column = [0, 1, 2].sort(
        (a, b) => (columns[a] - columns[b]) * width * 2 + Math.abs(p.x - target(a)) - Math.abs(p.x - target(b)),
      )[0];
      const r = footprints[index];
      p.x = target(column);
      p.y = height - 12 - r.ry - sizes[i].height / 2 - columns[column] * rowHeight;
      columns[column]++;
      p.vx = p.vy = p.spin = 0;
      constrain(i);
    });
    if (drag && drag.active) contacts(drag.i, true);
  }
  function needsRestLayout() {
    const ids = free(),
      floor = height - 12;
    // A photo rests on the floor or leans on a photo below it; anything else was left in the air.
    const resting = (i) => {
      const a = rect(i);
      return a.y + a.ry >= floor - 2 || ids.some((j) => j !== i && rect(j).y > a.y && overlapOf(i, j, 4));
    };
    return ids.some(
      (i, k) =>
        rect(i).y - rect(i).ry < basketTop ||
        !resting(i) ||
        ids.slice(k + 1).some((j) => (overlapOf(i, j, 0)?.overlap ?? 0) > 0.75),
    );
  }
  function stopMotion(settle = false) {
    motionEpoch++;
    if (frame !== null && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(frame);
    frame = null;
    if (settle) settleFree();
    photos.forEach((p) => {
      if (p.placement === 'free') p.vx = p.vy = p.spin = 0;
      p.swing = p.swingV = 0;
    });
    draw();
  }
  function wake() {
    if (!free().length && !gripTurning() && !swinging()) {
      if (frame !== null) stopMotion();
      return;
    }
    if (!canMove() || typeof window.requestAnimationFrame !== 'function') {
      stopMotion(true);
      return;
    }
    motionStart = now();
    quietFrames = 0;
    if (frame !== null) return;
    lastFrame = now();
    accumulator = 0;
    const epoch = ++motionEpoch;
    const tick = (time) => {
      if (epoch !== motionEpoch) return;
      frame = null;
      if (!canMove()) {
        stopMotion(true);
        return;
      }
      // Fixed 1/120 s steps: a slow or throttled screen simulates the same real time, not less.
      const elapsed = Math.min(0.1, Math.max(0, (time - lastFrame) / 1000 || 1 / 60));
      const dt = Math.min(elapsed, 1 / 30) || 1 / 60;
      lastFrame = time;
      accumulator += elapsed;
      const before = photos.map((p) => ({ x: p.x, y: p.y, angle: p.angle }));
      if (gripTurning()) {
        const p = photos[drag.i];
        const rest = drag.hangingAngle;
        placeHeld(drag, rest + (p.angle - rest) * Math.exp(-dt / 0.045));
      }
      while (accumulator >= STEP) {
        step(STEP);
        accumulator -= STEP;
      }
      draw();
      const moving = free().some(
        (i) =>
          Math.hypot(photos[i].x - before[i].x, photos[i].y - before[i].y) > 0.25 ||
          Math.abs(photos[i].angle - before[i].angle) > 0.15,
      );
      quietFrames = moving ? 0 : quietFrames + 1;
      const swingingNow = swinging();
      if (
        (time - motionStart > 2400 && !swingingNow) ||
        time - motionStart > 6000 ||
        (quietFrames >= 8 && !gripTurning() && !swingingNow)
      ) {
        stopMotion(!drag && needsRestLayout());
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
  }

  function releasePointer(current) {
    const object = objects[current.i];
    if (typeof object.hasPointerCapture === 'function' && object.hasPointerCapture(current.id))
      object.releasePointerCapture(current.id);
  }
  function cancelDrag(resume = true) {
    if (!drag) return;
    const current = drag;
    drag = null;
    canceledPointer = { i: current.i, id: current.id };
    suppressedClick = { i: current.i, until: now() + 350 };
    photos.forEach((p, i) => Object.assign(p, current.before[i]));
    releasePointer(current);
    draw();
    if (resume) wake();
  }
  function pushPhoto(i, x, y) {
    const p = photos[i],
      start = { x: p.x, y: p.y };
    const distance = Math.hypot(x - start.x, y - start.y);
    const count = Math.min(80, Math.max(1, Math.ceil(distance / Math.max(8, sizes[i].width / 5))));
    for (let n = 1; n <= count; n++) {
      const intendedX = start.x + ((x - start.x) * n) / count;
      const intendedY = start.y + ((y - start.y) * n) / count;
      p.x = intendedX;
      p.y = intendedY;
      constrain(i);
      contacts(i, true);
      if (Math.hypot(p.x - intendedX, p.y - intendedY) > Math.max(4, sizes[i].width / 10)) break;
    }
  }
  function placeHeld(current, angle) {
    const p = photos[current.i],
      original = current.before[current.i];
    const { x: gripX, y: gripY } = current.grip;
    p.angle = angle;
    // Offset the center so the same point on the paper stays under the pointer.
    const radians = ((angle - original.angle) * Math.PI) / 180;
    const cos = Math.cos(radians),
      sin = Math.sin(radians);
    current.intended = {
      x: original.x + current.lastX - current.x + gripX - (gripX * cos - gripY * sin),
      y: original.y + current.lastY - current.y + gripY - (gripX * sin + gripY * cos),
    };
    pushPhoto(current.i, current.intended.x, current.intended.y);
  }
  function flip(i) {
    if (!ready(i) || busy) return;
    const p = photos[i],
      back = p.face !== 'back';
    p.face = back ? 'back' : 'front';
    if (back || editing === i) edit(back ? i : null);
    if (flips.has(i)) flips.get(i).cancel();
    draw();
    const element = get('ap-photo-flipper-' + (i + 1));
    if (canMove() && typeof element.animate === 'function') {
      const animation = element.animate(
        [
          { transform: back ? 'rotateY(0deg)' : 'rotateY(180deg)' },
          { transform: back ? 'rotateY(180deg)' : 'rotateY(0deg)' },
        ],
        { duration: 300, easing: 'ease-in-out' },
      );
      flips.set(i, animation);
      animation.finished
        .catch(() => {})
        .then(() => {
          if (flips.get(i) === animation) flips.delete(i);
        });
    }
    status.textContent =
      kind[0].toUpperCase() +
      kind.slice(1) +
      ' ' +
      p.serial +
      (back ? ': ' + (p.note || 'Viết lời nhắn bên dưới khay.') : ': mặt trước.');
  }
  function finishCamera(gravity = true) {
    cameraEpoch++;
    const i = printing;
    printing = null;
    busy = false;
    cancelEffects();
    if (i !== null && photos[i].created && photos[i].placement === 'printing') {
      const p = photos[i],
        column = (p.serial - 1) % 3;
      const cardWidth = sizes[i].width;
      const drift = (((p.serial * 7) % 13) - 6) * 2;
      const pitch = Math.min(cardWidth + 10, (width - 24 - cardWidth) / 2);
      const landing = (width - cardWidth) / 2 + (column - 1) * pitch + drift;
      release(i, Math.max(-380, Math.min(160, (landing - p.x) / 0.5)), 35);
    }
    draw();
    if (gravity) wake();
    else stopMotion(true);
  }
  function capture() {
    if (busy || dialogsOpen()) return;
    cancelDrag();
    const inactive = photos.findIndex((p) => !p.created);
    const i =
      inactive >= 0
        ? inactive
        : free()
            .filter((index) => !photos[index].note)
            .sort((a, b) => photos[a].serial - photos[b].serial)[0];
    if (i === undefined) {
      get('ap-studio-full').hidden = false;
      return;
    }
    get('ap-studio-full').hidden = true;
    if (editing === i) edit(null);
    const replaced = photos[i].created ? photos[i].serial : null;
    if (flips.has(i)) {
      flips.get(i).cancel();
      flips.delete(i);
    }
    const number = ++serial,
      source = (number - 1) % frames.length;
    Object.assign(photos[i], blank(), {
      created: true,
      placement: 'printing',
      serial: number,
      source,
      tone: ['original', 'vintage', 'mono'][(number - 1) % 3],
    });
    renderPhoto(i);
    updateRows();
    setGeometry(measure());
    const box = stage.getBoundingClientRect(),
      slot = get('ap-camera-slot').getBoundingClientRect();
    // A keyboard jump or fast scroll can put the camera on screen before the observer fires.
    visible = box.bottom > 0 && box.top < window.innerHeight && box.width > 0;
    const p = photos[i];
    p.x = slot.left - box.left + slot.width / 2 - sizes[i].width / 2;
    const startY = slot.bottom - box.top - sizes[i].height;
    p.y = slot.bottom - box.top + 10;
    constrain(i);
    busy = true;
    printing = i;
    const epoch = ++cameraEpoch;
    draw();
    const announce = () => {
      status.textContent =
        'Đã tạo ' +
        kind +
        ' ' +
        number +
        (replaced === null ? '.' : ', thay ảnh ' + replaced + ' cũ nhất trong khay.') +
        ' Ảnh đang treo được giữ nguyên.';
    };
    if (!canMove() || typeof cards[i].animate !== 'function') {
      finishCamera();
      announce();
      return;
    }
    animate(
      get('ap-camera-lens'),
      [{ transform: 'scale(1)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }],
      { duration: 140 },
    );
    animate(camera, [{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -3px' }, { translate: '0 0' }], {
      duration: 340,
    });
    animate(camera.querySelector('.ap-flash'), [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 260 });
    fronts[i].querySelector('img').animate([{ opacity: 0 }, { opacity: 0, offset: 0.24 }, { opacity: 1 }], {
      duration: 1800,
      easing: 'ease-in-out',
    });
    animate(
      get('ap-camera-shutter'),
      [{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }],
      { duration: 140 },
    );
    animate(
      cards[i],
      [
        { transform: 'translateY(' + (startY - p.y) + 'px)', clipPath: 'inset(75% 0 0 0)', opacity: 0.6 },
        { transform: 'translateY(0)', clipPath: 'inset(0)', opacity: 1 },
      ],
      { duration: 850, easing: 'cubic-bezier(.2,.65,.4,1)' },
    ).then(() => {
      if (epoch !== cameraEpoch || !busy) return;
      finishCamera();
      announce();
    });
  }
  function resetProps() {
    if (photos.some((p) => p.note) && !window.confirm('Xóa bố cục và tất cả lời nhắn trên ảnh?')) return;
    edit(null);
    get('ap-studio-full').hidden = true;
    cancelDrag(false);
    cameraEpoch++;
    printing = null;
    busy = false;
    cancelEffects();
    stopMotion();
    photos.forEach((p) => Object.assign(p, blank()));
    cards.forEach((card) => card.querySelector('.appointments-photo-front img')?.remove());
    memories.fill(-1);
    serial = 0;
    suppressedClick = null;
    updateRows();
    draw();
    if (objects.includes(document.activeElement)) camera.focus();
    status.textContent = 'Đã sắp lại góc studio. Dây và khay chưa có ảnh.';
  }
  function layout() {
    const next = measure();
    if (!next.width || !next.height) return;
    if (
      next.width === width &&
      next.height === height &&
      next.basketTop === basketTop &&
      next.anchors.every((point, i) => point.x === anchors[i]?.x && point.y === anchors[i]?.y) &&
      next.sizes.every(
        (size, i) => !photos[i].created || (size.width === sizes[i]?.width && size.height === sizes[i]?.height),
      )
    )
      return;
    cancelDrag(false);
    if (busy) finishCamera(false);
    cancelEffects();
    stopMotion();
    const old = { width, height, sizes };
    setGeometry(next);
    photos.forEach((p, i) => {
      if (!p.created) return;
      if (p.placement === 'hung') pin(i, p.slot);
      else if (old.sizes[i]) {
        p.x = ((p.x + old.sizes[i].width / 2) / old.width) * width - sizes[i].width / 2;
        p.y = ((p.y + old.sizes[i].height / 2) / old.height) * height - sizes[i].height / 2;
        constrain(i);
      }
    });
    settleFree();
    draw();
    if (!restored) restore();
  }
  function sync() {
    if (canMove()) return;
    cancelDrag(false);
    if (busy) finishCamera(false);
    cancelEffects();
    stopMotion(needsRestLayout());
  }

  clips.forEach((clip, slot) =>
    listen(clip, 'click', () => {
      if (busy || dialogsOpen()) return;
      cancelDrag();
      const i = owner(slot);
      if (i >= 0) {
        release(i, i % 2 ? 35 : -35);
        draw();
        wake();
      } else {
        const candidate = closestFree(slot);
        if (candidate >= 0) hang(candidate, slot);
      }
    }),
  );
  cards.forEach((card, i) => {
    const object = objects[i];
    listen(object, 'click', (event) => {
      if (!ready(i) || busy || dialogsOpen()) return;
      if (event.detail !== 0 && suppressedClick && suppressedClick.i === i && now() < suppressedClick.until) {
        event.preventDefault();
        return;
      }
      if (photos[i].placement === 'hung') {
        release(i);
        draw();
        wake();
      } else flip(i);
    });
    listen(object, 'pointerdown', (event) => {
      if (!ready(i) || busy || dialogsOpen() || drag || event.button !== 0 || event.isPrimary === false) return;
      canceledPointer = null;
      suppressedClick = null;
      cancelEffects();
      const box = stage.getBoundingClientRect(),
        center = rect(i);
      const grip = { x: event.clientX - box.left - center.x, y: event.clientY - box.top - center.y };
      const radius = Math.hypot(sizes[i].width, sizes[i].height) / 2;
      const leverage = Math.max(0, Math.min(1, (Math.hypot(grip.x, grip.y) / radius - 0.12) / 0.68));
      // A corner grip hangs with the center of the photo below the finger.
      const gripDirection = (Math.atan2(grip.y, grip.x) * 180) / Math.PI;
      const turn = ((450 - gripDirection) % 360) - 180;
      const hangingAngle = Math.max(-76, Math.min(76, photos[i].angle + Math.max(-70, Math.min(70, turn)) * leverage));
      drag = {
        i,
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        time: now(),
        active: false,
        grip,
        radius,
        hangingAngle,
        before: photos.map((p) => ({ ...p })),
        intended: { x: photos[i].x, y: photos[i].y },
        samples: [{ t: now(), x: event.clientX, y: event.clientY }],
      };
      try {
        object.setPointerCapture?.(event.pointerId);
      } catch {
        /* Pointer already released. */
      }
    });
    const movePointer = (event) => {
      if (!drag || drag.i !== i || drag.id !== event.pointerId) return;
      if (event.clientX === drag.lastX && event.clientY === drag.lastY) return;
      const dx = event.clientX - drag.x,
        dy = event.clientY - drag.y;
      if (!drag.active && Math.hypot(dx, dy) < 6) return;
      event.preventDefault();
      drag.active = true;
      const elapsed = Math.max(1 / 60, (now() - drag.time) / 1000);
      const p = photos[i];
      p.vx = Math.max(-700, Math.min(700, (event.clientX - drag.lastX) / elapsed));
      p.vy = Math.max(-700, Math.min(700, (event.clientY - drag.lastY) / elapsed));
      const { x: gripX, y: gripY } = drag.grip;
      const torque = (gripX * p.vy - gripY * p.vx) / drag.radius;
      const sway = Math.max(-14, Math.min(14, torque * 0.024));
      const target = Math.max(-76, Math.min(76, drag.hangingAngle + sway));
      const angle = canMove() ? target + (p.angle - target) * Math.exp(-elapsed / 0.028) : drag.hangingAngle;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.time = now();
      drag.samples.push({ t: drag.time, x: event.clientX, y: event.clientY });
      while (drag.samples.length > 2 && drag.time - drag.samples[0].t > 100) drag.samples.shift();
      p.placement = 'dragging';
      p.slot = null;
      p.swing = p.swingV = 0;
      // Lifted photo leans into the direction it is pulled; it levels out when the hand stops.
      const card = cards[i];
      card.style.setProperty('--ap-tilt-x', Math.max(-12, Math.min(12, -p.vy * 0.014)).toFixed(1) + 'deg');
      card.style.setProperty('--ap-tilt-y', Math.max(-12, Math.min(12, p.vx * 0.014)).toFixed(1) + 'deg');
      clearTimeout(tiltTimer);
      tiltTimer = setTimeout(() => {
        card.style.removeProperty('--ap-tilt-x');
        card.style.removeProperty('--ap-tilt-y');
      }, 120);
      placeHeld(drag, angle);
      draw();
      wake();
    };
    listen(object, 'pointermove', movePointer);
    listen(object, 'pointerup', (event) => {
      if (!drag || drag.i !== i || drag.id !== event.pointerId) return;
      if (drag.active) movePointer(event);
      const current = drag;
      drag = null;
      releasePointer(current);
      if (!current.active) return;
      suppressedClick = { i, until: now() + 350 };
      const radians = (photos[i].angle * Math.PI) / 180,
        halfHeight = sizes[i].height / 2;
      const top = {
        x: current.intended.x + halfHeight * Math.sin(radians),
        y: current.intended.y + halfHeight * (1 - Math.cos(radians)),
      };
      const near = [0, 1, 2]
        .map((slot) => ({ slot, point: home(i, slot) }))
        .map((item) => ({ slot: item.slot, distance: Math.hypot(top.x - item.point.x, top.y - item.point.y) }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (near.distance < Math.min(48, width * 0.13)) {
        const original = current.before.findIndex((p) => p.created && p.placement === 'hung' && p.slot === near.slot);
        hang(i, near.slot, current.before[i].slot, original >= 0 ? original : owner(near.slot));
      } else {
        const p = photos[i],
          momentum = Math.max(0, 1 - (now() - current.time) / 140);
        // Average over the last 80 ms so one jittery event does not decide the throw.
        const recent = current.samples.filter((sample) => current.time - sample.t <= 80);
        const first = recent[0] ?? current.samples[0],
          last = current.samples.at(-1);
        const span = Math.max(1 / 120, (last.t - first.t) / 1000);
        const vx = Math.max(-900, Math.min(900, (last.x - first.x) / span));
        const vy = Math.max(-900, Math.min(900, (last.y - first.y) / span));
        release(i, vx * 0.7 * momentum, Math.max(-320, Math.min(420, vy * 0.55 * momentum)));
        p.spin = (p.angle - current.before[i].angle) * 1.4 * momentum;
        draw();
        wake();
      }
    });
    for (const type of ['pointercancel', 'lostpointercapture'])
      listen(object, type, (event) => {
        if (drag && drag.i === i && drag.id === event.pointerId) cancelDrag();
      });
    listen(object, 'dragstart', (event) => event.preventDefault());
    listen(object, 'keydown', (event) => {
      if (!ready(i) || busy || dialogsOpen()) return;
      if (/^[123]$/.test(event.key)) {
        event.preventDefault();
        cancelDrag();
        hang(i, Number(event.key) - 1);
        return;
      }
      const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!directions[event.key]) return;
      event.preventDefault();
      cancelDrag();
      const p = photos[i],
        direction = directions[event.key],
        distance = event.shiftKey ? 24 : 12;
      release(i);
      p.placement = 'dragging';
      pushPhoto(i, p.x + direction[0] * distance, p.y + direction[1] * distance);
      release(i);
      draw();
      wake();
    });
  });
  listen(camera, 'click', capture);
  listen(get('ap-studio-reset'), 'click', resetProps);
  listen(document, 'pointerup', (event) => {
    if (canceledPointer && canceledPointer.id === event.pointerId) {
      suppressedClick = { i: canceledPointer.i, until: now() + 350 };
      canceledPointer = null;
    }
  });
  listen(document, 'pointercancel', (event) => {
    if (canceledPointer && canceledPointer.id === event.pointerId) canceledPointer = null;
  });
  listen(document, 'keydown', (event) => {
    if (event.key === 'Escape' && drag) {
      event.preventDefault();
      cancelDrag();
    }
  });
  listen(document, 'visibilitychange', sync);
  // A quick scroll is a gust of air for the photos on the line.
  listen(window, 'scroll', () => {
    const time = now(),
      elapsed = (time - lastScroll.t) / 1000,
      dy = window.scrollY - lastScroll.y;
    lastScroll = { y: window.scrollY, t: time };
    if (elapsed <= 0 || elapsed > 0.2 || !canMove()) return;
    const speed = dy / elapsed;
    if (Math.abs(speed) < 900) return;
    photos.forEach((p, i) => {
      if (p.placement === 'hung') p.swingV += Math.max(-30, Math.min(30, speed * 0.012)) * (i % 2 ? 1 : 0.8);
    });
    wake();
  });
  listen(window, 'pagehide', save);
  listen(window, 'resize', layout);
  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(stage);
  const visibilityObserver = new IntersectionObserver((entries) => {
    visible = entries.at(-1).isIntersecting;
    sync();
  });
  visibilityObserver.observe(root);
  const dialogObserver = new MutationObserver(sync);
  dialogObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  listen(media, 'change', sync);
  root.dataset.apEnhanced = 'true';
  layout();
  document.fonts.ready.then(() => {
    if (!listeners.signal.aborted) layout();
  });

  return () => {
    listeners.abort();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    dialogObserver.disconnect();
    cameraEpoch++;
    clearTimeout(tiltTimer);
    cancelEffects();
    cancelDrag(false);
    stopMotion();
    save();
  };
}
