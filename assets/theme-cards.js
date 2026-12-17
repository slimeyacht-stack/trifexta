/* TR!FEXTA "3 Card" theme — hero hand card selection + links (v17).
   Big ◀ ▶ arrows are the primary control; suit buttons, tap-a-card,
   swipe/drag and ←/→ keys also choose the front card. Tap the front
   card to enter that character's page; its FLIP chip (or F) flips it.
   Load after the page markup:
     <script src="assets/theme-cards.js?v=17" defer></script>
   Needs the .hand/.pcard markup; controls are created if absent.
   No-ops on pages without a .hand. Plain JS, no libraries. */
// hero hand: choose the front card with ◀ ▶ arrows (primary), suit buttons,
// tap-a-card, swipe/drag, or ←/→ keys; tap the front card to enter its page,
// FLIP chip / F flips it. Plain JS, no libraries. No-ops without a .hand.
(function(){
  var hand=document.querySelector('.hand');
  if(!hand)return;
  var inner=hand.querySelector('.hand-inner');
  var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

  var suitNames={'♥':'hearts','♠':'spades','♦':'diamonds','♣':'clubs'};
  // Card destinations. GREYCODED is a placeholder until his page lands —
  // swap this one href (or the card's data-href) when it does.
  var classMeta=[
    {cls:'red',name:'Squid',suit:'♥',order:0,href:'squid.html'},
    {cls:'face',name:'Zxmiiblikk',suit:'♠',order:1,href:'slimeyacht.html'},
    {cls:'black',name:'3D',suit:'♣',order:2,href:'3d.html'},
    {cls:'club',name:'GREYCODED',suit:'♦',order:3,href:'team.html'}
  ];

  var cards=Array.prototype.slice.call(hand.querySelectorAll('.pcard'));
  if(!cards.length)return;

  // Fill in identity from the known court-card classes when older markup
  // does not carry data-* attributes yet.
  cards.forEach(function(card){
    classMeta.forEach(function(meta){
      if(!card.classList.contains(meta.cls))return;
      if(!card.dataset.name)card.dataset.name=meta.name;
      if(!card.dataset.suit)card.dataset.suit=meta.suit;
      if(!card.dataset.href)card.dataset.href=meta.href;
      if(card.dataset.order===undefined)card.dataset.order=String(meta.order);
    });
    if(card.dataset.order===undefined)card.dataset.order='99';
    var img=card.querySelector('img');
    if(img)img.draggable=false;
  });
  cards.sort(function(a,b){return Number(a.dataset.order)-Number(b.dataset.order);});

  function makeButton(className,label,text){
    var button=document.createElement('button');
    button.type='button';
    button.className=className;
    button.setAttribute('aria-label',label);
    button.textContent=text;
    return button;
  }

  // Front-card click navigates, so flip lives on a small chip in the
  // card's bottom corner (CSS shows it only on the front card).
  cards.forEach(function(card){
    var chip=card.querySelector('.pcard-flip-btn');
    if(!chip){
      chip=makeButton('pcard-flip-btn','Flip the '+card.dataset.name+' card','FLIP');
      card.appendChild(chip);
    }
    chip.addEventListener('click',function(e){
      e.stopPropagation();
      card.classList.toggle('flipped');
    });
  });

  // Arrows are the main control. Create them (and the suit picker) when the
  // page markup does not already include them.
  var prev=hand.querySelector('.hand-arrow-prev');
  if(!prev){prev=makeButton('hand-arrow hand-arrow-prev','Previous card','◀');hand.appendChild(prev);}
  var next=hand.querySelector('.hand-arrow-next');
  if(!next){next=makeButton('hand-arrow hand-arrow-next','Next card','▶');hand.appendChild(next);}

  var controls=hand.querySelector('.hand-controls');
  if(!controls){
    controls=document.createElement('div');
    controls.className='hand-controls';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Pick the front card');
    hand.appendChild(controls);
  }
  var suitButtons=Array.prototype.slice.call(controls.querySelectorAll('.hand-suit'));
  if(suitButtons.length!==cards.length){
    controls.innerHTML='';
    suitButtons=cards.map(function(card,index){
      var button=makeButton('hand-suit','Bring '+card.dataset.name+' to the front',card.dataset.suit||'3');
      button.dataset.suit=card.dataset.suit||'';
      button.dataset.cardIndex=String(index);
      button.setAttribute('aria-pressed','false');
      controls.appendChild(button);
      return button;
    });
  }

  var hint=hand.querySelector('.hand-hint');
  if(!hint){
    hint=document.createElement('div');
    hint.className='hand-hint';
    hand.appendChild(hint);
  }
  hint.textContent='◀ ▶ pick your card — tap the front card to enter';

  if(!hand.hasAttribute('tabindex'))hand.tabIndex=0;
  if(!hand.getAttribute('aria-label')){
    hand.setAttribute('aria-label','Choose the front card with the left and right arrows');
  }

  var frontIndex=cards.findIndex(function(card){
    return card.classList.contains('is-front')||card.dataset.slot==='0';
  });
  if(frontIndex<0){
    frontIndex=cards.findIndex(function(card){return card.classList.contains('face');});
  }
  if(frontIndex<0)frontIndex=0;

  function slotFor(index){
    var offset=(index-frontIndex+cards.length)%cards.length;
    if(offset===0)return 0;                    // front-center
    if(offset===1)return 1;                    // next, right
    if(offset===cards.length-1)return 2;       // previous, left
    return 3;                                  // opposite, behind
  }

  function render(){
    cards.forEach(function(card,index){
      var isFront=index===frontIndex;
      card.dataset.slot=String(slotFor(index));
      card.classList.toggle('is-front',isFront);
      if(!isFront)card.classList.remove('flipped');
      var suitName=suitNames[card.dataset.suit]||'';
      card.setAttribute('aria-label',isFront
        ? 'Open '+card.dataset.name+' page'
        : 'Bring the '+card.dataset.name+' card, 3 of '+suitName+', to the front');
      if(isFront)card.setAttribute('aria-current','true');
      else card.removeAttribute('aria-current');
      var chip=card.querySelector('.pcard-flip-btn');
      if(chip){
        chip.tabIndex=isFront?0:-1;
        chip.setAttribute('aria-hidden',isFront?'false':'true');
      }
    });
    suitButtons.forEach(function(button,index){
      button.setAttribute('aria-pressed',index===frontIndex?'true':'false');
    });
  }

  function select(index){
    var nextIndex=(index+cards.length)%cards.length;
    if(nextIndex===frontIndex){render();return;}
    frontIndex=nextIndex;
    render(); // CSS transitions slide every card to its new slot
  }
  function step(direction){select(frontIndex+direction);}

  prev.addEventListener('click',function(){step(-1);});
  next.addEventListener('click',function(){step(1);});
  suitButtons.forEach(function(button,index){
    button.addEventListener('click',function(){select(index);});
  });

  function openCard(card){
    if(card.dataset.href)window.location.href=card.dataset.href;
  }

  cards.forEach(function(card,index){
    card.addEventListener('click',function(e){
      if(suppressClick||e.target.closest('.pcard-flip-btn'))return;
      if(index===frontIndex)openCard(card);
      else select(index);
    });
    card.addEventListener('keydown',function(e){
      if(e.target.closest('.pcard-flip-btn'))return;
      if(e.key==='Enter'){
        e.preventDefault();
        if(index===frontIndex)openCard(card);
        else select(index);
      }else if(e.key===' '){
        e.preventDefault();
        if(index===frontIndex)card.classList.toggle('flipped');
        else select(index);
      }
    });
  });

  hand.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
    else if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    else if(e.key==='f'||e.key==='F'){
      e.preventDefault();
      cards[frontIndex].classList.toggle('flipped');
    }
  });

  // Swipe / drag left-right cycles the front card. touch-action:pan-y in CSS
  // leaves vertical page scrolling alone; only horizontal drags are claimed.
  var drag=null;
  var suppressClick=false;
  hand.addEventListener('pointerdown',function(e){
    if(e.target.closest('.hand-arrow,.hand-suit,.pcard-flip-btn'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};
  });
  hand.addEventListener('pointermove',function(e){
    if(!drag||e.pointerId!==drag.id)return;
    drag.dx=e.clientX-drag.x;
    drag.dy=e.clientY-drag.y;
    if(!reduced&&inner&&Math.abs(drag.dx)>Math.abs(drag.dy)){
      var pull=Math.max(-34,Math.min(34,drag.dx*.28));
      inner.style.transform='translateX('+pull.toFixed(1)+'px) rotateY('+(pull*.08).toFixed(2)+'deg)';
    }
  });
  function endDrag(e){
    if(!drag||e.pointerId!==drag.id)return;
    var dx=drag.dx,dy=drag.dy;
    drag=null;
    if(inner)inner.style.transform='';
    if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.25){
      suppressClick=true;
      step(dx<0?1:-1); // swipe left = next, swipe right = previous
      setTimeout(function(){suppressClick=false;},80);
    }
  }
  hand.addEventListener('pointerup',endDrag);
  hand.addEventListener('pointercancel',endDrag);

  render();

  // Subtle parallax tilt follows the cursor (fine pointers only), eased with
  // a lerp loop. It pauses while dragging so the two transforms never fight.
  if(reduced||!inner||!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
  var tx=0,ty=0,cx=0,cy=0,raf=null;
  function loop(){
    cx+=(tx-cx)*.08;cy+=(ty-cy)*.08;
    if(!drag)inner.style.transform='rotateX('+cy.toFixed(2)+'deg) rotateY('+cx.toFixed(2)+'deg)';
    if(Math.abs(tx-cx)>.01||Math.abs(ty-cy)>.01){raf=requestAnimationFrame(loop);}
    else{raf=null;if(!tx&&!ty&&!drag)inner.style.transform='';}
  }
  function kick(){if(!raf)raf=requestAnimationFrame(loop);}
  hand.addEventListener('pointermove',function(e){
    if(drag&&Math.abs(drag.dx)>8)return;
    var r=hand.getBoundingClientRect();
    tx=((e.clientX-r.left)/r.width-.5)*10;   // rotateY up to ±5deg
    ty=-((e.clientY-r.top)/r.height-.5)*8;   // rotateX up to ±4deg
    kick();
  });
  hand.addEventListener('pointerleave',function(){tx=0;ty=0;kick();});
})();
