(() => {
  // In-page gallery viewer: images stay inside the portfolio.
  const viewer = document.querySelector('.image-viewer');
  const viewerImage = viewer && viewer.querySelector('img');
  const galleryLinks = Array.from(document.querySelectorAll('.gallery-open'));
  let activeImage = 0;
  const showImage = index => {
    if (!viewer || !viewerImage || !galleryLinks.length) return;
    activeImage = (index + galleryLinks.length) % galleryLinks.length;
    const link = galleryLinks[activeImage];
    viewerImage.src = link.dataset.image;
    viewerImage.alt = link.querySelector('img')?.alt || 'Portfolio photograph';
    viewer.querySelector('.image-viewer-count').textContent = String(activeImage + 1).padStart(2,'0') + ' / ' + String(galleryLinks.length).padStart(2,'0');
  };
  const closeViewer = () => {
    if (!viewer) return;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden','true');
    document.body.classList.remove('viewer-open');
    if (viewerImage) viewerImage.src = '';
  };
  galleryLinks.forEach((link,index) => link.addEventListener('click',event => {
    event.preventDefault();
    showImage(index);
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden','false');
    document.body.classList.add('viewer-open');
  }));
  if (viewer) {
    viewer.querySelector('.image-viewer-close').addEventListener('click',closeViewer);
    viewer.querySelector('.image-viewer-prev').addEventListener('click',()=>showImage(activeImage-1));
    viewer.querySelector('.image-viewer-next').addEventListener('click',()=>showImage(activeImage+1));
    viewer.addEventListener('click',event=>{if(event.target===viewer)closeViewer();});
    document.addEventListener('keydown',event=>{
      if(!viewer.classList.contains('open'))return;
      if(event.key==='Escape')closeViewer();
      if(event.key==='ArrowLeft')showImage(activeImage-1);
      if(event.key==='ArrowRight')showImage(activeImage+1);
    });
  }

  // Ball cursor interaction on desktop only; never intercepts clicks or scrolling.
  const rally = document.querySelector('.rally-cursor');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (rally && finePointer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('rally-ready');
    window.addEventListener('pointermove',event=>{
      rally.style.transform='translate3d('+event.clientX+'px,'+event.clientY+'px,0)';
    },{passive:true});
    window.addEventListener('pointerdown',event=>{
      if(event.button!==0)return;
      rally.classList.remove('strike');
      void rally.offsetWidth;
      rally.classList.add('strike');
      window.setTimeout(()=>rally.classList.remove('strike'),620);
    });
  }

  const progress=document.querySelector('.scroll-progress span');
  if(progress){
    const update=()=>{
      const max=document.documentElement.scrollHeight-window.innerHeight;
      progress.style.width=(max>0?window.scrollY/max*100:0)+'%';
    };
    window.addEventListener('scroll',update,{passive:true});
    update();
  }
  const items=document.querySelectorAll('.reveal');
  if('IntersectionObserver'in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}
    }),{threshold:.12});
    items.forEach(item=>observer.observe(item));
  }else items.forEach(item=>item.classList.add('visible'));
})();