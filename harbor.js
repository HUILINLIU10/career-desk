(() => {
  const map = document.querySelector('.harbor-map');
  const player = map.querySelector('.explorer');
  const enter = document.querySelector('#port-enter');
  const status = document.querySelector('#port-status');
  const stations = [
    { view: 'all', x: 130, y: 182 },
    { view: 'track', x: 322, y: 100 },
    { view: 'resume', x: 446, y: 177 }
  ];
  // A convex walking area keeps straight trips on the island and below the buildings.
  const shore = [[100,177],[302,96],[336,92],[447,157],[465,183],[305,239],[147,207]];
  const point = { x: 293, y: 151 };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let nearby, frame;

  function onLand(x, y) {
    return shore.every(([ax, ay], i) => {
      const [bx, by] = shore[(i + 1) % shore.length];
      return (bx - ax) * (y - ay) >= (by - ay) * (x - ax);
    });
  }
  function draw(x, y) {
    point.x = x;
    point.y = y;
    player.style.left = (100 * x / 600) + '%';
    player.style.top = (100 * y / 322) + '%';
    const station = stations.find(s => Math.hypot(s.x - x, s.y - y) < 27);
    if (nearby === station) return;
    nearby = station;
    enter.disabled = !station;
    const name = station && map.querySelector('[data-port="' + station.view + '"]').textContent;
    enter.textContent = station ? '进入' + name : '靠近地标后进入';
    status.textContent = station ? '已到' + name + '，按 Enter 进入。' : '';
  }
  function visit(view, focusSearch = false) {
    cancelAnimationFrame(frame);
    document.querySelector('.nav [data-view="' + view + '"]').click();
    const target = document.querySelector(focusSearch ? '#search' : '#boardTitle');
    target.focus({ preventScroll: true });
    target.scrollIntoView({block:'center'});
  }
  map.addEventListener('click', event => {
    const port = event.target.closest('[data-port]');
    if (port) return visit(port.dataset.port);
    const rect = map.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 600 / rect.width;
    const y = (event.clientY - rect.top) * 322 / rect.height;
    // The illustrated buildings and quay are entrances as well as their signs.
    if (x >= 296 && x <= 335 && y >= 8 && y <= 89) return visit('track');
    if (x >= 436 && x <= 500 && y >= 99 && y <= 148) return visit('resume');
    if (x >= 75 && x <= 131 && y >= 191 && y <= 211) return visit('all');
    if (!onLand(x, y)) return;
    map.focus({ preventScroll: true });
    cancelAnimationFrame(frame);
    if (reduced.matches) return draw(x, y);
    const start = { ...point };
    const duration = Math.max(1, Math.hypot(x - start.x, y - start.y) * 4);
    const begin = performance.now();
    function step(now) {
      const t = Math.min(1, Math.max(0, (now - begin) / duration));
      draw(start.x + (x - start.x) * t, start.y + (y - start.y) * t);
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  });
  const directions = { arrowleft:[-1,0], a:[-1,0], arrowright:[1,0], d:[1,0],
    arrowup:[0,-1], w:[0,-1], arrowdown:[0,1], s:[0,1] };
  map.addEventListener('keydown', event => {
    if (event.target !== map || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Enter' && nearby) {
      event.preventDefault();
      visit(nearby.view);
      return;
    }
    const dir = directions[event.key.toLowerCase()];
    if (!dir) return;
    event.preventDefault();
    cancelAnimationFrame(frame);
    const x = point.x + dir[0] * 5, y = point.y + dir[1] * 5;
    if (onLand(x, y)) draw(x, y);
  });
  enter.addEventListener('click', () => { if (nearby) visit(nearby.view); });
  document.querySelector('.harbor-direct').addEventListener('click', event => {
    event.preventDefault();
    visit('all', true);
  });
  draw(point.x, point.y);
})();
