import React, { useEffect, useRef, useState } from 'react';
import { Canvas, Rect, Textbox } from 'fabric';
import { QRCodeSVG } from 'qrcode.react';
import { api, getToken } from './api';

const blank = { title: 'My business card', fullName: '', jobTitle: '', company: '', email: '', phone: '', website: '', tagline: '', template: 'modern', primaryColor: '#6d5dfc', backgroundColor: '#ffffff' };
const templatesFallback = [
  { id:'modern', name:'Modern Minimal', primaryColor:'#6d5dfc', backgroundColor:'#ffffff' },
  { id:'midnight', name:'Midnight', primaryColor:'#f6c85f', backgroundColor:'#172033' },
  { id:'nature', name:'Fresh & Natural', primaryColor:'#16856b', backgroundColor:'#f3fbf7' },
  { id:'coral', name:'Creative Coral', primaryColor:'#f06464', backgroundColor:'#fff8f4' }
];
export default function App() {
  const [user,setUser] = useState(null), [authMode,setAuthMode] = useState('login');
  const [authForm,setAuthForm] = useState({name:'',email:'',password:''});
  const [cards,setCards] = useState([]), [templates,setTemplates] = useState(templatesFallback);
  const [form,setForm] = useState(blank), [selected,setSelected] = useState(null);
  const [notice,setNotice] = useState(''), [busy,setBusy] = useState(false);
  const canvasEl = useRef(null), canvasRef = useRef(null);

  async function loadData() {
    try { const [c,t] = await Promise.all([api('/cards'),api('/templates')]); setCards(c); setTemplates(t); }
    catch(e) { setNotice(e.message); }
  }
  useEffect(() => {
    if (getToken()) api('/auth/me').then(r=>{setUser(r.user);}).catch(()=>localStorage.removeItem('bcg_token'));
  },[]);
  useEffect(() => { if(user) loadData(); },[user]);
  useEffect(() => {
    if (!canvasEl.current) return;
    const canvas = new Canvas(canvasEl.current, { width: 620, height: 350, backgroundColor: form.backgroundColor, selection: true });
    canvasRef.current = canvas;
    const dark = ['#172033','#26334a'].includes(form.backgroundColor.toLowerCase());
    canvas.add(new Rect({ left:0, top:0, width:620, height:350, fill:form.backgroundColor, selectable:false, evented:false }));
    canvas.add(new Rect({ left:0, top:0, width:16, height:350, fill:form.primaryColor, selectable:false, evented:false }));
    canvas.add(new Textbox(form.fullName || 'Your Name', { left:55, top:78, width:510, fontSize:32, fontWeight:'bold', fill:dark?'#ffffff':'#182033', fontFamily:'Arial' }));
    canvas.add(new Textbox([form.jobTitle,form.company].filter(Boolean).join('  •  ') || 'Your role  •  Company', { left:57, top:130, width:500, fontSize:17, fill:form.primaryColor, fontFamily:'Arial' }));
    const details=[form.email,form.phone,form.website].filter(Boolean).join('     |     ') || 'email@example.com  |  +1 234 567 890';
    canvas.add(new Textbox(details, { left:57, top:235, width:520, fontSize:14, fill:dark?'#e7eaf2':'#596174', fontFamily:'Arial' }));
    if(form.tagline) canvas.add(new Textbox(form.tagline,{left:57,top:180,width:500,fontSize:15,fill:dark?'#e7eaf2':'#596174'}));
    return () => { canvas.dispose(); canvasRef.current=null; };
  },[form]);
  async function submitAuth(e) {
    e.preventDefault(); setBusy(true); setNotice('');
    try {
      const endpoint=authMode==='login'?'/auth/login':'/auth/register';
      const data=await api(endpoint,{method:'POST',body:JSON.stringify(authForm)});
      localStorage.setItem('bcg_token',data.token); setUser(data.user); setNotice('Welcome to Cardly!');
    } catch(e){setNotice(e.message);} finally{setBusy(false);}
  }
  function logout(){localStorage.removeItem('bcg_token');setUser(null);setCards([]);setSelected(null);setForm(blank);}
  function chooseCard(card){setSelected(card._id);setForm({...blank,...card});}
  function newCard(){setSelected(null);setForm(blank);}
  async function saveCard(){
    if(!form.fullName.trim()){setNotice('Please enter your name first.');return;}
    setBusy(true);setNotice('');
    try{
      const data=await api(selected?`/cards/${selected}`:'/cards',{method:selected?'PUT':'POST',body:JSON.stringify(form)});
      setSelected(data._id);setForm({...blank,...data}); await loadData(); setNotice('Your business card has been saved.');
    }catch(e){setNotice(e.message);}finally{setBusy(false);}
  }
  async function deleteCard(){
    if(!selected || !confirm('Delete this business card?'))return;
    try{await api(`/cards/${selected}`,{method:'DELETE'});newCard();await loadData();setNotice('Card deleted.');}catch(e){setNotice(e.message);}
  }
  function downloadPNG(){
    const canvas=canvasRef.current;if(!canvas)return;
    const url=canvas.toDataURL({format:'png',multiplier:2});
    const a=document.createElement('a');a.href=url;a.download='business-card.png';a.click();
  }
  function update(k,v){setForm(old=>({...old,[k]:v}));}
  if(!user) return <main className="auth-wrap"><section className="auth-card"><div className="brand"><span className="brand-mark">C</span><span>cardly</span></div><p className="eyebrow">YOUR IDENTITY, BEAUTIFULLY DESIGNED</p><h1>{authMode==='login'?'Welcome back':'Create your account'}</h1><p className="muted">Design and share a professional digital business card.</p><form onSubmit={submitAuth} className="auth-form">
    {authMode==='register'&&<label>Full name<input required value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})} placeholder="Your name"/></label>}
    <label>Email address<input type="email" required value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})} placeholder="you@example.com"/></label>
    <label>Password<input type="password" minLength="8" required value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="At least 8 characters"/></label>
    <button className="primary full" disabled={busy}>{busy?'Please wait…':authMode==='login'?'Log in':'Create account'}</button></form>
    <p className="switch">{authMode==='login'?"New to Cardly?":"Already have an account?"} <button className="link" onClick={()=>setAuthMode(authMode==='login'?'register':'login')}>{authMode==='login'?'Sign up':'Log in'}</button></p>
    {notice&&<p className="notice">{notice}</p>}<p className="tiny">Demo starter • Email/password authentication</p></section></main>;

  const publicUrl=selected?`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/public/${form.slug}`:'';
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><span className="brand-mark">C</span><span>cardly</span></div><div className="side-label">WORKSPACE</div><button className="side-item active">▧ &nbsp; My business cards</button><div className="side-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="user-meta"><b>{user.name}</b><small>{user.role} account</small></div><button className="icon-btn" title="Log out" onClick={logout}>↗</button></div></aside>
  <main className="main"><header className="topbar"><div><p className="eyebrow">DESIGN STUDIO</p><h1>Business cards</h1></div><button className="primary" onClick={newCard}>＋ New card</button></header>
  {notice&&<div className="notice-bar">{notice}<button onClick={()=>setNotice('')}>×</button></div>}
  <div className="workspace"><section className="editor-panel"><div className="section-head"><div><h2>{selected?'Edit your card':'Create your card'}</h2><p className="muted">Add your details and make it yours.</p></div><span className="step-pill">EDITOR</span></div>
    <div className="field-grid"><label>Card name<input value={form.title} onChange={e=>update('title',e.target.value)}/></label><label>Full name *<input value={form.fullName} onChange={e=>update('fullName',e.target.value)} placeholder="Alex Morgan"/></label><label>Job title<input value={form.jobTitle} onChange={e=>update('jobTitle',e.target.value)} placeholder="Product Designer"/></label><label>Company<input value={form.company} onChange={e=>update('company',e.target.value)} placeholder="Studio North"/></label><label>Email<input value={form.email} onChange={e=>update('email',e.target.value)} placeholder="alex@company.com"/></label><label>Phone<input value={form.phone} onChange={e=>update('phone',e.target.value)} placeholder="+91 98765 43210"/></label><label className="wide">Website / LinkedIn URL<input value={form.website} onChange={e=>update('website',e.target.value)} placeholder="https://yourwebsite.com"/></label><label className="wide">Tagline<input value={form.tagline} onChange={e=>update('tagline',e.target.value)} placeholder="Building thoughtful digital experiences"/></label></div>
    <div className="subhead"><h3>Choose a template</h3></div><div className="templates">{templates.map(t=><button key={t.id} className={`template ${form.template===t.id?'chosen':''}`} onClick={()=>setForm(f=>({...f,template:t.id,primaryColor:t.primaryColor,backgroundColor:t.backgroundColor}))}><span className="swatches"><i style={{background:t.backgroundColor}}/><i style={{background:t.primaryColor}}/></span><b>{t.name}</b></button>)}</div>
    <div className="colors"><label>Accent color<input type="color" value={form.primaryColor} onChange={e=>update('primaryColor',e.target.value)}/></label><label>Background<input type="color" value={form.backgroundColor} onChange={e=>update('backgroundColor',e.target.value)}/></label></div>
    <div className="actions"><button className="primary" onClick={saveCard} disabled={busy}>{busy?'Saving…':'Save business card'}</button>{selected&&<button className="danger" onClick={deleteCard}>Delete</button>}</div>
  </section>
  <section className="preview-panel"><div className="section-head"><div><h2>Live preview</h2><p className="muted">Your design updates as you type.</p></div><span className="step-pill">PREVIEW</span></div><div className="canvas-wrap"><canvas ref={canvasEl}/></div><div className="preview-actions"><button className="secondary" onClick={downloadPNG}>↓ Download PNG</button>{selected&&<button className="secondary" onClick={()=>navigator.clipboard.writeText(publicUrl).then(()=>setNotice('Public link copied.'))}>Copy public link</button>}</div>
    {selected&&<div className="qr-box"><div><b>Share your card</b><p className="muted">Scan this QR code to open the public card link.</p></div><QRCodeSVG value={publicUrl} size={94} level="M"/><small className="url">{publicUrl}</small></div>}
    <div className="saved"><div className="section-head"><h3>Saved cards <span className="count">{cards.length}</span></h3></div>{cards.length===0?<p className="muted empty">Your saved cards will appear here.</p>:cards.map(c=><button key={c._id} className={`saved-card ${selected===c._id?'selected':''}`} onClick={()=>chooseCard(c)}><span className="saved-dot" style={{background:c.primaryColor}}/><span><b>{c.fullName}</b><small>{c.jobTitle||c.company||'Business card'}</small></span><span className="arrow">→</span></button>)}</div>
  </section></div><footer>Cardly Studio <span>•</span> Internship project demo</footer></main></div>;
}
