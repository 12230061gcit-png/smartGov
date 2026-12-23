const $ = selector => document.querySelector(selector);
const paths = {
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v6m0-10v.5',
 chat:'M21 11a9 9 0 0 1-12 9L3 22l1-6A9 9 0 1 1 21 11 M8 12h.2m3.8 0h.2m3.8 0h.2',
 file:'M5 2h9l5 5v15H5z M14 2v6h5M8 12h8m-8 4h6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
 menu:'M3 6h18M3 12h18M3 18h18',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M21 14A9 9 0 0 1 10 3 9.5 9.5 0 1 0 21 14Z',
 bot:'M7 6h10q3 0 3 3v8q0 3-3 3H7q-3 0-3-3V9q0-3 3-3zM12 6V2m-1 0h2M2 11v4m20-4v4M8 11v2m8-2v2m-6 3h4',
 bag:'M2 7h20v13H2zM8 7V4h8v3M2 12q10 4 20 0M12 13v3',
 id:'M4 3h16v18H4zM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0M9 10h6m-6 7h6',
 laptop:'M4 5h16v12H4zM2 20h20',
 more:'M5 12h.5m6.5 0h.5m6.5 0h.5',
 clip:'M20 12l-8 8a6 6 0 0 1-8.5-8.5l9-9a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8l8-8',
 send:'M22 2 9 15M22 2l-8 20-5-7-7-5z'
};
function icon(name) {
 const el=document.createElement('i');
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(name==='more'?3.5:1.8)+'"><path d="'+paths[name]+'"/></svg>';
 return el;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
const input=$('textarea'), file=$('#file'), questions=$('#questions'), search=$('#search');
const services=[
 ['bag','How to apply for a business license?'],
 ['id','What documents are needed for a passport?'],
 ['laptop','What government services are available online?']
];
const descriptions={
 'About':'SmartGov is a development prototype for exploring government services in Bhutan. Responses are examples. This demo cannot verify documents or process applications.',
 'Document Assistant':'Choose a sample file with the paperclip below. Only its name appears in chat. Files stay on your device and are not analyzed.',
 'Service Finder':'Search the sample questions or choose one to start a conversation.'
};
let page='Chat', started=false;
function menu(open){
 document.body.classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
 if(open) $('nav button').focus();
}
$('#menu').onclick=()=>menu(true);
$('#shade').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && document.body.classList.contains('open')){menu(false);$('#menu').focus()}
});
$('#theme').onclick=()=>{
 const dark=document.documentElement.classList.toggle('dark');
 $('#theme').setAttribute('aria-pressed',dark);
 $('#theme').replaceChildren(icon(dark?'moon':'sun'));
};
function showQuestions(){
 questions.replaceChildren();
 if(page!=='Service Finder' && (page!=='Chat'||started))return;
 const list=services.filter(([,title])=>title.toLowerCase().includes(search.value.trim().toLowerCase()));
 if(page==='Chat')list.push(['more','Any other question?']);
 for(const [name,title] of list){
  const button=document.createElement('button');
  button.append(icon(name),title);
  button.onclick=()=>name==='more'?input.focus():send(title);
  questions.append(button);
 }
 if(!list.length) questions.textContent='No matching services.';
}
function navigate(name){
 page=name;
 menu(false);
 document.querySelectorAll('nav button').forEach(b=>{
  if(b.dataset.page===name)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 });
 $('#messages').hidden=name!=='Chat';
 $('#panel').hidden=name==='Chat';
 $('#heading').textContent=name;
 $('#description').textContent=descriptions[name]||'';
 $('footer').hidden=name==='About';
 search.hidden=name!=='Service Finder';
 search.value='';
 showQuestions();
 $('.scroll').scrollTop=started && name==='Chat'?$('.scroll').scrollHeight:0;
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>navigate(b.dataset.page));
search.oninput=showQuestions;
function message(text,user=false){
 const row=document.createElement('div'),bubble=document.createElement('div'),time=document.createElement('time');
 row.className=user?'message user':'message';
 if(!user)row.append(icon('bot'));
 bubble.className='bubble';
 time.textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
 bubble.append(text,time);
 row.append(bubble);
 $('#messages').append(row);
}
function send(text,filename=''){
 if(!text&&!filename)return;
 started=true;
 message([text,filename].filter(Boolean).join('\n'),true);
 message(filename?'Document analysis is still under development. Your file stayed on this device.':'Thank you for your question! SmartGov is currently under development.');
 navigate('Chat');
}
$('#attach').onclick=()=>file.click();
file.onchange=()=>{
 $('#attachment').hidden=!file.files.length;
 $('#attachment span').textContent=file.files[0]?.name||'';
};
$('#attachment button').onclick=()=>{file.value='';file.onchange()};
input.oninput=()=>{input.style.height='auto';input.style.height=input.scrollHeight+'px'};
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('form').requestSubmit()}
};
$('form').onsubmit=e=>{
 e.preventDefault();
 send(input.value.trim(),file.files[0]?.name);
 input.value='';
 input.style.height='';
 $('#attachment button').click();
 input.focus();
};
message('Hello! 👋\nI’m your SmartGov assistant. How can I help you today?');
showQuestions();

// Keep the full welcome banner visible when the browser restores a previous scroll position.
window.addEventListener('pageshow',()=>{
 if(!started && page==='Chat') $('.scroll').scrollTop=0;
});
