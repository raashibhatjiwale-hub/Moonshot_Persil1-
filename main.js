const pages = [...document.querySelectorAll('section')];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const nav = document.querySelector('nav');
const progress = document.querySelector('.progress');
const clamp = x => Math.min(1, Math.max(0, x));
let pending = false;
function draw() {
  pending = false;
  const height = innerHeight;
  let current = 0;
  pages.forEach((page, i) => {
    const box = page.getBoundingClientRect();
    if (box.top <= height * .5) current = i;
    if (!motion.matches || box.bottom < 0 || box.top > height) return;
    if (page.classList.contains('pin')) {
      const t = clamp(-box.top / Math.max(1, box.height - height));
      page.style.setProperty('--zoom', .91 + .09 * t);
      page.style.setProperty('--lift', (-4 * t) + '%');
      if (i === 0) page.querySelector('footer').style.opacity = 1 - .55 * t;
    }
    const photo = page.querySelector('.ozil,.lucky,.mess,.stain');
    if (photo) photo.style.translate = '0 ' + 5 * (box.top / height) + '%';
  });
  nav.querySelector('output').value = String(current + 1).padStart(2, '0') + ' / ' + pages.length;
  nav.lastElementChild.href = '#' + pages[(current + 1) % pages.length].id;
  nav.lastElementChild.ariaLabel = current === pages.length - 1 ? 'First slide' : 'Next slide';
  progress.style.transform = 'scaleX(' + clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - height)) + ')';
}
function requestDraw() {
  if (!pending) requestAnimationFrame(draw);
  pending = true;
}
addEventListener('scroll', requestDraw, {passive:true});
addEventListener('resize', requestDraw);
motion.addEventListener('change', () => {
  document.getAnimations().forEach(a => a.cancel());
  document.querySelectorAll('footer,.ozil,.lucky,.mess,.stain').forEach(el => el.removeAttribute('style'));
  requestDraw();
});
document.documentElement.classList.add('ready');
draw();
if (motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (!motion.matches) continue;
      if (target.matches('h2')) {
        const words = target.querySelectorAll('.mask > span');
        words.forEach((word,i) => word.animate(
          [{transform:'translateY(115%)'},{transform:'translateY(0)'}],
          {duration:670,delay:i*42,easing:'cubic-bezier(.19,1,.22,1)',fill:'backwards'}));
      } else {
        target.animate([{opacity:0,transform:'translateY(21px) scale(.98)'},{opacity:1,transform:'none'}],
          {duration:700,easing:'cubic-bezier(.19,1,.22,1)'});
      }
    }
  }, {rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('h2').forEach(title => {
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => node.replaceWith(...node.data.split(/(\s+)/).map(part => {
      if (!part.trim()) return part;
      const mask = document.createElement('span');
      mask.className = 'mask';
      const word = document.createElement('span');
      word.textContent = part;
      mask.append(word);
      return mask;
    })));
    observer.observe(title);
  });
  document.querySelectorAll('p,article,.films a,.route figure,.research strong,.stats,.pair,.duo,.diagram div,.examples h3').forEach(el=>observer.observe(el));
}
