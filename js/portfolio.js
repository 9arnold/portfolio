(() => {
  // In-page gallery viewer: images stay inside the portfolio.
  const viewer = document.querySelector('.image-viewer');
  const viewerImage = viewer && viewer.querySelector('img');
  const galleryLinks = Array.from(document.querySelectorAll('.gallery-open, .gallery-shot'));
  let activeImage = 0;
  let wheelNavigate = null;
  const showImage = index => {
    if (!viewer || !viewerImage || !galleryLinks.length) return;
    activeImage = (index + galleryLinks.length) % galleryLinks.length;
    const link = galleryLinks[activeImage];
    viewerImage.src = link.dataset.image;
    viewerImage.alt = link.querySelector('img')?.alt || 'Portfolio photograph';
    viewer.querySelector('.image-viewer-title').textContent = viewerImage.alt;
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
    viewer.querySelector('.image-viewer-close').addEventListener('click',event=>{event.stopPropagation();closeViewer();});
    viewer.querySelector('.image-viewer-prev').addEventListener('click',event=>{event.stopPropagation();if(wheelNavigate)wheelNavigate(activeImage-1);else showImage(activeImage-1);});
    viewer.querySelector('.image-viewer-next').addEventListener('click',event=>{event.stopPropagation();if(wheelNavigate)wheelNavigate(activeImage+1);else showImage(activeImage+1);});
    viewer.addEventListener('click',event=>{if(event.target===viewer)closeViewer();});
    viewerImage.addEventListener('click',event=>event.stopPropagation());
    document.addEventListener('keydown',event=>{
      if(!viewer.classList.contains('open'))return;
      if(event.key==='Escape')closeViewer();
      if(event.key==='ArrowLeft'){if(wheelNavigate)wheelNavigate(activeImage-1);else showImage(activeImage-1);}
      if(event.key==='ArrowRight'){if(wheelNavigate)wheelNavigate(activeImage+1);else showImage(activeImage+1);}
    });
  }

  // Homepage interactive photo wheel. Files are all present in the images directory.
  const wheel = document.getElementById('photo-wheel');
  const wheelTrack = document.getElementById('photo-wheel-track');
  if (wheel && wheelTrack) {
    const photos = [
      {src:'images/1.jpg',title:'Where it began',category:'Table tennis',kind:'sport'},
      {src:'images/2.jpg',title:'A moment from the journey',category:'Table tennis',kind:'sport'},
      {src:'images/3.jpg',title:'Competition memories',category:'Table tennis',kind:'sport'},
      {src:'images/4.jpg',title:'The athlete years',category:'Table tennis',kind:'sport'},
      {src:'images/5.jpg',title:'On and off the court',category:'Personal',kind:'personal'},
      {src:'images/6.jpg',title:'A day to remember',category:'Personal',kind:'personal'},
      {src:'images/7.jpg',title:'The journey continues',category:'Personal',kind:'personal'},
      {src:'images/8.jpg',title:'A proud moment',category:'Table tennis',kind:'sport'},
      {src:'images/10.jpg',title:'A milestone',category:'Table tennis',kind:'sport'},
      {src:'images/11.jpg',title:'A special memory',category:'Personal',kind:'personal'},
      {src:'images/12.jpg',title:'The tournament trail',category:'Table tennis',kind:'sport'},
      {src:'images/13.jpg',title:'Making memories',category:'Personal',kind:'personal'},
      {src:'images/14.jpg',title:'A moment of pride',category:'Table tennis',kind:'sport'},
      {src:'images/15.jpg',title:'The sporting journey',category:'Table tennis',kind:'sport'},
      {src:'images/16.jpg',title:'A frame from the journey',category:'Personal',kind:'personal'},
      {src:'images/17.jpg',title:'The work behind the win',category:'Table tennis',kind:'sport'},
      {src:'images/18.jpg',title:'A journey of discipline',category:'Table tennis',kind:'sport'},
      {src:'images/19.jpg',title:'Competition day',category:'Table tennis',kind:'sport'},
      {src:'images/20.jpg',title:'On the podium',category:'Table tennis',kind:'sport'},
      {src:'images/21.jpg',title:'The reward',category:'Table tennis',kind:'sport'},
      {src:'images/22.jpg',title:'State ranking · 2024',category:'Table tennis',kind:'sport'},
      {src:'images/ApplauseAward.jpg',title:'Applause Award · 2022',category:'Professional recognition',kind:'document'},
      {src:'images/ApplauseAward2.jpg',title:'Applause Award · 2023',category:'Professional recognition',kind:'document'},
      {src:'images/Code Wizard Award.jpg',title:'Code Wizard · 2023',category:'Professional recognition',kind:'document'},
      {src:'images/I’ll Be There For You.jpg',title:'I’ll Be There For You · 2025',category:'Professional recognition',kind:'document'},
      {src:'images/stackOverflow.jpg',title:'Top 400 · 2024',category:'Developer community',kind:'document'}
    ];
    const total = photos.length, step = 360/total;
    const titleNode = document.getElementById('wheel-active-title');
    const categoryNode = document.getElementById('wheel-active-category');
    let rotation = 0, dragStart = null, pauseUntil = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const norm = value => ((value % total) + total) % total;
    const getActive = () => norm(Math.round(-rotation/step));
    const showWheelImage = index => {
      if(!viewer || !viewerImage)return;
      const i=norm(index), photo=photos[i];
      viewerImage.src=photo.src;viewerImage.alt=photo.title;
      viewer.querySelector('.image-viewer-title').textContent=photo.title;
      activeImage=i;
      viewer.querySelector('.image-viewer-count').textContent=String(i+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
      viewer.classList.add('open');viewer.setAttribute('aria-hidden','false');document.body.classList.add('viewer-open');
    };
    wheelNavigate = showWheelImage;
    photos.forEach((photo,index)=>{
      const button=document.createElement('button');
      button.type='button';button.className='wheel-photo'+(photo.kind==='document'?' is-document':'');
      button.setAttribute('aria-label','View '+photo.title);button.dataset.frame=String(index+1).padStart(2,'0');
      const image=document.createElement('img');image.src=photo.src;image.alt=photo.title;image.loading='lazy';image.decoding='async';
      image.addEventListener('error',()=>{button.hidden=true;});
      button.appendChild(image);
      wheelTrack.appendChild(button);
    });
    // Delegate clicks from the track so clicks on the image itself always open the same-page viewer.
    wheelTrack.addEventListener('click',event=>{
      const button=event.target.closest('.wheel-photo');
      if(!button || !wheelTrack.contains(button))return;
      event.preventDefault();
      event.stopPropagation();
      const index=Array.from(wheelTrack.querySelectorAll('.wheel-photo')).indexOf(button);
      if(index>=0)showWheelImage(index);
    });
    const updateRadius=()=>{
      const baseRadius=Math.max(145,Math.min(wheel.clientWidth*.405,330));
      wheelTrack.querySelectorAll('.wheel-photo').forEach((button,index)=>{
        const radius=baseRadius*(index%2===0?1:.68);
        button.style.setProperty('--angle',(index*step)+'deg');
        button.style.setProperty('--orbit',radius+'px');
      });
    };
    const render=()=>{
      wheelTrack.style.transform='rotate('+rotation+'deg)';
      const active=photos[getActive()];
      titleNode.textContent=active.title;categoryNode.textContent=active.category;
      wheelTrack.querySelectorAll('.wheel-photo').forEach((button,index)=>button.setAttribute('aria-current',index===getActive()?'true':'false'));
    };
    const rotateBy=direction=>{pauseUntil=Date.now()+6500;rotation-=step*direction;render();};
    document.getElementById('wheel-prev').addEventListener('click',()=>rotateBy(-1));
    document.getElementById('wheel-next').addEventListener('click',()=>rotateBy(1));
    wheel.addEventListener('mouseenter',()=>{pauseUntil=Number.POSITIVE_INFINITY;});
    wheel.addEventListener('mouseleave',()=>{pauseUntil=Date.now()+900;});
    wheel.addEventListener('focusin',()=>{pauseUntil=Date.now()+3000;});
    wheel.addEventListener('pointerdown',event=>{
      if(event.pointerType==='mouse'&&event.button!==0)return;
      dragStart={x:event.clientX,rotation};wheel.classList.add('is-dragging');
      wheel.setPointerCapture?.(event.pointerId);pauseUntil=Date.now()+8000;
    });
    wheel.addEventListener('pointermove',event=>{
      if(!dragStart)return;
      rotation=dragStart.rotation+(event.clientX-dragStart.x)*.42;render();
    });
    const stopDrag=()=>{dragStart=null;wheel.classList.remove('is-dragging');};
    wheel.addEventListener('pointerup',stopDrag);wheel.addEventListener('pointercancel',stopDrag);
    wheel.addEventListener('wheel',event=>{event.preventDefault();rotateBy(event.deltaY>0?1:-1);},{passive:false});
    updateRadius();render();window.addEventListener('resize',updateRadius,{passive:true});
    if(!reducedMotion){
      let previous=0;
      const animate=time=>{
        if(previous&&Date.now()>pauseUntil&&!dragStart&&!viewer?.classList.contains('open')){
          rotation-=(time-previous)*.004;render();
        }
        previous=time;requestAnimationFrame(animate);
      };
      requestAnimationFrame(animate);
    }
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