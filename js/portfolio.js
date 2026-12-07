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
    viewerImage.classList.remove('zoomed');
    viewerImage.alt = link.querySelector('img')?.alt || 'Portfolio photograph';
    viewer.querySelector('.image-viewer-title').textContent = viewerImage.alt;
    viewer.querySelector('.image-viewer-count').textContent = String(activeImage + 1).padStart(2,'0') + ' / ' + String(galleryLinks.length).padStart(2,'0');
  };
  const closeViewer = () => {
    if (!viewer) return;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden','true');
    document.body.classList.remove('viewer-open');
    if (viewerImage) { viewerImage.src = ''; viewerImage.classList.remove('zoomed'); }
  };
  galleryLinks.forEach((link,index) => link.addEventListener('click',event => {
    event.preventDefault();
    wheelNavigate = null;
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
    viewerImage.addEventListener('click',event=>{event.stopPropagation();viewerImage.classList.toggle('zoomed');});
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
  if (wheel && wheelTrack && wheel.classList.contains('photo-wheel')) {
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
    const norm = value => ((value % total) + total) % total;
    const showWheelImage = index => {
      if(!viewer || !viewerImage)return;
      wheelNavigate = showWheelImage;
      const i=norm(index), photo=photos[i];
      viewerImage.src=photo.src;viewerImage.alt=photo.title;viewerImage.classList.remove('zoomed');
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
    // Fixed, layered composition: no autoplay, dragging, scroll rotation or rotate controls.
    wheelTrack.addEventListener('click',event=>{
      const button=event.target.closest('.wheel-photo');
      if(!button || !wheelTrack.contains(button))return;
      event.preventDefault();
      event.stopPropagation();
      const index=Array.from(wheelTrack.querySelectorAll('.wheel-photo')).indexOf(button);
      if(index>=0)showWheelImage(index);
    });
    const updateRadius=()=>{
      const compact=wheel.clientWidth<560;
       const baseRadius=Math.max(compact?108:145,Math.min(wheel.clientWidth*(compact?.37:.405),compact?210:330));
      wheelTrack.querySelectorAll('.wheel-photo').forEach((button,index)=>{
        const radius=baseRadius*(index%2===0?1:.68);
        button.style.setProperty('--angle',(index*step)+'deg');
        button.style.setProperty('--orbit',radius+'px');
      });
    };
    titleNode.textContent='Every frame has a story';
    categoryNode.textContent='Select any photograph to view it larger';
    updateRadius();
    window.addEventListener('resize',updateRadius,{passive:true});
  }


  // Static achievement wheel — same fixed layout and in-page image viewer as the homepage.
  const achievementWheel = document.getElementById('photo-wheel');
  const achievementTrack = document.getElementById('photo-wheel-track');
  if (achievementWheel && achievementTrack && achievementWheel.classList.contains('achievement-wheel')) {
    const achievementPhotos = [
      {src:'images/1.jpg',title:'Where it began',category:'Table tennis'},
      {src:'images/2.jpg',title:'A moment from the journey',category:'Table tennis'},
      {src:'images/3.jpg',title:'Competition memories',category:'Table tennis'},
      {src:'images/4.jpg',title:'The athlete years',category:'Table tennis'},
      {src:'images/5.jpg',title:'On and off the court',category:'Personal'},
      {src:'images/6.jpg',title:'A day to remember',category:'Personal'},
      {src:'images/7.jpg',title:'The journey continues',category:'Personal'},
      {src:'images/8.jpg',title:'A proud moment',category:'Table tennis'},
      {src:'images/10.jpg',title:'A milestone',category:'Table tennis'},
      {src:'images/11.jpg',title:'A special memory',category:'Personal'},
      {src:'images/12.jpg',title:'The tournament trail',category:'Table tennis'},
      {src:'images/13.jpg',title:'Making memories',category:'Personal'},
      {src:'images/14.jpg',title:'A moment of pride',category:'Table tennis'},
      {src:'images/15.jpg',title:'The sporting journey',category:'Table tennis'},
      {src:'images/16.jpg',title:'A frame from the journey',category:'Personal'},
      {src:'images/17.jpg',title:'The work behind the win',category:'Table tennis'},
      {src:'images/18.jpg',title:'A journey of discipline',category:'Table tennis'},
      {src:'images/19.jpg',title:'Competition day',category:'Table tennis'},
      {src:'images/20.jpg',title:'On the podium',category:'Table tennis'},
      {src:'images/21.jpg',title:'The reward',category:'Table tennis'},
      {src:'images/22.jpg',title:'State ranking · 2024',category:'Table tennis'},
      {src:'images/ApplauseAward.jpg',title:'Applause Award · 2022',category:'Work recognition',kind:'document'},
      {src:'images/ApplauseAward2.jpg',title:'Applause Award · 2023',category:'Work recognition',kind:'document'},
      {src:'images/Code Wizard Award.jpg',title:'Code Wizard · 2023',category:'Work recognition',kind:'document'},
      {src:'images/I’ll Be There For You.jpg',title:'I’ll Be There For You · 2025',category:'Work recognition',kind:'document'},
      {src:'images/stackOverflow.jpg',title:'Top 400 · 2024',category:'Developer community',kind:'document'}
    ];
    const count=achievementPhotos.length, step=360/count;
    const showAchievementImage = index => {
      if(!viewer || !viewerImage) return;
      wheelNavigate = showAchievementImage;
      const i=((index % count) + count) % count;
      const photo=achievementPhotos[i];
      viewerImage.src=photo.src;viewerImage.alt=photo.title;viewerImage.classList.remove('zoomed');
      viewer.querySelector('.image-viewer-title').textContent=photo.title;
      activeImage=i;
      viewer.querySelector('.image-viewer-count').textContent=String(i+1).padStart(2,'0')+' / '+count;
      viewer.classList.add('open');viewer.setAttribute('aria-hidden','false');document.body.classList.add('viewer-open');
    };
    wheelNavigate = showAchievementImage;
    achievementPhotos.forEach((photo,index)=>{
      const button=document.createElement('button');button.type='button';button.className='achievement-wheel-photo'+(photo.kind==='document'?' is-document':'');
      button.setAttribute('aria-label','View '+photo.title);button.dataset.index=index;
      const img=document.createElement('img');img.src=photo.src;img.alt=photo.title;img.loading='lazy';
      img.addEventListener('error',()=>button.hidden=true);button.appendChild(img);achievementTrack.appendChild(button);
    });
    const arrange=()=>{
      const compact=achievementWheel.clientWidth<560;
       const radius=Math.min(achievementWheel.clientWidth*(compact?.37:.40),compact?205:300);
      achievementTrack.querySelectorAll('.achievement-wheel-photo').forEach((button,index)=>{
        button.style.setProperty('--angle',(index*step)+'deg');
        button.style.setProperty('--orbit',(radius*(index%2===0?1:.68))+'px');
      });
    };
    achievementTrack.addEventListener('click',event=>{
      const button=event.target.closest('.achievement-wheel-photo');if(!button || !achievementTrack.contains(button))return;
      showAchievementImage(Number(button.dataset.index));
    });
    document.getElementById('wheel-active-title').textContent='Every frame has a story';
    document.getElementById('wheel-active-category').textContent='Select a photograph to view it larger';
    arrange();window.addEventListener('resize',arrange,{passive:true});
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

  // Search and filter the technical resource library when that page is open.
  const resourceSearch=document.getElementById('resource-search');
  if(resourceSearch){
    const resourceCards=Array.from(document.querySelectorAll('.resource-card'));
    const resourceSections=Array.from(document.querySelectorAll('.resource-section'));
    const resultCount=document.getElementById('resource-count');
    const updateResources=()=>{
      const query=resourceSearch.value.trim().toLowerCase();
      let visible=0;
      resourceCards.forEach(card=>{
        const matches=!query || card.textContent.toLowerCase().includes(query);
        card.hidden=!matches;
        if(matches)visible++;
      });
      resourceSections.forEach(section=>{
        const sectionHasResults=Array.from(section.querySelectorAll('.resource-card')).some(card=>!card.hidden);
        section.hidden=!sectionHasResults;
      });
      if(resultCount){
        resultCount.textContent=query
          ? visible+' matching '+(visible===1?'resource':'resources')
          : 'Showing all '+visible+' resources';
      }
    };
    resourceSearch.addEventListener('input',updateResources);
    updateResources();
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