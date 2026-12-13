const directory = document.querySelector('#member-grid');
const clubData = window.CLUB_CONTENT || {};
const committeePeople = (clubData.committee?.members || []).map(person => ({...person, term:clubData.committee.term}));
const allPeople = [...committeePeople, ...(clubData.members || [])].map(person => ({
  ...person,
  group: person.group || (/president/i.test(person.role) ? 'leadership' : /director/i.test(person.role) ? 'directors' : 'community')
}));
const yearList = document.querySelector('#member-years');
const groupList = document.querySelector('#member-groups');
const searchInput = document.querySelector('#member-search');
const years = [...new Set(allPeople.map(person=>person.term).filter(Boolean))].sort((a,b)=>a==='Members'?-1:b==='Members'?1:b.localeCompare(a));
const groupLabels = {all:'All members',leadership:'Leadership',directors:'Directors',community:'Community'};
let selectedYear=years[0], selectedGroup='all', query='';
function groupLabel(group) { return groupLabels[group] || group.replaceAll('_',' ').replace(/^./,letter=>letter.toUpperCase()); }
function renderPeople() {
  const inYear=allPeople.filter(person=>person.term===selectedYear);
  const visible=inYear.filter(person=>(selectedGroup==='all'||person.group===selectedGroup) && (person.name+' '+person.role).toLowerCase().includes(query));
  const current=selectedYear==='Members';
  document.querySelector('#member-count').textContent=visible.length+(current?(visible.length===1?' member':' members'):(visible.length===1?' profile':' profiles'));
  document.querySelector('#members-year-label').textContent=current?'NTU Semiconductor Club':selectedYear;
  document.querySelector('#members-team-title').textContent=groupLabel(selectedGroup);
  for(const button of groupList.querySelectorAll('button')) button.setAttribute('aria-pressed',String(button.dataset.group===selectedGroup));
  directory.dataset.directory=current?'members':'archive';
  const source=document.querySelector('#members-source');
  source.replaceChildren();
  if(current)source.textContent=inYear.some(person=>!person.image)?'Member photographs will be added to the spaces above.':'Member profiles supplied by the club.';
  else if(selectedYear===clubData.committee?.term){source.append('Committee profiles from the ');const link=document.createElement('a');link.href=clubData.committee.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='published '+selectedYear+' roster ↗';source.append(link);}
  else source.textContent='Member profiles supplied by the club.';
  directory.replaceChildren();
  for(const person of visible){
    const card=document.createElement('article'); card.className='member-card'+(person.image?'':' is-placeholder');card.dataset.longName=String(person.name.length>25);
    const photo=document.createElement(person.image?'button':'div'); photo.className='member-photo'+(person.image?'':' member-placeholder');
    if(person.image){
      photo.dataset.photo=person.image; photo.dataset.caption=[person.name,person.role,person.term==='Members'?'':person.term].filter(Boolean).join(' · ');
      photo.setAttribute('aria-label','View photograph of '+person.name);photo.setAttribute('aria-haspopup','dialog');
      const img=document.createElement('img'); img.src=person.image; img.alt=[person.name,person.role].filter(Boolean).join(', '); img.loading='lazy'; img.width=640; img.height=800; img.style.objectPosition=person.position||'center';
      const cue=document.createElement('span'); cue.className='member-photo-cue'; cue.setAttribute('aria-hidden','true'); cue.textContent='View photograph ↗';photo.append(img,cue);
    } else {
      photo.setAttribute('aria-hidden','true');
      const initials=document.createElement('span');initials.className='member-initials';initials.textContent=person.name.split(/[\s/]+/).filter(Boolean).slice(0,2).map(word=>word[0]).join('').toUpperCase();photo.append(initials);
    }
    const body=document.createElement('div'); body.className='member-card-body';
    const name=document.createElement('h3'); name.textContent=person.name;
    const role=document.createElement('p'); role.textContent=person.role;
    const marker=document.createElement('span'); marker.className='member-marker'; marker.setAttribute('aria-hidden','true'); marker.textContent='↗';
    body.append(name);if(person.role)body.append(role);if(person.image)body.append(marker);card.append(photo,body);directory.append(card);
  }
  if(!visible.length){
    const empty=document.createElement('div'); empty.className='member-empty';
    const message=document.createElement('p'); message.textContent='No profiles match this search.';
    const clear=document.createElement('button'); clear.type='button'; clear.className='text-link'; clear.textContent='Clear search';
    clear.addEventListener('click',()=>{query='';searchInput.value='';renderPeople();searchInput.focus();});
    empty.append(message,clear); directory.append(empty);
  }
}
function selectYear(term,focus=false){
  selectedYear=term; selectedGroup='all';
  for(const button of yearList.querySelectorAll('button')){
    const selected=button.dataset.year===term; button.setAttribute('aria-selected',String(selected)); button.tabIndex=selected?0:-1;
    if(selected){document.querySelector('#members-panel').setAttribute('aria-labelledby',button.id);if(focus)button.focus();}
  }
  groupList.replaceChildren();
  const availableGroups=[...new Set(allPeople.filter(person=>person.term===term).map(person=>person.group))];
  const groups=availableGroups.length>1?['all',...availableGroups]:['all'];
  groupList.hidden=groups.length===1;
  for(const group of groups){
    const button=document.createElement('button'); button.type='button'; button.dataset.group=group; button.textContent=groupLabel(group); button.setAttribute('aria-pressed',String(group==='all'));
    button.addEventListener('click',()=>{selectedGroup=group;renderPeople();}); groupList.append(button);
  }
  renderPeople();
}
years.forEach((term,index)=>{
  const button=document.createElement('button');button.type='button';button.id='member-year-'+index;button.dataset.year=term;button.textContent=term;button.setAttribute('role','tab');button.setAttribute('aria-controls','members-panel');
  button.addEventListener('click',()=>selectYear(term));
  button.addEventListener('keydown',event=>{
    let next;
    if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%years.length;
    if(event.key==='ArrowUp'||event.key==='ArrowLeft')next=(index-1+years.length)%years.length;
    if(event.key==='Home')next=0;if(event.key==='End')next=years.length-1;
    if(next!==undefined){event.preventDefault();selectYear(years[next],true);}
  });yearList.append(button);
});
searchInput.addEventListener('input',()=>{query=searchInput.value.trim().toLowerCase();renderPeople();});
if(years.length)selectYear(selectedYear);
