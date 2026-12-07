(() => {
  'use strict';

  // Kun de opplysningene som ble rapportert etter arrangementet er ført som fakta.
  // De humoristiske «dommene» er fiksjon fra Keiserens arkiv.
  const dossiers = {
    magnus: {
      num:'001',name:'MAGNUS-SAN',letter:'M',position:'1. PLASS',role:'OFFISIELL MESTER',
      facts:['Magnus vant Andreasmania 2026. Sluttresultatet er stadfestet.'],
      verdict:'Frikjent for nederlag. Dømt til å være mannen alle andre må slå neste gang.'
    },
    simen: {
      num:'002',name:'SIMEN-SAN',letter:'S',position:'DELT 2. PLASS',role:'SMAKSTESTENS MESTER',
      facts:['Simen endte på delt andreplass sammen med Stian.','Simen var best i kveldens smakstest.','Keiserens kommentar: «Som rommets tjukkeste var ikke det rart.»'],
      verdict:'Smaksløkene er herved dekorert. Resten av søknaden om opprykk er avslått.'
    },
    stian: {
      num:'003',name:'STIAN-SAN',letter:'S',position:'DELT 2. PLASS',role:'HÅRREGNSKAP UNDER ETTERFORSKNING',
      facts:['Stian delte andreplassen med Simen.','Stian forlot showet med mindre hår på både legger og bryst.'],
      verdict:'Sølvplass bekreftet. Keiseren nekter ethvert ansvar for gjenvekst.'
    },
    lars: {
      num:'004',name:'LARS EVEN-SAN',letter:'LE',position:'4. PLASS',role:'STRAFFESAK / LYDOBSERVASJON',
      facts:['Lars Even kom på fjerdeplass.','Kveldens hardeste straff gikk til Lars Even: en slap som laget en svært høy lyd.'],
      verdict:'Lydhendelsen er registrert i keiserlig protokoll. Desibeltallet er fortsatt gradert.'
    },
    andre: {
      num:'005',name:'ANDRÉ-SAN',letter:'A',position:'5. PLASS',role:'SAKSMAPPE / BEGRENSET MATERIALE',
      facts:['André endte på femteplass.','Han fikk knapt noen særlig straff: André var allerede tilnærmet hårløs, så den keiserlige straffekomiteen hadde svært lite å arbeide med.'],
      verdict:'Dømt for strategisk hårmangel. Keiseren vurderer nye forskrifter mot å møte opp ferdig avhåret.'
    },
    duy: {
      num:'006',name:'DUY-SAN',letter:'D',position:'6. PLASS',role:'VOCAL DIVISION / SPESIALHENDELSE',
      facts:['Duy kom på sjetteplass, men ble kåret til kveldens beste sanger.','Duy satt igjen med klypemerker over hele overkroppen.','Den personlige overraskelsen: en helfigur av Nina, Stians mor, i badedrakt.'],
      verdict:'Sangtalentet er bekreftet. De øvrige hendelsene er oversendt keiserlig kommisjon.'
    }
  };

  const $=id=>document.getElementById(id);
  const selectButtons=[...document.querySelectorAll('.suspect')];
  const evidenceList=$('evidence-list');
  const evidenceEmpty=$('evidence-empty');
  const judgement=$('judgement');
  const interrogate=$('interrogate');
  let selected='magnus';
  let revealed=0;
  let verdictRevealed=false;

  function selectCase(id){
    if(!Object.hasOwn(dossiers,id)) return;
    selected=id;revealed=0;verdictRevealed=false;
    const d=dossiers[id];
    for(const btn of selectButtons) btn.setAttribute('aria-pressed',String(btn.dataset.person===id));
    $('case-id').textContent=`SAKSMAPPE / ${d.num}`;
    $('case-status').textContent='KLAR TIL AVHØR';
    const art={magnus:'magnus',simen:'simen',stian:'stian',lars:'lars_even',andre:'andre',duy:'duy'};
    $('case-portrait').src=`assets/aftershow/${art[id]}.webp`;
    $('case-portrait').alt=`Originalfigur av ${d.name.toLowerCase()}`;
    $('case-designation').textContent=`SUBJEKT / ${d.role}`;
    $('case-name').textContent=d.name;
    $('case-rank').textContent=`OFFISIELL PLASSERING: ${d.position}`;
    evidenceList.innerHTML='';
    evidenceList.hidden=true;
    evidenceEmpty.hidden=false;
    judgement.hidden=true;
    $('judgement-text').textContent='';
    interrogate.disabled=false;
    interrogate.innerHTML='FRIGI FØRSTE BEVIS <span aria-hidden="true">→</span>';
  }

  function advanceCase(){
    const d=dossiers[selected];
    if(revealed<d.facts.length){
      evidenceEmpty.hidden=true;
      evidenceList.hidden=false;
      const li=document.createElement('li');
      li.dataset.evidence=String(revealed+1).padStart(2,'0');
      li.textContent=d.facts[revealed];
      evidenceList.appendChild(li);
      revealed+=1;
      $('case-status').textContent=`BEVIS FRIGITT ${revealed}/${d.facts.length}`;
      interrogate.textContent=revealed===d.facts.length?'FRIGI KEISERENS DOM →':'AVDEKK NESTE BEVIS →';
    }else if(!verdictRevealed){
      verdictRevealed=true;
      judgement.hidden=false;
      $('judgement-text').textContent=d.verdict;
      $('case-status').textContent='SAK AVSLUTTET';
      interrogate.textContent='SAKEN ER LUKKET';
      interrogate.disabled=true;
    }
  }

  selectButtons.forEach(btn=>btn.addEventListener('click',()=>selectCase(btn.dataset.person)));
  interrogate.addEventListener('click',advanceCase);
  $('reset-case').addEventListener('click',()=>selectCase(selected));
  selectCase(selected);

  const pardonReplies=[
    'AVSLÅTT. Keiseren har ikke lest søknaden.',
    'AVSLÅTT. Saken mangler keiserlig relevans.',
    'AVSLÅTT. Klageorganet består av keiseren.',
    'AVSLÅTT. Videre anker er også avslått.'
  ];
  let pardonCount=0;
  $('pardon-button').addEventListener('click',()=>{
    $('pardon-result').textContent=pardonReplies[pardonCount%pardonReplies.length];
    pardonCount++;
  });

  // Disse filmene finnes allerede i det offentlige teaser-repositoriet.
  const films={
    3:{title:'FILM 3 / INGEN VEI TILBAKE',mobile:'assets/teaser-03-mobile.mp4',desktop:'assets/teaser-03-desktop.mp4'},
    2:{title:'FILM 2 / HAN ER IKKE ALENE',mobile:'assets/teaser-02-mobile.mp4',desktop:'assets/teaser-02-desktop.mp4'}
  };
  const dialog=$('film-dialog');
  const player=$('archive-video');
  const closeFilm=()=>{player.pause();player.removeAttribute('src');player.load();if(dialog.open)dialog.close();};
  document.querySelectorAll('.play-film').forEach(button=>button.addEventListener('click',()=>{
    const film=films[button.dataset.film];if(!film)return;
    $('film-dialog-title').textContent=film.title;
    player.src=matchMedia('(max-width:700px)').matches?film.mobile:film.desktop;
    if(!dialog.open)dialog.showModal();
    player.play().catch(()=>{}); // bruker kan trykke Play når mobilnettleseren krever det
  }));
  $('close-film').addEventListener('click',closeFilm);
  dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();});
  dialog.addEventListener('click',event=>{if(event.target===dialog)closeFilm();});
})();
