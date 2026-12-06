{
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2600)};
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');

/* ---------- assistant drawer markup (every page) ---------- */
if($('.hero')&&matchMedia('(min-width:601px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('pre');setTimeout(()=>document.documentElement.classList.remove('pre'),1200)}
if(!$('#ask'))document.body.insertAdjacentHTML('beforeend','<button type="button" class="fab" id="fab" data-ask aria-label="Ask the AI assistant"><svg class="ic"><use href="#i-chat"/></svg><span data-i18n="fab">Ask NyayMitra</span></button>\n<div class="scrim" id="scrim"></div>\n<aside class="drawer" id="ask" role="dialog" aria-modal="true" aria-labelledby="drTitle" aria-hidden="true">\n <div class="dr-hd">\n  <span class="av"><svg class="ic"><use href="#i-chat"/></svg></span>\n  <div><b id="drTitle" data-i18n="dr_title">NyayMitra assistant</b><small id="drMode" data-i18n="dr_sub">Answers in your language</small></div>\n  <span class="sp"></span>\n  <button type="button" class="iconbtn" id="setBtn" aria-label="Assistant settings" aria-expanded="false"><svg class="ic"><use href="#i-gear"/></svg></button>\n  <button type="button" class="iconbtn" id="drClose" aria-label="Close assistant"><svg class="ic"><use href="#i-x"/></svg></button>\n </div>\n <div class="dr-set" id="drSet" hidden>\n  <label for="vLang">Voice language</label>\n  <select id="vLang"></select>\n  <label for="gKey">Free Gemini API key (optional)</label><input id="gKey" type="password" autocomplete="off" placeholder="From aistudio.google.com">\n  <label for="gModel">Model name</label><input id="gModel" value="gemini-2.5-flash">\n  <div class="row" style="margin-top:12px"><button class="btn" id="gSave" type="button">Save</button><button class="btn o" id="gClear" type="button">Remove key</button></div>\n  <p class="small" style="margin:10px 0 0">Without a key the assistant uses its built-in answers. The key stays in this browser.</p>\n </div>\n <div class="msgs" id="msgs" aria-live="polite"></div>\n <div class="sugg" id="sugg"></div>\n <form class="dr-in" id="chatForm">\n  <button type="button" class="mic" id="mic" aria-label="Speak your question"><svg class="ic"><use href="#i-mic"/></svg></button>\n  <input id="chatIn" data-i18n-ph="dr_ph" placeholder="Type your question…" aria-label="Your question" autocomplete="off">\n  <button class="send" aria-label="Send"><svg class="ic"><use href="#i-send"/></svg></button>\n </form>\n</aside>');
if(!$('#toast'))document.body.insertAdjacentHTML('beforeend','<div class="toast" id="toast" role="status"></div>');

/* ---------- hero picture ---------- */
if($('#heroArt'))(()=>{
 const s=$('#heroArt');let ros='';
 const rosette=(cx,cy,r,n,col)=>{let p='';for(let i=0;i<n;i++){const a=i*180/n;p+=`<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r*.38}" transform="rotate(${a} ${cx} ${cy})"/>`}return `<g fill="none" stroke="${col}" stroke-width=".8" opacity=".75">${p}</g>`};
 for(let x=60;x<=420;x+=40){ros+=rosette(x,64,15,10,'#b08a46')}
 let lines='';for(let i=0;i<7;i++){const y=212+i*20;lines+=`<rect x="70" y="${y}" width="${i==6?180:i%2?300:330}" height="7" rx="3.5" fill="#d8ccb4"/>`}
 let qr='';const q=[1,1,1,0,1,0,1,1,0,1,0,0,1,1,1,1,0,1,1,0,1,0,1,0,0,1,1,0,1,1,1,0,1,1,1,0];
 q.forEach((v,i)=>{if(v)qr+=`<rect x="${380+(i%6)*9}" y="${112+Math.floor(i/6)*9}" width="9" height="9"/>`});
 s.innerHTML=`<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f6f0e2"/></linearGradient>
 <path id="sealc" d="M0,-52 a52,52 0 1,1 -0.1,0"/></defs>
 <ellipse cx="270" cy="398" rx="220" ry="16" fill="#00000040"/>
 <g transform="rotate(-3 260 200)">
  <rect x="44" y="26" width="430" height="350" rx="6" fill="#14233a" opacity=".35" transform="translate(8 10)"/>
  <rect x="44" y="26" width="430" height="350" rx="6" fill="url(#pg)"/>
  <rect x="44" y="26" width="430" height="76" rx="6" fill="#ece3d0"/>
  ${ros}
  <rect x="44" y="26" width="430" height="350" rx="6" fill="none" stroke="#3a5680" stroke-width="3"/>
  <rect x="54" y="36" width="410" height="330" rx="3" fill="none" stroke="#3a5680" stroke-width=".8" stroke-dasharray="3 3"/>
  <text x="70" y="128" font-family="Schibsted Grotesk,sans-serif" font-weight="800" font-size="20" fill="#233a5e">e-Stamp</text>
  <text x="70" y="152" font-family="Hind,sans-serif" font-size="13" fill="#5e564c">Certificate No.  IN-XX 0000 0000 0000 00</text>
  <text x="70" y="174" font-family="Hind,sans-serif" font-size="13" fill="#5e564c">Stamp duty amount   ₹ 100</text>
  <rect x="70" y="186" width="120" height="3" fill="#3a5680"/>
  <g fill="#2a4268">${qr}</g>
  <rect x="374" y="106" width="66" height="66" fill="none" stroke="#2a4268" stroke-width="1.5"/>
  ${lines}
  <path d="M300 340 c20 -18 34 6 52 -8 s26 -12 40 2" fill="none" stroke="#1b3a8f" stroke-width="2" stroke-linecap="round"/>
 </g>
 <g transform="translate(372 286) rotate(-14)">
  <circle r="66" fill="#a8362a" opacity=".1"/>
  <circle r="62" fill="none" stroke="#a8362a" stroke-width="4"/>
  <circle r="40" fill="none" stroke="#a8362a" stroke-width="1.5"/>
  <text font-family="Hind,sans-serif" font-weight="700" font-size="12.5" letter-spacing="1.5" fill="#a8362a"><textPath href="#sealc">CHECK • VERIFY • THEN SIGN • जाँचें •</textPath></text>
  <path d="M-18 1 l11 11 l24 -26" fill="none" stroke="#a8362a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
 </g>
 <g transform="translate(6 304)">
  <rect width="250" height="70" rx="16" fill="#00000033" transform="translate(4 8)"/>
  <rect width="250" height="70" rx="16" fill="#ffffff"/>
  <circle cx="35" cy="35" r="17" fill="#233a5e"/>
  <path d="M27 35.5l5.5 5.5 10.5-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="62" y="31" font-family="Schibsted Grotesk,sans-serif" font-weight="700" font-size="15" fill="#1d1b19">Number format looks right</text>
  <text x="62" y="50" font-family="Hind,sans-serif" font-size="13" fill="#5e564c">Next: confirm on SHCIL website</text>
 </g>`;
})();

/* ---------- knowledge base for the assistant ---------- */
const KB=[
 {k:['income','आय'],en:'Income certificate: apply on your state e-District portal or at a Common Service Centre (CSC) / tehsil office. Usually needed: Aadhaar, ration card or address proof, salary slip or self-declaration of income, passport photo. It is issued by the Tehsildar, normally in 7 to 15 days. See the Certificates section for full steps.',hi:'आय प्रमाण पत्र: अपने राज्य के ई-डिस्ट्रिक्ट पोर्टल पर या जन सेवा केंद्र (CSC) / तहसील में आवेदन करें। आधार, राशन कार्ड या पते का प्रमाण, वेतन पर्ची या आय का स्व-घोषणा पत्र, और फोटो लगते हैं। तहसीलदार इसे आम तौर पर 7–15 दिनों में जारी करते हैं।'},
 {k:['caste','जाति','obc','sc','st'],en:'Caste certificate: apply on the e-District portal or at the tehsil/CSC with Aadhaar, address proof, and proof of caste (a family member\'s caste certificate, school record or land record). Issued by the Tehsildar/SDM after local verification. OBC non-creamy-layer certificates usually need renewing every year.',hi:'जाति प्रमाण पत्र: ई-डिस्ट्रिक्ट पोर्टल या तहसील/CSC पर आधार, पते का प्रमाण और जाति का प्रमाण (परिवार के सदस्य का जाति प्रमाण पत्र, स्कूल या भूमि रिकॉर्ड) देकर आवेदन करें। स्थानीय जाँच के बाद तहसीलदार/SDM जारी करते हैं।'},
 {k:['domicile','residence','निवास','मूल'],en:'Domicile (residence) certificate: proves you have lived in the state for the required years (this differs by state). Apply on the e-District portal or at tehsil/CSC with Aadhaar, ration card, electricity bill or school records showing long residence.',hi:'मूल निवास प्रमाण पत्र: यह साबित करता है कि आप राज्य में तय वर्षों से रह रहे हैं। ई-डिस्ट्रिक्ट पोर्टल या तहसील/CSC पर आधार, राशन कार्ड, बिजली बिल या स्कूल रिकॉर्ड के साथ आवेदन करें।'},
 {k:['notary','notar','नोटरी','attest'],en:'Notarization in India can only be done by a Notary Public appointed under the Notaries Act, 1952. You must go in person with your original ID; the notary checks it, you sign in front of them, and they add their seal, signature and register entry. Online or AI notarization is not legally valid in India today. This app can draft the document and help you find a notary nearby.',hi:'भारत में नोटरी केवल नोटरी अधिनियम 1952 के तहत नियुक्त नोटरी पब्लिक ही कर सकते हैं। आपको मूल पहचान पत्र के साथ खुद जाना होगा, उनके सामने हस्ताक्षर करने होंगे, फिर वे मुहर और हस्ताक्षर लगाते हैं। ऑनलाइन या AI नोटरी अभी कानूनी रूप से मान्य नहीं है।'},
 {k:['affidavit','हलफनामा','शपथ'],en:'Affidavit: a written statement you swear is true. Steps: 1) draft it (use the Draft documents section), 2) print it on non-judicial stamp paper of the value your state requires, 3) sign it in front of a Notary Public or Oath Commissioner, who attests it. Making a false affidavit is a punishable offence.',hi:'हलफनामा (शपथ पत्र): 1) ड्राफ्ट बनाएँ (Draft documents सेक्शन), 2) राज्य के अनुसार स्टांप पेपर पर प्रिंट करें, 3) नोटरी या ओथ कमिश्नर के सामने हस्ताक्षर करें। झूठा हलफनामा देना अपराध है।'},
 {k:['stamp','e-stamp','estamp','स्टांप','स्टाम्प'],en:'Stamp paper: buy it from a licensed stamp vendor, or buy e-stamp paper at authorised banks, SHCIL centres or collection centres. To check an e-stamp, enter its certificate number on the official site shcilestamp.com (see the Verify e-stamp section). Never buy stamp paper from an unlicensed person.',hi:'स्टांप पेपर: लाइसेंसधारी स्टांप विक्रेता से खरीदें, या अधिकृत बैंक/SHCIL केंद्र से ई-स्टांप लें। ई-स्टांप की जाँच shcilestamp.com पर उसका सर्टिफिकेट नंबर डालकर करें।'},
 {k:['rent','lease','किराय','किराए'],en:'Rent agreement: usually made for 11 months on stamp paper and notarized. Agreements longer than 11 months generally must be registered at the sub-registrar office. Stamp duty depends on your state; use the Stamp duty calculator and confirm on your state IGR website.',hi:'किराया अनुबंध: आमतौर पर 11 महीने के लिए स्टांप पेपर पर बनाकर नोटरी कराया जाता है। 11 महीने से ज़्यादा के अनुबंध का पंजीकरण सब-रजिस्ट्रार कार्यालय में ज़रूरी होता है।'},
 {k:['rti','information','सूचना'],en:'RTI (Right to Information): you can ask any public authority for information. File online at rtionline.gov.in (for central government) or your state RTI portal, or send a written application to the Public Information Officer. Fee is ₹10 (free for BPL card holders). Reply is due within 30 days.',hi:'सूचना का अधिकार (RTI): केंद्र सरकार के लिए rtionline.gov.in पर ऑनलाइन या लोक सूचना अधिकारी को लिखित आवेदन दें। शुल्क ₹10 (BPL के लिए मुफ्त)। जवाब 30 दिनों में देना होता है।'},
 {k:['consumer','refund','product','उपभोक्ता'],en:'Consumer complaint: first call the National Consumer Helpline 1915. If not solved, file a complaint online on e-Daakhil (edaakhil.nic.in) at the District Consumer Commission. Keep the bill, warranty and messages as proof.',hi:'उपभोक्ता शिकायत: पहले राष्ट्रीय उपभोक्ता हेल्पलाइन 1915 पर कॉल करें। हल न हो तो e-Daakhil (edaakhil.nic.in) पर जिला उपभोक्ता आयोग में ऑनलाइन शिकायत करें।'},
 {k:['free','lawyer','legal aid','वकील','मुफ्त','nalsa'],en:'Free legal aid: call NALSA helpline 15100 or visit your District Legal Services Authority (DLSA) at the district court. Women, children, SC/ST, workers, people with disabilities and people on low income can get a free lawyer. Tele-Law also gives free advice through CSCs.',hi:'मुफ्त कानूनी सहायता: NALSA हेल्पलाइन 15100 पर कॉल करें या जिला न्यायालय में जिला विधिक सेवा प्राधिकरण (DLSA) जाएँ। महिलाएँ, बच्चे, SC/ST, मज़दूर और कम आय वाले लोग मुफ्त वकील पा सकते हैं।'},
 {k:['fir','police','पुलिस','complaint'],en:'FIR: you can file an FIR at any police station for a cognizable offence; under "Zero FIR" the station must register it even if the crime happened elsewhere. You are entitled to a free copy. If police refuse, write to the Superintendent of Police or approach the Magistrate. Emergency: 112. Cyber fraud: 1930 or cybercrime.gov.in.',hi:'FIR: संज्ञेय अपराध के लिए किसी भी थाने में FIR दर्ज करा सकते हैं ("ज़ीरो FIR")। आपको इसकी मुफ्त कॉपी मिलनी चाहिए। पुलिस मना करे तो SP को लिखें या मजिस्ट्रेट के पास जाएँ। आपात: 112, साइबर धोखाधड़ी: 1930।'},
 {k:['birth','जन्म'],en:'Birth certificate: the birth must be registered with the local registrar (municipality or gram panchayat), free within 21 days. Hospitals usually report it. You can apply or download through your state portal or crsorgi.gov.in. Late registration needs an affidavit and permission.',hi:'जन्म प्रमाण पत्र: 21 दिनों के भीतर स्थानीय रजिस्ट्रार (नगर पालिका/ग्राम पंचायत) में पंजीकरण मुफ्त है। crsorgi.gov.in या राज्य पोर्टल पर आवेदन करें। देर से पंजीकरण के लिए शपथ पत्र लगता है।'},
 {k:['marriage','विवाह','शादी'],en:'Marriage registration: apply at the marriage registrar / SDM office or your state portal under the Hindu Marriage Act or the Special Marriage Act. Needed: photos, age proof, address proof, wedding proof (card or photo) and witnesses. The Special Marriage Act needs a 30-day notice.',hi:'विवाह पंजीकरण: हिंदू विवाह अधिनियम या विशेष विवाह अधिनियम के तहत विवाह रजिस्ट्रार/SDM कार्यालय या राज्य पोर्टल पर आवेदन करें। फोटो, आयु प्रमाण, पता प्रमाण, शादी का प्रमाण और गवाह चाहिए।'}
];
const SUGG=['How do I make an income certificate?','Can AI notarize my document?','How do I check an e-stamp?','मुफ्त वकील कैसे मिलेगा?'];

const msgs=$('#msgs');
const addMsg=(text,who)=>{const d=document.createElement('div');d.className='m '+who;d.textContent=text;
 if(who=='b'){const b=document.createElement('button');b.className='say';b.type='button';b.innerHTML=NM.icon('sound')+'Read aloud';b.onclick=()=>speak(text);d.append(b)}
 msgs.append(d);msgs.scrollTop=msgs.scrollHeight;return d};
const isHi=t=>/[ऀ-ॿ]/.test(t);
const kbAnswer=q=>{const t=q.toLowerCase();let best=null,sc=0;for(const e of KB){let s=0;for(const k of e.k)if(t.includes(k))s+=k.length;if(s>sc){sc=s;best=e}}
 if(!best)return isHi(q)?'माफ़ कीजिए, यह मुझे अभी नहीं पता। आप प्रमाण पत्र, नोटरी, हलफनामा, स्टांप पेपर, किराया अनुबंध, RTI, उपभोक्ता शिकायत या मुफ्त कानूनी सहायता के बारे में पूछ सकते हैं।':'I don\'t know that one yet. Try asking about certificates, notary, affidavits, stamp paper, rent agreements, RTI, consumer complaints, FIR or free legal aid. (Connect a free Gemini key to answer anything.)';
 return isHi(q)?best.hi:best.en};
/* built-in answers exist in English and Hindi only: say so for other languages */
const L=window.NML;const tr=(k,en)=>{const v=L?L.t(k):k;return v===k?en:v};
const kbNote=(q,a)=>L&&(!['en','hi','mr'].includes(L.lang)||L.nonLatinOther(q))?L.t('kb_note')+'\n\n'+a:a;
const askGemini=async q=>{const key=store.get('gKey','');if(!key)return null;
 const model=store.get('gModel','gemini-2.5-flash');
 const body={systemInstruction:{parts:[{text:'You are NyayMitra, a helpful assistant for ordinary people in India about legal paperwork, government certificates, stamp paper, notary, consumer rights and free legal aid. Answer simply in the same language as the question (English, Hindi or any other Indian language such as Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam or Punjabi), in under 150 words, with clear steps. Never claim to notarize or certify anything. Point to official government portals. End with: This is general guidance, not legal advice.'}]},contents:[{role:'user',parts:[{text:q}]}]};
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 if(!r.ok)throw new Error('AI error '+r.status);const j=await r.json();return j.candidates?.[0]?.content?.parts?.map(p=>p.text).join('')||null};
const drawer=$('#ask'),scrim=$('#scrim');let lastFocus=null;
const openChat=q=>{lastFocus=document.activeElement;drawer.classList.add('on');scrim.classList.add('on');drawer.setAttribute('aria-hidden','false');$('#fab').hidden=true;document.body.style.overflow='hidden';
 if(q)ask(q);else setTimeout(()=>$('#chatIn').focus(),250)};
const closeChat=()=>{drawer.classList.remove('on');scrim.classList.remove('on');drawer.setAttribute('aria-hidden','true');$('#fab').hidden=false;document.body.style.overflow='';if(location.hash=='#ask')history.replaceState(null,'',location.pathname);if(lastFocus)lastFocus.focus()};
document.addEventListener('click',e=>{const a=e.target.closest('[data-ask]');if(a){e.preventDefault();openChat();if(a.dataset.ask=='mic')setTimeout(()=>mic.click(),300)}});
$('#drClose').onclick=closeChat;scrim.onclick=closeChat;
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&drawer.classList.contains('on'))closeChat()});
$('#setBtn').onclick=()=>{const s=$('#drSet');s.hidden=!s.hidden;$('#setBtn').setAttribute('aria-expanded',!s.hidden)};
const sugg=$('#sugg');sugg.innerHTML=SUGG.map(s=>`<button type="button">${esc(s)}</button>`).join('');
sugg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)ask(b.textContent)});
const ask=async q=>{q=q.trim();if(!q)return;sugg.hidden=true;addMsg(q,'u');const wait=addMsg('Typing…','b');wait.classList.add('typing');wait.querySelector('.say').remove();
 let a=null;try{a=await askGemini(q)}catch(e){a=null}
 if(!a)await new Promise(r=>setTimeout(r,450));
 wait.remove();a=a||kbNote(q,kbAnswer(q));addMsg(a,'b');if(store.get('autoSpeak',false))speak(a)};
addMsg(L&&L.lang!=='en'?L.t('dr_hello'):'Namaste! Ask me about certificates, affidavits, notary, stamp paper or free legal help. नमस्ते! आप हिन्दी में भी पूछ सकते हैं।','b');
$('#chatForm').addEventListener('submit',e=>{e.preventDefault();const v=$('#chatIn').value;$('#chatIn').value='';ask(v)});
if($('#heroAsk')){$('#heroAsk').addEventListener('submit',e=>{e.preventDefault();const v=$('#heroQ').value.trim();$('#heroQ').value='';openChat(v)});
const POP=[['Income certificate','How do I make an income certificate?'],['Can AI notarize?','Can AI notarize my document?'],['Rent agreement','How do I make a rent agreement?'],['मुफ्त वकील','मुफ्त वकील कैसे मिलेगा?']];
$('#heroChips').innerHTML=POP.map(([l,q])=>`<button type="button" data-q="${esc(q)}">${esc(l)}</button>`).join('');
$('#heroChips').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)openChat(b.dataset.q)});
$('#heroMic').onclick=()=>{openChat();setTimeout(()=>mic.click(),300)};}
$('#gKey').value=store.get('gKey','');$('#gModel').value=store.get('gModel','gemini-2.5-flash');
$('#gSave').onclick=()=>{store.set('gKey',$('#gKey').value.trim());store.set('gModel',$('#gModel').value.trim()||'gemini-2.5-flash');toast('AI key saved in this browser')};
$('#gClear').onclick=()=>{store.set('gKey','');$('#gKey').value='';toast('AI key removed')};

/* ---------- voice ---------- */
const vLang=$('#vLang');
vLang.innerHTML=L?Object.values(L.LANGS).map(x=>`<option value="${x.v}">${x.n}</option>`).join(''):'<option value="en-IN">English (India)</option><option value="hi-IN">हिन्दी</option>';
vLang.value=store.get('vLang',L?L.LANGS[L.lang].v:'en-IN');vLang.onchange=()=>store.set('vLang',vLang.value);
function speak(t){try{const ss=window.speechSynthesis;ss.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=L?L.voiceFor(t):(isHi(t)?'hi-IN':'en-IN');
 const v=ss.getVoices().find(v=>v.lang===u.lang);if(v)u.voice=v;ss.speak(u)}catch(e){toast('Read aloud is not supported in this browser')}}
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const mic=$('#mic');let rec=null;
mic.onclick=()=>{if(!SR){toast('Voice input needs Chrome or Edge. Please type instead.');return}
 if(rec){rec.stop();return}
 try{rec=new SR();rec.lang=vLang.value;rec.interimResults=false;
  rec.onresult=e=>{const t=e.results[0][0].transcript;ask(t)};
  rec.onerror=e=>{toast(e.error=='not-allowed'?'Microphone blocked here. Allow the mic, or open the hosted site.':'Could not hear you, try again')};
  rec.onend=()=>{rec=null;mic.classList.remove('on')};rec.start();mic.classList.add('on')}catch(e){rec=null;toast('Voice input is not available here')}};

/* ---------- certificates ---------- */
if($('#certCards')){
const CERTS=[
 {id:'income',n:'Income certificate',h:'आय प्रमाण पत्र',what:'Proof of your family\'s yearly income, for scholarships, fee waivers, schemes and EWS.',docs:['Aadhaar card','Ration card or address proof','Salary slip / Form 16, or self-declaration of income','Passport-size photo'],on:['Open your state e-District portal and register with your mobile number.','Choose "Income certificate", fill the form and upload documents.','Pay the small fee online and note the application number.','Track status; download the digitally signed certificate when approved.'],off:['Go to the tehsil office or nearest Common Service Centre (CSC).','Fill the form and attach photocopies with your self-declaration.','Pay the fee and keep the receipt with the application number.','Collect the certificate after verification by the Lekhpal / revenue officer.'],t:'7–15 days',f:'Free – ₹50 (varies)',v:'Often 6 months – 1 year'},
 {id:'caste',n:'Caste certificate',h:'जाति प्रमाण पत्र',what:'Proof that you belong to SC, ST or OBC, for reservation in education, jobs and schemes.',docs:['Aadhaar card','Address proof','Caste proof of father/family (old certificate, school leaving certificate or land record)','Self-declaration and photo'],on:['Open the e-District portal and choose "Caste certificate".','Fill family details and upload caste proof.','Submit and pay the fee; note the application number.','Download after the Tehsildar approves.'],off:['Visit the tehsil office or CSC.','Submit the form with family caste proof and affidavit if asked.','Local verification is done by the revenue officer.','Collect the certificate from the tehsil.'],t:'15–30 days',f:'Free – ₹50 (varies)',v:'SC/ST usually lifetime; OBC-NCL usually 1 year'},
 {id:'domicile',n:'Domicile certificate',h:'मूल निवास प्रमाण पत्र',what:'Proof that you are a permanent resident of the state, for state quotas in admission and jobs.',docs:['Aadhaar card','Proof of long residence (ration card, electricity bill, property papers, school records)','Birth certificate','Photo'],on:['Apply on the e-District portal: "Domicile / Residence certificate".','Upload proof of residence for the years your state requires.','Pay the fee and track the application.','Download the signed certificate.'],off:['Visit the tehsil / SDM office or CSC.','Submit the form, residence proofs and self-declaration.','Verification by revenue officials.','Collect the certificate.'],t:'7–21 days',f:'Free – ₹50 (varies)',v:'Usually lifetime unless state says otherwise'},
 {id:'ews',n:'EWS certificate',h:'ईडब्ल्यूएस प्रमाण पत्र',what:'For the 10% reservation for economically weaker sections among general-category families.',docs:['Aadhaar card','Income proof of the whole family','Land and property details','Self-declaration in the prescribed format','Photo'],on:['Apply on the e-District portal: "EWS / Income & Asset certificate".','Enter family income and assets; upload documents.','Submit, pay the fee and track.','Download after approval.'],off:['Visit the tehsil office or CSC.','Submit the income and asset declaration.','Verification of income and property.','Collect from the tehsil.'],t:'15–30 days',f:'Free – ₹50 (varies)',v:'One financial year'},
 {id:'birth',n:'Birth certificate',h:'जन्म प्रमाण पत्र',what:'Official record of birth; the base document for school, passport and Aadhaar.',docs:['Hospital discharge slip or birth report','Parents\' ID proof','Address proof','For late registration: affidavit and order of the authority'],on:['Hospital births are usually reported by the hospital.','Apply or download on your state birth & death portal or crsorgi.gov.in.','Enter registration details and pay any fee.','Download the certificate.'],off:['Go to the municipal office (city) or gram panchayat (village).','Fill the birth registration form within 21 days (free).','After 21 days a late fee applies; after 1 year an affidavit and order are needed.','Collect the certificate.'],t:'7 days approx.',f:'Free within 21 days',v:'Lifetime'},
 {id:'marriage',n:'Marriage certificate',h:'विवाह प्रमाण पत्र',what:'Legal proof of marriage, needed for passport, visa, bank nomination and name change.',docs:['Application form signed by both','Age proof of both','Address proof','Wedding photo and invitation card','Witnesses with ID (2–3 depending on the Act)'],on:['Apply on your state marriage registration portal.','Fill both partners\' details and upload documents.','Book a date to appear before the registrar.','Appear with witnesses; download or collect the certificate.'],off:['Visit the marriage registrar / SDM office.','Submit the form, photos, documents and affidavits.','Appear with witnesses on the given date (Special Marriage Act: 30-day notice first).','Collect the certificate.'],t:'Same day – 30 days',f:'Small fee (varies by state)',v:'Lifetime'},
 {id:'pan',n:'PAN card',h:'पैन कार्ड',what:'Tax ID needed for bank accounts, salary, property and large transactions.',docs:['Aadhaar card (for instant e-PAN)','Photo and signature (for physical card)','Proof of date of birth and address'],on:['Instant e-PAN: free on the Income Tax e-filing website using Aadhaar OTP.','Physical card: apply on Protean (NSDL) or UTIITSL website with Form 49A.','Pay the fee and complete e-KYC or send documents.','e-PAN arrives by email; the card arrives by post.'],off:['Visit a PAN centre / UTIITSL or Protean facilitation centre.','Fill Form 49A and attach documents.','Pay the fee and get an acknowledgement number.','The card is delivered by post.'],t:'Instant (e-PAN) – 15 days',f:'e-PAN free; card about ₹107',v:'Lifetime'},
 {id:'ration',n:'Ration card',h:'राशन कार्ड',what:'For subsidised food grains under the National Food Security Act; also used as address proof.',docs:['Aadhaar of all family members','Address proof','Income certificate','Photo of the head of family (usually the eldest woman)'],on:['Open your state food & civil supplies portal.','Fill family details and upload documents.','Submit and note the application number.','Card is issued after field verification.'],off:['Visit the food supply office or CSC.','Submit the form with documents.','Verification by the supply inspector.','Collect the card. With One Nation One Ration Card you can take ration anywhere in India.'],t:'15–30 days',f:'Free – small fee',v:'Until changed; keep Aadhaar seeded'}
];
const STATES={'Andhra Pradesh':'https://vswsonline.ap.gov.in','Bihar':'https://serviceonline.bihar.gov.in','Delhi':'https://edistrict.delhigovt.nic.in','Gujarat':'https://www.digitalgujarat.gov.in','Haryana':'https://saralharyana.gov.in','Karnataka':'https://sevasindhu.karnataka.gov.in','Kerala':'https://edistrict.kerala.gov.in','Madhya Pradesh':'https://mpedistrict.gov.in','Maharashtra':'https://aaplesarkar.mahaonline.gov.in','Odisha':'https://edistrict.odisha.gov.in','Punjab':'https://connect.punjab.gov.in','Rajasthan':'https://emitra.rajasthan.gov.in','Tamil Nadu':'https://tnesevai.tn.gov.in','Telangana':'https://ts.meeseva.telangana.gov.in','Uttar Pradesh':'https://edistrict.up.gov.in','Uttarakhand':'https://edistrict.uk.gov.in','West Bengal':'https://edistrict.wb.gov.in'};
let cur=store.get('cert','income'),tab='on',st=store.get('state','Uttar Pradesh');if(!STATES[st])st='Uttar Pradesh';
const renderCert=()=>{
 $('#certCards').innerHTML=CERTS.map(c=>`<button type="button" data-id="${c.id}" aria-pressed="${c.id==cur}"><span><b>${esc(c.n)}</b><small>${esc(c.h)}</small></span>${NM.icon('arrow')}</button>`).join('');
 const c=CERTS.find(x=>x.id==cur)||CERTS[0],u=STATES[st];
 $('#certOut').innerHTML=`<div class="chead"><div><h3>${esc(c.n)}</h3><span class="hi">${esc(c.h)}</span></div>
  <div class="seg" role="tablist" aria-label="How to apply"><button type="button" role="tab" data-t="on" aria-selected="${tab=='on'}">Apply online</button><button type="button" role="tab" data-t="off" aria-selected="${tab=='off'}">At the office</button></div></div>
 <p style="margin-top:12px">${esc(c.what)}</p>
 <div class="stats"><div><b>Usually takes</b><span>${esc(c.t)}</span></div><div><b>Fee</b><span>${esc(c.f)}</span></div><div><b>Valid for</b><span>${esc(c.v)}</span></div></div>
 <h3>Keep these ready</h3><ul class="ticks">${c.docs.map(d=>`<li>${esc(d)}</li>`).join('')}</ul>
 <h3>${tab=='on'?'Steps to apply online':'Steps at the tehsil or CSC'}</h3><ol class="steps">${c[tab].map(d=>`<li>${esc(d)}</li>`).join('')}</ol>
 ${tab=='on'?`<div class="row" style="align-items:end;gap:12px"><div style="flex:1 1 200px"><label for="stateSel">Your state</label><select id="stateSel">${Object.keys(STATES).map(s=>`<option ${s==st?'selected':''}>${esc(s)}</option>`).join('')}</select></div>
  <a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Open ${esc(st)} portal ${NM.icon('arrow')}</a></div>`:
  `<a class="btn o" href="https://locator.csccloud.in" target="_blank" rel="noopener">${NM.icon('pin')}Find my nearest CSC</a>`}
 <div class="note">${NM.icon('info')}<span>Never pay an agent extra. If an officer asks for a bribe or delays without reason, complain on your state grievance portal or CPGRAMS (pgportal.gov.in).</span></div>`};
$('#certCards').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b){cur=b.dataset.id;store.set('cert',cur);renderCert();if(innerWidth<980)$('#certOut').scrollIntoView({block:'start'})}});
$('#certOut').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;renderCert()}});
$('#certOut').addEventListener('change',e=>{if(e.target.id=='stateSel'){st=e.target.value;store.set('state',st);renderCert()}});
renderCert();

}
/* ---------- document drafter ---------- */
if($('#tplSel')){
const today=()=>{const d=new Date();return d.toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})};
const V=(v,k,ph)=>v[k]&&v[k].trim()?v[k].trim():'__________';
const dep=v=>`I, ${V(v,'name')}, ${V(v,'rel')} ${V(v,'parent')}, aged about ${V(v,'age')} years, resident of ${V(v,'addr')}, do hereby solemnly affirm and declare as under:`;
const verif=v=>`\n\nDEPONENT\n\nVERIFICATION\nVerified at ${V(v,'place')} on this ${today()} that the contents of the above affidavit are true and correct to the best of my knowledge and belief, and nothing material has been concealed therefrom.\n\nDEPONENT`;
const P=[['name','Full name'],['rel','Relation (S/o, D/o, W/o)','S/o'],['parent','Father\'s / husband\'s name'],['age','Age'],['addr','Full address'],['place','Place of signing']];
const TPL=[
 {id:'gen',n:'General affidavit',note:'For any self-declaration. Usually on low-value stamp paper, attested by a notary.',f:[...P,['facts','Statements (one per line)','area']],
  out:v=>`AFFIDAVIT\n\n${dep(v)}\n\n${(v.facts||'__________').split('\n').filter(Boolean).map((l,i)=>`${i+1}. ${l.trim()}`).join('\n')}\n${(v.facts||'').split('\n').filter(Boolean).length+1}. That the above statements are true and correct to the best of my knowledge and belief.${verif(v)}`},
 {id:'name',n:'Name change affidavit',note:'After notarizing, publish the change in two newspapers; for official records, also in the Gazette.',f:[...P,['old','Old name'],['newn','New name'],['why','Reason','e.g. after marriage / spelling correction']],
  out:v=>`AFFIDAVIT FOR CHANGE OF NAME\n\n${dep(v)}\n\n1. That my old name was ${V(v,'old')}.\n2. That I have changed my name to ${V(v,'newn')} ${v.why?'('+v.why.trim()+')':''}.\n3. That henceforth I shall be known by my new name ${V(v,'newn')} for all purposes.\n4. That both names, ${V(v,'old')} and ${V(v,'newn')}, belong to one and the same person, that is, me.\n5. That this affidavit is made to be produced before the concerned authorities.${verif(v)}`},
 {id:'addr',n:'Address proof affidavit',note:'Used when you lack other address proof; some offices may still ask for documents.',f:[...P,['since','Living at this address since (year)']],
  out:v=>`AFFIDAVIT FOR PROOF OF RESIDENCE\n\n${dep(v)}\n\n1. That I am a citizen of India.\n2. That I have been residing at the above address continuously since ${V(v,'since')}.\n3. That this affidavit is made to serve as proof of my residential address before the concerned authority.\n4. That the above statements are true and correct.${verif(v)}`},
 {id:'gap',n:'Education gap affidavit',note:'Often asked by colleges when there is a break in studies.',f:[...P,['from','Gap from (year)'],['to','Gap to (year)'],['why','Reason for gap']],
  out:v=>`AFFIDAVIT FOR GAP IN EDUCATION\n\n${dep(v)}\n\n1. That there was a gap in my studies from ${V(v,'from')} to ${V(v,'to')}.\n2. That the reason for the gap was ${V(v,'why')}.\n3. That during this period I was not involved in any criminal or unlawful activity and was not admitted to any other institution.\n4. That this affidavit is made for submission to the concerned educational institution.${verif(v)}`},
 {id:'lost',n:'Lost document affidavit',note:'Lodge a lost report with the police first (many states allow it online) and quote its number.',f:[...P,['doc','Lost document (e.g. marksheet, RC)'],['docno','Document number'],['when','Date and place of loss'],['report','Police lost report no. (if any)']],
  out:v=>`AFFIDAVIT FOR LOSS OF DOCUMENT\n\n${dep(v)}\n\n1. That I was the holder of ${V(v,'doc')} bearing No. ${V(v,'docno')}.\n2. That the said document was lost on/at ${V(v,'when')} and could not be traced despite best efforts.\n3. That a report of the loss has been lodged with the police vide report No. ${V(v,'report')}.\n4. That I have not pledged or transferred the said document to anyone, and if found I shall return the duplicate to the issuing authority.\n5. That this affidavit is made for obtaining a duplicate document.${verif(v)}`},
 {id:'rent',n:'Rent agreement (11 months)',note:'Print on stamp paper of the value your state requires; signed by both parties and two witnesses, then notarized.',f:[['owner','Owner (licensor) name'],['oaddr','Owner address'],['tenant','Tenant (licensee) name'],['taddr','Tenant permanent address'],['prop','Rented property address'],['rent','Monthly rent (₹)'],['dep','Security deposit (₹)'],['start','Start date'],['notice','Notice period (months)','1'],['place','City']],
  out:v=>`RENT AGREEMENT\n\nThis Rent Agreement is made at ${V(v,'place')} on ${today()} between ${V(v,'owner')}, residing at ${V(v,'oaddr')} (hereinafter the "OWNER"), and ${V(v,'tenant')}, permanently residing at ${V(v,'taddr')} (hereinafter the "TENANT").\n\nThe Owner agrees to let the premises at ${V(v,'prop')} to the Tenant on the following terms:\n\n1. TERM: 11 (eleven) months starting from ${V(v,'start')}, renewable by mutual consent.\n2. RENT: ₹${V(v,'rent')} per month, payable on or before the 5th day of each month.\n3. SECURITY DEPOSIT: ₹${V(v,'dep')}, interest-free, refundable at the end of the tenancy after deducting any dues or damage.\n4. The Tenant shall pay electricity and water charges as per actual consumption.\n5. The Tenant shall use the premises for residential purposes only and shall not sub-let it.\n6. The Tenant shall keep the premises in good condition and make no structural changes without written consent.\n7. Either party may end this agreement by giving ${V(v,'notice')} month(s) written notice.\n8. The Owner may inspect the premises at a reasonable time with prior notice.\n\nIN WITNESS WHEREOF the parties have signed this agreement on the date above.\n\nOWNER                                   TENANT\n\nWITNESS 1: ____________          WITNESS 2: ____________`}
];
const tplSel=$('#tplSel');tplSel.innerHTML=TPL.map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('');
let draft=store.get('draft',{});
const curTpl=()=>TPL.find(t=>t.id==tplSel.value)||TPL[0];
const renderForm=()=>{const t=curTpl();$('#tplNote').textContent=t.note;
 $('#tplForm').innerHTML=t.f.map(([k,l,x])=>`<label for="f_${k}">${esc(l)}</label>`+(x=='area'?`<textarea id="f_${k}" data-k="${k}" placeholder="One statement per line"></textarea>`:`<input id="f_${k}" data-k="${k}" ${x?`placeholder="${esc(x)}"`:''}>`)).join('');
 for(const el of $('#tplForm').querySelectorAll('[data-k]'))el.value=draft[el.dataset.k]||'';renderDoc()};
const renderDoc=()=>{$('#docOut').textContent=curTpl().out(draft)};
tplSel.value=store.get('tpl','gen');tplSel.onchange=()=>{store.set('tpl',tplSel.value);renderForm()};
$('#tplForm').addEventListener('input',e=>{const k=e.target.dataset.k;if(k){draft[k]=e.target.value;store.set('draft',draft);renderDoc()}});
renderForm();
$('#copyDoc').onclick=async()=>{try{await navigator.clipboard.writeText($('#docOut').textContent);toast('Draft copied')}catch(e){toast('Copy blocked: select the text and copy it')}};
$('#printDoc').onclick=()=>{document.body.classList.add('printing');try{window.print()}catch(e){toast('Printing is blocked here; open the hosted site to print')}setTimeout(()=>document.body.classList.remove('printing'),500)};

}
/* ---------- stamp duty ----------
   Rules for each state come from the NyayMitra API (officials keep them up to date),
   with duty-rules.json as the saved copy if the API cannot be reached. */
if($('#dState')){
const dState=$('#dState'),OTHER='__other';
const pos=id=>Math.max(0,+$('#'+id).value||0);
const day=d=>new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const link=(u,l)=>u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l||u.replace(/^https:\/\/(www\.)?/,'').split('/')[0])}</a>`:'';
let RULES=[];
const toSnake=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k.replace(/[A-Z]/g,c=>'_'+c.toLowerCase()),v]));
/* work out the duty for one rule; returns {duty, B, how} or {out:'months'|'rent', limit} */
function duty(r,rent,m,dp){
 const total=rent*m,years=m/12,aar=m>12?total/years:total;
 if(r.max_months&&m>r.max_months)return{out:'months',limit:r.max_months};
 if(r.kind=='slab'){
  const sl=(r.slabs||[]).find(s=>aar<=s.up_to_aar);if(!sl)return{out:'rent',limit:Math.max(...r.slabs.map(s=>s.up_to_aar))};
  const t=sl.by_months.find(([mm])=>m<=mm);if(!t)return{out:'months',limit:sl.by_months[sl.by_months.length-1][0]};
  return{duty:t[1],how:`${tr('du_fixed','Fixed amount')}: ${inr(t[1])} (${tr('du_b1','Average annual rent')} ${inr(aar)}, ${m} ${tr('du_mo','months')})`}}
 const B={annual:aar,total,total_dep:total+dp,mh:total+dp*0.10*years}[r.base]??aar;
 let d=B*r.rate/100;const raw=d;
 if(r.min_duty!=null)d=Math.max(d,r.min_duty);if(r.max_duty!=null)d=Math.min(d,r.max_duty);
 const what={annual:`${tr('du_b1','Average annual rent')} ${inr(aar)}`,total:`${tr('du_b2','Total rent for the term')} ${inr(total)}`,total_dep:`${tr('du_b2','Total rent for the term')} ${inr(total)} + ${tr('du_dep','Security deposit (₹)').replace(/\s*\(₹\)/,'')} ${inr(dp)}`,mh:`${inr(total)} + 10% × ${inr(dp)} × ${+years.toFixed(2)}`}[r.base];
 return{duty:Math.ceil(d),how:`${r.rate}% × ${inr(B)} (${what})${d!==raw?` → ${r.max_duty!=null&&d===r.max_duty?'max':'min'} ${inr(d)}`:''}`}}
const calc=()=>{
 const rent=pos('dRent'),m=Math.max(1,Math.round(pos('dMonths'))||1),dp=pos('dDep');
 const other=dState.value==OTHER;for(const e of document.querySelectorAll('[data-custom]'))e.hidden=!other;
 const r=other?{kind:'percent',rate:pos('dRate'),base:$('#dBase').value}:RULES.find(x=>x.state==dState.value);
 if(!r){$('#dOut').textContent='—';return}
 const x=duty(r,rent,m,dp);
 if(x.out){$('#dOut').textContent='—';$('#dFormula').innerHTML=`<span class="warn">${esc(x.out=='months'?tr('du_out_m','Our rule for this state covers agreements up to {n} months. For a longer term, check the official site.').replace('{n}',x.limit):tr('du_out_r','Our rule for this state covers average annual rent up to {n}. For higher rent, check the official site.').replace('{n}',inr(x.limit)))}</span>`}
 else{$('#dOut').textContent=inr(x.duty);$('#dFormula').textContent=x.how}
 $('#dRule').innerHTML=other?'':`<p>${esc(r.note)}</p>`;
 $('#dLink').innerHTML=other?'':[r.official_url&&`${tr('du_off','Official site')}: ${link(r.official_url)}`,r.source_url&&`${tr('du_src','Source')}: ${link(r.source_url)}`,`${tr('du_checked','Checked')} ${esc(day(r.checked))}`].filter(Boolean).join(' · ')};
function fill(list,saved){
 RULES=list;const keep=dState.value||store.get('dutyState','');
 dState.innerHTML=list.map(r=>`<option value="${esc(r.state)}">${esc(r.state)}</option>`).join('')+`<option value="${OTHER}">${esc(tr('du_other','Other state (enter the rate)'))}</option>`;
 if([...dState.options].some(o=>o.value==keep))dState.value=keep;
 if(saved)$('#dRule').insertAdjacentHTML('beforebegin',`<p class="small" id="dSaved">${esc(tr('du_offline','Could not load the latest rates, so this shows the saved copy.'))}</p>`);
 calc()}
dState.onchange=()=>{store.set('dutyState',dState.value);calc()};
for(const id of ['dRent','dMonths','dDep','dRate','dBase'])$('#'+id).addEventListener('input',calc);
NM.api('GET','/duty-rules').then(l=>{if(!l.length)throw 0;fill(l.map(toSnake))}).catch(()=>fetch('duty-rules.json').then(r=>r.json()).then(l=>fill(l,true)).catch(()=>fill([],true)));
}
/* ---------- e-stamp check ---------- */
if($('#vNum')){
const vNum=$('#vNum');
vNum.addEventListener('input',()=>{const v=vNum.value.toUpperCase().replace(/\s+/g,'');const o=$('#vStatus');
 if(!v){o.innerHTML='';return}
 const ok=/^IN-[A-Z]{2}\d{10,16}[A-Z]?$/.test(v);
 o.innerHTML=ok?`<div class="status ok">The format looks like an e-stamp number (state code ${esc(v.slice(3,5))}). Now verify it on the official site below.</div>`:`<div class="status bad">This does not match the usual e-stamp format (IN- + 2-letter state code + digits). Check for typing mistakes, or be careful.</div>`});
const FLAGS=['Bought from someone who is not a licensed vendor, bank or SHCIL centre','No certificate number, QR code or barcode on the e-stamp','Certificate number not found on shcilestamp.com, or details do not match','Stamp value is wrong for this document in your state','Purchase date is after the date written in the agreement','Vendor name, licence number or seal missing (physical paper)','Printing is blurred, colours faded, or paper feels like ordinary paper','Seller is offering old-dated stamp paper "as a favour"'];
$('#flags').innerHTML=FLAGS.map((f,i)=>`<label class="flag" for="fl${i}"><input type="checkbox" id="fl${i}"><span>${esc(f)}</span></label>`).join('');
$('#flags').addEventListener('change',()=>{const n=$('#flags').querySelectorAll('input:checked').length;
 flagMeter(n)});
function flagMeter(n){const lv=n==0?[tr('fl_0','No warning signs ticked'),'var(--g)',8]:n==1?[tr('fl_1','Be careful: verify before you sign'),'#d99a14',45]:[tr('fl_2','High risk: do not use this paper'),'var(--red)',Math.min(100,45+n*14)];
 $('#flagOut').innerHTML=`<div style="margin:16px 0 6px;display:flex;justify-content:space-between;font-weight:600;font-size:15px"><span>${lv[0]}</span><span class="small">${n} of ${FLAGS.length}</span></div><div class="meter"><i style="width:${lv[2]}%;background:${lv[1]}"></i></div>${n>=2?'<p class="small">Verify at the sub-registrar office and report suspected fakes to the police.</p>':''}`}
flagMeter(0);

}
/* ---------- nearby & directory ---------- */
if($('#city')){
const city=$('#city');city.value=store.get('city','');
const Q=[[tr('mp_not','Notary near me'),'notary public'],[tr('mp_ven','Stamp vendor'),'stamp vendor'],[tr('mp_est','e-Stamp centre'),'e-stamp centre'],[tr('mp_csc','CSC centre'),'common service centre']];
const renderMap=()=>{const c=city.value.trim();store.set('city',c);
 $('#mapBtns').innerHTML=Q.map(([l,q])=>`<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q+' '+(c||'near me'))}">${NM.icon('pin')}${esc(l)}</a>`).join('')};
city.addEventListener('input',renderMap);renderMap();
const EX={ex:true,shop:'Shree Ganesh Stamp Vendor',ptype:'Licensed stamp vendor',area:'Near Collectorate',city:'Your city'};
let PARTNERS=[];
const renderDir=()=>{const q=$('#dirQ').value.toLowerCase();const list=[...PARTNERS,EX].filter(s=>[s.shop,s.name,s.area,s.city,s.ptype,s.stamps].join(' ').toLowerCase().includes(q));
 $('#dir').innerHTML=list.length?list.map(s=>`<div class="shop"><div class="t">${esc(s.ptype)}${s.open===false?' · Closed now':''}</div><h3>${esc(s.shop||s.name)}</h3><div>${esc(s.area||'')}${s.area?', ':''}${esc(s.city||'')}</div>${s.timings?`<div class="small">${esc(s.timings)}</div>`:''}${s.stamps?`<div class="small">Stamps: ${esc(s.stamps)}</div>`:''}${s.showPhone?`<div>Phone: ${esc(s.mobile)}</div>`:''}${s.lic?`<div class="small">Licence: ${esc(s.lic)} · Approved by NyayMitra</div>`:''}${s.ex?'<div class="small">Example listing. Real partners appear here after approval.</div>':''}</div>`).join(''):'<p class="small">No listings match.</p>'};
$('#dirQ').addEventListener('input',renderDir);
renderDir();
NM.partners().then(l=>{PARTNERS=l;renderDir()}).catch(()=>{$('#dir').insertAdjacentHTML('beforebegin','<p class="small" id="dirErr">Could not load the partner list right now. Showing the example only.</p>')});

}
/* ---------- help ---------- */
if($('#helpGrid')){
const HELP=[['15100','Free legal aid (NALSA)','Free lawyer and advice through Legal Services Authorities.','https://nalsa.gov.in'],['112','Emergency','Police, fire and ambulance anywhere in India.',''],['1930','Cyber fraud','Report online money fraud fast; also cybercrime.gov.in.','https://cybercrime.gov.in'],['1915','Consumer helpline','Complaints about products and services; then e-Daakhil.','https://edaakhil.nic.in'],['181','Women helpline','Support for women facing violence or harassment.',''],['1098','Childline','Help for children in need of care and protection.',''],['Tele-Law','Free advice by video','Talk to a panel lawyer from your nearest CSC.','https://www.tele-law.in'],['RTI','Right to Information','File RTI to central ministries online for ₹10.','https://rtionline.gov.in'],['eCourts','Case status','Check your court case status and orders.','https://services.ecourts.gov.in']];
$('#helpGrid').innerHTML=HELP.map(([n,t,d,u])=>`<div class="${n=='112'?'sos':''}"><div class="num">${esc(n)}</div><b>${esc(t)}</b><p class="small" style="margin:4px 0">${esc(d)}</p><div class="hact">${/^\d+$/.test(n)?`<a class="btn${n=='112'?' w':''}" href="tel:${n}">${NM.icon('phone')}${tr('call_now','Call')} ${n}</a>`:''}${u?`<a class="hlink" href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/https:\/\/(www\.)?/,''))}</a>`:''}</div></div>`).join('');
}
if(L)L.apply();
if(location.hash=='#ask')openChat();
}
