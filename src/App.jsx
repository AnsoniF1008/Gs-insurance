import { useState, useEffect, useRef, useMemo } from "react";

// ── Tokens ────────────────────────────────────────────────────────────────────
const C = {
  blue:    "#2D518D",
  blueLt:  "#3a65a8",
  teal:    "#60ADBF",
  tealLt:  "#80c8d8",
  lime:    "#DDF4A8",
  white:   "#ffffff",
  offWhite:"#f4f8fc",
  light:   "#e8f2f8",
  muted:   "#6b7f9a",
  dark:    "#1a2f52",
  border:  "rgba(45,81,141,0.12)",
};

const AGENT_PHOTO = "/agent-photo.png";

const DEFAULT_MEDIA = {
  heroVideo: "https://videos.pexels.com/video-files/3129671/3129671-uhd_2560_1440_25fps.mp4",
  aboutVideo: "https://videos.pexels.com/video-files/6192257/6192257-uhd_2560_1440_25fps.mp4",
  gallery: [
    { id:1, url:"https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80", caption:"Asesoría personalizada" },
    { id:2, url:"https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&q=80", caption:"Tu bienestar, nuestra misión" },
    { id:3, url:"https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&q=80", caption:"Planes a tu medida" },
  ],
};

const DATA_STORAGE_KEY = "gs-insurance:data";
const MEDIA_STORAGE_KEY = "gs-insurance:media";
const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || "";

const loadStored = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
};

const saveStored = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or blocked storage errors.
  }
};

const normalizePhone = (value = "") => value.replace(/[^\d]/g, "");
const hasFirebaseLeadStore =
  !!import.meta.env.VITE_FIREBASE_API_KEY &&
  !!import.meta.env.VITE_FIREBASE_AUTH_DOMAIN &&
  !!import.meta.env.VITE_FIREBASE_PROJECT_ID;

const DEFAULT = {
  company:"GS Insurance Brokers Group LLC", agent:"Haydhielen Sarmiento",
  title:"CEO & Agente de Seguros de Salud y Vida", license:"2435528",
  phones:["407 867 9886","832 263 1444"], instagram:"@haydhieleninsurance",
  address:"1001 S Dairy Ashford Rd, Houston TX",
  contactEmail:"contacto@gsinsurancebrokers.com",
  waLink:"https://wa.me/14078679886",
  hero:{ headline:"Tu protección, nuestra misión", sub:"Asesoría ética y personalizada en seguros de salud y vida. Encontramos el plan perfecto para ti y tu familia." },
  about:{ bio:"Soy Haydhielen Sarmiento, CEO de GS Insurance Brokers Group LLC. Desde mis inicios me he comprometido con brindar asesoría transparente, cercana y profesional. Mi objetivo es que cada familia cuente con la protección que merece, con planes que se adapten a su realidad y presupuesto.", states:["Texas","Florida","Louisiana","Iowa"], since:"2021" },
  services:[
    { id:1,icon:"🏥",title:"Planes de Salud",         color:"#60ADBF",bg:"#eef8fb",items:["Planes Individuales y Familiares","Planes Grupales","Planes Medicare","Planes a Corto Plazo","Plan de Indemnización"] },
    { id:2,icon:"🦷",title:"Seguros Complementarios",  color:"#2D518D",bg:"#eef2f9",items:["Seguro Dental","Seguro de la Vista","Seguro por Cáncer","Seguro de Hospitalización","Protección de Gasto Máximo"] },
    { id:3,icon:"💙",title:"Seguros de Vida",          color:"#3a65a8",bg:"#eef4ff",items:["Seguro de Vida Temporal","Seguro de Vida Permanente","Seguro de Vida Entera","Seguro de Vida Universal","Seguro AD&D"] },
    { id:4,icon:"🕊️",title:"Seguros Funerarios",      color:"#7c6bb0",bg:"#f2f0fa",items:["Seguro de Gastos Finales","Seguro para Gastos Funerarios","Plan Funerario Prepagado"] },
    { id:5,icon:"📊",title:"Consultoría para Agencias",color:"#d97706",bg:"#fef7ee",items:["Revisión y Cumplimiento Normativo","Formación Ética","Optimización de Procesos","Estrategia de Crecimiento"] },
    { id:6,icon:"🎓",title:"Cursos Disponibles",       color:"#16a34a",bg:"#f0faf4",items:["Regulaciones y Buenas Prácticas","Ética y Publicidad Responsable","Derechos del Consumidor","Desarrollo Humano"] },
  ],
  reasons:[
    {icon:"🗺️",title:"Cobertura Multi-Estado",    desc:"Licencias activas en Texas, Florida, Louisiana e Iowa."},
    {icon:"⭐", title:"Trayectoria Sólida",         desc:"Desde 2021 acompañando familias con ética y profesionalismo."},
    {icon:"📚", title:"Asesoría Educativa",         desc:"Te explicamos cada beneficio para que decidas con confianza."},
    {icon:"🤝", title:"Enfoque Ético",              desc:"Transparencia y responsabilidad en cada recomendación."},
    {icon:"🌎", title:"Compromiso Comunitario",     desc:"Presente en ferias, consultorios y espacios populares."},
    {icon:"💊", title:"Amplia Oferta de Productos", desc:"ACA, Medicare, vida, funerarios, complementarios y más."},
  ],
  testimonials:[
    {name:"María González",    city:"Houston, TX", stars:5, text:"Haydhielen me ayudó a encontrar el plan perfecto para mi familia. Su asesoría fue clara, honesta y sin presiones. ¡100% recomendada!"},
    {name:"Carlos Hernández",  city:"Miami, FL",   stars:5, text:"Gracias a GS Insurance pude entender por fin mi cobertura de Medicare. Explican todo con paciencia y profesionalismo."},
    {name:"Ana Martínez",      city:"Austin, TX",  stars:5, text:"Excelente servicio. Me orientaron en la elección del seguro de vida para mis hijos. Siempre disponibles para cualquier duda."},
    {name:"Roberto Sánchez",   city:"Orlando, FL", stars:5, text:"Llevaba años sin seguro por no entender las opciones. Haydhielen lo hizo muy sencillo y encontramos algo dentro de mi presupuesto."},
  ],
  faq:[
    {q:"¿Qué tipos de seguros ofrecen?", a:"Ofrecemos planes de salud (ACA, Medicare, grupales), seguros de vida (temporal, permanente, entera), seguros complementarios (dental, visión, cáncer), seguros funerarios y más."},
    {q:"¿Necesito tener documentos especiales para aplicar?", a:"Depende del plan. Para planes ACA generalmente necesitas residencia en EE.UU. Para otros planes como indemnización o vida, los requisitos son mínimos. Te orientamos en cada caso."},
    {q:"¿Cuánto cuesta una asesoría?", a:"Nuestra asesoría es completamente gratuita. Trabajamos con las aseguradoras y no te cobramos nada por ayudarte a encontrar el mejor plan."},
    {q:"¿En qué estados tienen cobertura?", a:"Actualmente tenemos licencias activas en Texas, Florida, Louisiana e Iowa, lo que nos permite ofrecerte planes adaptados a las regulaciones de cada estado."},
    {q:"¿Puedo cambiar mi plan en cualquier momento?", a:"Existen períodos de inscripción abierta y períodos especiales por eventos de vida (matrimonio, nacimiento, pérdida de empleo). Te ayudamos a identificar cuándo y cómo puedes hacer cambios."},
    {q:"¿Qué hace diferente a GS Insurance de otras agencias?", a:"Nuestra asesoría es educativa y ética. No tomamos decisiones por el cliente: lo capacitamos para que decida con confianza. Además, ofrecemos acompañamiento durante todo el año, no solo al momento de la venta."},
  ],
  blog:[
    {id:1, tag:"Salud", date:"Marzo 2026", title:"¿Qué es el ACA y cómo te beneficia?", excerpt:"La Ley de Cuidado de Salud a Bajo Precio ofrece subsidios que muchas familias desconocen. Te explicamos cómo aprovecharlos al máximo.", color:"#eef8fb", tc:"#60ADBF"},
    {id:2, tag:"Vida",  date:"Feb 2026",  title:"5 razones para tener un seguro de vida ahora", excerpt:"Muchas personas creen que el seguro de vida es solo para mayores. La realidad es que contratarlo joven tiene grandes ventajas financieras.", color:"#eef4ff", tc:"#3a65a8"},
    {id:3, tag:"Medicare", date:"Ene 2026", title:"Guía completa de Medicare para latinos", excerpt:"Navegando Medicare puede ser confuso. Esta guía en español explica las partes A, B, C y D de manera sencilla y práctica.", color:"#f0faf4", tc:"#16a34a"},
    {id:4, tag:"Tips", date:"Dic 2025", title:"¿Cuándo usar tu seguro dental?", excerpt:"Muchos asegurados no utilizan todos los beneficios de su seguro dental. Aprende qué cubre y cómo maximizar tu cobertura.", color:"#fef7ee", tc:"#d97706"},
  ],
  comparePlans:[
    {name:"Plan Básico",     price:"Desde $0/mes", icon:"🌱", color:"#60ADBF", bg:"#eef8fb", features:["Cobertura ACA básica","Visitas al médico","Urgencias","Medicamentos esenciales","Servicio de telemedicina"], notIncluded:["Dental y Visión","Atención especializada sin referido","Cobertura fuera de red"]},
    {name:"Plan Familiar",   price:"Personalizado", icon:"🏠", color:"#2D518D", bg:"#eef2f9", features:["Todo lo del Plan Básico","Cobertura dental y visión","Pediatría incluida","Maternidad y parto","Salud mental"], notIncluded:["Seguro de vida incluido","Gastos funerarios"], highlight:true},
    {name:"Plan Premium",    price:"Personalizado", icon:"⭐", color:"#d97706", bg:"#fef7ee", features:["Todo lo del Plan Familiar","Seguro de vida temporal","Seguro complementario","Sin referidos a especialistas","Cobertura fuera de red"], notIncluded:[]},
  ],
};

// ── Hooks ─────────────────────────────────────────────────────────────────────
function useInView(t=0.12){
  const ref=useRef(null);const [vis,setVis]=useState(false);
  useEffect(()=>{const obs=new IntersectionObserver(([e])=>{if(e.isIntersecting){setVis(true);obs.disconnect();}},{threshold:t});if(ref.current)obs.observe(ref.current);return()=>obs.disconnect();},[t]);
  return [ref,vis];
}
function Reveal({children,delay=0,dir="up"}){
  const [ref,vis]=useInView();
  const tr={up:"translateY(32px)",left:"translateX(-36px)",right:"translateX(36px)"};
  return <div ref={ref} style={{opacity:vis?1:0,transform:vis?"none":tr[dir]||tr.up,transition:`opacity .65s ease ${delay}s,transform .65s ease ${delay}s`}}>{children}</div>;
}

// ── Logo ──────────────────────────────────────────────────────────────────────
function GSLogo({size=48,dark=false}){
  return(
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      <path d="M50 8 A42 42 0 1 1 9 55" stroke={dark?C.teal:C.blue} strokeWidth="7" fill="none" strokeLinecap="round"/>
      <line x1="9" y1="55" x2="28" y2="55" stroke={dark?C.teal:C.blue} strokeWidth="7" strokeLinecap="round"/>
      <path d="M50 28 C38 28 30 34 30 42 C30 50 40 52 50 54 C60 56 70 60 70 68 C70 76 62 80 50 80 C38 80 30 74 30 66" stroke={dark?C.blue:C.teal} strokeWidth="6" fill="none" strokeLinecap="round"/>
      <circle cx="50" cy="22" r="5" fill={dark?C.blue:C.teal}/>
    </svg>
  );
}

// ── Section Header helper ─────────────────────────────────────────────────────
function SHead({tag,title,sub,center=true}){
  return(
    <div style={{textAlign:center?"center":"left",marginBottom:52}}>
      <span style={{fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:11,fontWeight:700,letterSpacing:3,textTransform:"uppercase"}}>{tag}</span>
      <h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:"clamp(26px,4vw,44px)",fontWeight:800,marginTop:10,lineHeight:1.1}}>{title}</h2>
      <div style={{width:48,height:4,background:`linear-gradient(90deg,${C.blue},${C.teal})`,borderRadius:2,margin:center?"16px auto 0":"16px 0 0"}}/>
      {sub&&<p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:15,marginTop:14,maxWidth:520,margin:center?"14px auto 0":"14px 0 0"}}>{sub}</p>}
    </div>
  );
}

// ── Navbar ────────────────────────────────────────────────────────────────────
function Navbar({d,setPage}){
  const [sc,setSc]=useState(false);
  useEffect(()=>{const fn=()=>setSc(window.scrollY>60);window.addEventListener("scroll",fn);return()=>window.removeEventListener("scroll",fn);},[]);
  const links=[["Inicio","#inicio"],["Servicios","#servicios"],["Nosotros","#nosotros"],["Blog","#blog"],["Contacto","#contacto"]];
  return(
    <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:999,background:sc?"rgba(255,255,255,0.97)":"transparent",backdropFilter:sc?"blur(18px)":"none",borderBottom:sc?`1px solid ${C.border}`:"none",transition:"all .4s ease",padding:"0 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",height:70}}>
        <div style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer"}} onClick={()=>{setPage("site");window.scrollTo(0,0);}}>
          <GSLogo size={42}/>
          <div>
            <div style={{color:sc?C.blue:"#fff",fontFamily:"'Poppins',sans-serif",fontSize:16,fontWeight:800,lineHeight:1.1,transition:"color .3s"}}>GS Insurance</div>
            <div style={{color:sc?C.teal:C.tealLt,fontFamily:"'Dancing Script',cursive",fontSize:13,fontWeight:700,transition:"color .3s"}}>Brokers Group LLC</div>
          </div>
        </div>
        <div style={{display:"flex",gap:26,alignItems:"center"}}>
          {links.map(([l,h])=>(
            <a key={l} href={h} style={{color:sc?C.blue:"rgba(255,255,255,.88)",fontFamily:"'Poppins',sans-serif",fontSize:13,fontWeight:500,textDecoration:"none",transition:"color .2s"}}
              onMouseEnter={e=>e.target.style.color=C.teal} onMouseLeave={e=>e.target.style.color=sc?C.blue:"rgba(255,255,255,.88)"}>{l}</a>
          ))}
          <a href={d.waLink} target="_blank" rel="noopener noreferrer"
            style={{background:`linear-gradient(90deg,${C.blue},${C.blueLt})`,color:"#fff",padding:"9px 22px",borderRadius:30,fontSize:13,fontWeight:700,textDecoration:"none",fontFamily:"'Poppins',sans-serif",boxShadow:"0 4px 16px rgba(45,81,141,.3)",transition:"transform .2s"}}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="none"}
          >💬 Cotizar por WhatsApp</a>
        </div>
      </div>
    </nav>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────
function Hero({d,media}){
  return(
    <section id="inicio" style={{minHeight:"100vh",display:"flex",alignItems:"center",position:"relative",overflow:"hidden"}}>
      <style>{`
        @keyframes floatUp{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:none}}
        @keyframes pulse{0%,100%{opacity:.6}50%{opacity:1}}
        html{scroll-behavior:smooth}*{box-sizing:border-box;margin:0;padding:0}
        body{background:#f4f8fc}
        a:focus-visible,button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #60ADBF;outline-offset:2px;border-radius:8px}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:#e8f2f8}::-webkit-scrollbar-thumb{background:${C.blue};border-radius:3px}
      `}</style>
      <div style={{position:"absolute",inset:0,zIndex:0}}>
        <video autoPlay muted loop playsInline preload="metadata" poster={media.gallery[0]?.url} style={{width:"100%",height:"100%",objectFit:"cover"}} src={media.heroVideo}/>
        <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(20,45,90,.88) 0%,rgba(45,81,141,.74) 50%,rgba(10,30,70,.9) 100%)"}}/>
        <div style={{position:"absolute",inset:0,backgroundImage:`linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px)`,backgroundSize:"60px 60px"}}/>
      </div>
      <div style={{maxWidth:1200,margin:"0 auto",padding:"110px 5% 80px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:60,alignItems:"center",position:"relative",zIndex:2,width:"100%"}}>
        <div>
          <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(221,244,168,.15)",border:"1px solid rgba(221,244,168,.5)",borderRadius:30,padding:"6px 16px",marginBottom:28,animation:"floatUp .8s ease both"}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:C.lime,display:"inline-block",animation:"pulse 2s infinite"}}/>
            <span style={{color:C.lime,fontSize:11,fontFamily:"'Poppins',sans-serif",fontWeight:600,letterSpacing:2,textTransform:"uppercase"}}>Licencia # {d.license}</span>
          </div>
          <h1 style={{fontFamily:"'Poppins',sans-serif",fontSize:"clamp(34px,5vw,60px)",fontWeight:800,color:"#fff",lineHeight:1.1,marginBottom:10,animation:"floatUp .8s .1s ease both",opacity:0,animationFillMode:"forwards"}}>{d.hero.headline}</h1>
          <div style={{width:60,height:4,background:`linear-gradient(90deg,${C.lime},transparent)`,borderRadius:2,marginBottom:24,animation:"floatUp .8s .15s ease both",opacity:0,animationFillMode:"forwards"}}/>
          <p style={{fontFamily:"'Poppins',sans-serif",fontSize:17,color:"rgba(255,255,255,.85)",lineHeight:1.78,marginBottom:36,maxWidth:480,animation:"floatUp .8s .2s ease both",opacity:0,animationFillMode:"forwards"}}>{d.hero.sub}</p>
          <div style={{display:"flex",gap:14,flexWrap:"wrap",animation:"floatUp .8s .3s ease both",opacity:0,animationFillMode:"forwards"}}>
            <a href="#servicios" style={{background:"#fff",color:C.blue,padding:"14px 34px",borderRadius:40,fontFamily:"'Poppins',sans-serif",fontWeight:700,fontSize:15,textDecoration:"none",boxShadow:"0 8px 28px rgba(0,0,0,.2)",transition:"transform .2s"}}
              onMouseEnter={e=>e.currentTarget.style.transform="translateY(-3px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}
            >Ver Servicios</a>
            <a href={d.waLink} target="_blank" rel="noopener noreferrer" style={{background:"transparent",border:"2px solid rgba(255,255,255,.55)",color:"#fff",padding:"14px 34px",borderRadius:40,fontFamily:"'Poppins',sans-serif",fontWeight:600,fontSize:15,textDecoration:"none",transition:"all .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.12)";e.currentTarget.style.borderColor="#fff";}}
              onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor="rgba(255,255,255,.55)";}}
            >💬 Escríbenos</a>
          </div>
          <div style={{display:"flex",gap:24,marginTop:44,animation:"floatUp .8s .4s ease both",opacity:0,animationFillMode:"forwards"}}>
            {d.phones.map(p=>(
              <div key={p} style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{color:C.lime,fontSize:16}}>📞</span>
                <a href={`tel:+1${normalizePhone(p)}`} style={{color:"rgba(255,255,255,.9)",fontFamily:"'Poppins',sans-serif",fontSize:15,fontWeight:500,textDecoration:"none"}}>{p}</a>
              </div>
            ))}
          </div>
        </div>
        <div style={{animation:"floatUp .8s .5s ease both",opacity:0,animationFillMode:"forwards"}}>
          <div style={{background:"rgba(255,255,255,.97)",borderRadius:28,padding:"36px 32px",boxShadow:"0 24px 80px rgba(0,0,0,.25)",textAlign:"center",position:"relative"}}>
            <div style={{position:"absolute",top:-3,left:-3,right:-3,bottom:-3,borderRadius:31,background:`linear-gradient(135deg,${C.teal},${C.blue},${C.lime})`,zIndex:-1,opacity:.55}}/>
            <div style={{width:160,height:160,borderRadius:"50%",margin:"0 auto 20px",border:`4px solid ${C.teal}`,boxShadow:`0 0 0 6px rgba(96,173,191,.15),0 12px 40px rgba(45,81,141,.2)`,overflow:"hidden"}}>
              <img src={AGENT_PHOTO} alt="Haydhielen Sarmiento" decoding="async" style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center top",display:"block"}}/>
            </div>
            <h2 style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:24,fontWeight:800,marginBottom:4}}>{d.agent}</h2>
            <p style={{fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:12,fontWeight:700,letterSpacing:1,marginBottom:22,textTransform:"uppercase"}}>{d.title}</p>
            <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:22}}>
              {d.phones.map(p=>(
                <div key={p} style={{background:C.light,border:`1px solid ${C.border}`,borderRadius:12,padding:"10px 16px",display:"flex",alignItems:"center",gap:10}}>
                  <span style={{color:C.teal}}>📞</span>
                  <span style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:14,fontWeight:600}}>{p}</span>
                </div>
              ))}
            </div>
            <div style={{background:`linear-gradient(90deg,${C.blue},${C.teal})`,borderRadius:12,padding:"10px 0"}}>
              <span style={{fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.9)",fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:600}}>Licencia # {d.license}</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{position:"absolute",bottom:-2,left:0,right:0,zIndex:3}}>
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{display:"block",width:"100%"}}>
          <path d="M0 60 L0 30 Q180 0 360 30 Q540 60 720 30 Q900 0 1080 30 Q1260 60 1440 30 L1440 60 Z" fill="#f4f8fc"/>
        </svg>
      </div>
    </section>
  );
}

// ── Stats ─────────────────────────────────────────────────────────────────────
function StatsBar(){
  const [ref,vis]=useInView();
  return(
    <div ref={ref} style={{background:`linear-gradient(90deg,${C.blue},${C.teal})`,padding:"32px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto",display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20}}>
        {[["4+","Estados cubiertos"],["100%","Compromiso ético"],["2021","Año de fundación"],["500+","Familias protegidas"]].map(([n,l],i)=>(
          <div key={i} style={{textAlign:"center",opacity:vis?1:0,transform:vis?"none":"translateY(20px)",transition:`all .5s ease ${i*.1}s`}}>
            <div style={{fontFamily:"'Poppins',sans-serif",fontSize:34,fontWeight:800,color:"#fff",lineHeight:1}}>{n}</div>
            <div style={{fontFamily:"'Poppins',sans-serif",fontSize:12,color:"rgba(255,255,255,.75)",marginTop:4}}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Gallery ───────────────────────────────────────────────────────────────────
function Gallery({media}){
  const [active,setActive]=useState(0);
  useEffect(()=>{const t=setInterval(()=>setActive(a=>(a+1)%media.gallery.length),4500);return()=>clearInterval(t);},[media.gallery.length]);
  return(
    <section id="galeria" style={{background:C.offWhite,padding:"100px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <Reveal><SHead tag="Nuestra comunidad" title="Comprometidos contigo"/></Reveal>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,height:480}}>
          <div style={{borderRadius:22,overflow:"hidden",position:"relative",boxShadow:"0 20px 60px rgba(45,81,141,.15)"}}>
            {media.gallery.map((img,i)=>(
              <div key={i} style={{position:"absolute",inset:0,opacity:active===i?1:0,transition:"opacity .9s ease"}}>
                <img src={img.url} alt={img.caption} loading="lazy" decoding="async" style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,transparent 50%,rgba(20,45,90,.75) 100%)"}}/>
                <div style={{position:"absolute",bottom:24,left:24}}>
                  <p style={{fontFamily:"'Poppins',sans-serif",color:"#fff",fontSize:18,fontWeight:700}}>{img.caption}</p>
                </div>
              </div>
            ))}
            <div style={{position:"absolute",bottom:24,right:24,display:"flex",gap:8,zIndex:2}}>
              {media.gallery.map((_,i)=>(
                <button key={i} type="button" aria-label={`Ver imagen ${i+1}`} onClick={()=>setActive(i)} style={{width:active===i?24:8,height:8,borderRadius:4,background:active===i?C.lime:"rgba(255,255,255,.5)",border:"none",cursor:"pointer",transition:"all .3s",padding:0}}/>
              ))}
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            {media.gallery.slice(0,2).map((img,i)=>(
              <div key={i} style={{flex:1,borderRadius:18,overflow:"hidden",boxShadow:"0 8px 30px rgba(45,81,141,.12)"}}>
                <img src={img.url} alt={img.caption} loading="lazy" decoding="async" style={{width:"100%",height:"100%",objectFit:"cover",display:"block",filter:"brightness(.9)"}}/>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Services ──────────────────────────────────────────────────────────────────
function ServiceCard({s,i}){
  const [ref,vis]=useInView();const [open,setOpen]=useState(false);
  return(
    <div ref={ref} onClick={()=>setOpen(!open)}
      style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:20,padding:"28px 24px",cursor:"pointer",boxShadow:"0 4px 20px rgba(45,81,141,.06)",opacity:vis?1:0,transform:vis?"none":"translateY(36px)",transition:`opacity .6s ease ${i*.08}s,transform .6s ease ${i*.08}s`}}
      onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 16px 48px rgba(45,81,141,.16)";e.currentTarget.style.transform="translateY(-4px)";}}
      onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 4px 20px rgba(45,81,141,.06)";e.currentTarget.style.transform="none";}}
    >
      <div style={{width:56,height:56,borderRadius:16,background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,marginBottom:16}}>{s.icon}</div>
      <h3 style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:18,fontWeight:800,marginBottom:14,lineHeight:1.2}}>{s.title}</h3>
      <ul style={{listStyle:"none"}}>
        {s.items.slice(0,open?undefined:3).map((it,j)=>(
          <li key={j} style={{display:"flex",gap:9,alignItems:"flex-start",marginBottom:7}}>
            <span style={{color:s.color,fontSize:10,marginTop:5,flexShrink:0}}>◆</span>
            <span style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:13.5,lineHeight:1.5}}>{it}</span>
          </li>
        ))}
      </ul>
      {s.items.length>3&&<button style={{marginTop:10,background:"none",border:"none",color:s.color,fontFamily:"'Poppins',sans-serif",fontSize:12,cursor:"pointer",fontWeight:700}}>{open?"Ver menos ▲":`+${s.items.length-3} más ▼`}</button>}
    </div>
  );
}
function Services({d}){
  return(
    <section id="servicios" style={{background:C.white,padding:"100px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <Reveal><SHead tag="Lo que ofrecemos" title="Nuestros Servicios" sub="Soluciones integrales para proteger tu salud y bienestar"/></Reveal>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(290px,1fr))",gap:22}}>
          {d.services.map((s,i)=><ServiceCard key={s.id} s={s} i={i}/>)}
        </div>
      </div>
    </section>
  );
}

// ── Compare Plans ─────────────────────────────────────────────────────────────
function ComparePlans({d}){
  const [sel,setSel]=useState(1);
  return(
    <section id="comparar" style={{background:C.offWhite,padding:"100px 5%"}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
        <Reveal><SHead tag="Comparador" title="Elige el plan ideal para ti" sub="Selecciona un plan para ver qué incluye. Nuestro asesor te ayudará a personalizarlo."/></Reveal>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
          {d.comparePlans.map((p,i)=>{
            const isSelected=sel===i;
            return(
              <div key={i} onClick={()=>setSel(i)} style={{background:C.white,border:`2px solid ${isSelected?p.color:C.border}`,borderRadius:22,padding:"32px 24px",cursor:"pointer",boxShadow:isSelected?`0 20px 60px rgba(45,81,141,.18)`:"0 4px 20px rgba(45,81,141,.06)",transform:isSelected?"translateY(-6px)":"none",transition:"all .3s",position:"relative",overflow:"hidden"}}>
                {p.highlight&&<div style={{position:"absolute",top:16,right:-28,background:`linear-gradient(90deg,${C.blue},${C.teal})`,color:"#fff",fontSize:10,fontWeight:700,padding:"4px 36px",transform:"rotate(35deg)",letterSpacing:1}}>POPULAR</div>}
                <div style={{width:52,height:52,borderRadius:16,background:p.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,marginBottom:16}}>{p.icon}</div>
                <h3 style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:19,fontWeight:800,marginBottom:4}}>{p.name}</h3>
                <p style={{fontFamily:"'Poppins',sans-serif",color:p.color,fontSize:14,fontWeight:700,marginBottom:20}}>{p.price}</p>
                <div style={{borderTop:`1px solid ${C.border}`,paddingTop:16}}>
                  {p.features.map((f,j)=>(
                    <div key={j} style={{display:"flex",gap:10,alignItems:"center",marginBottom:10}}>
                      <div style={{width:20,height:20,borderRadius:"50%",background:p.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <span style={{color:p.color,fontSize:11,fontWeight:900}}>✓</span>
                      </div>
                      <span style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:13,lineHeight:1.4}}>{f}</span>
                    </div>
                  ))}
                  {p.notIncluded.map((f,j)=>(
                    <div key={j} style={{display:"flex",gap:10,alignItems:"center",marginBottom:10,opacity:.4}}>
                      <div style={{width:20,height:20,borderRadius:"50%",background:C.light,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        <span style={{color:C.muted,fontSize:11,fontWeight:900}}>✗</span>
                      </div>
                      <span style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:13,lineHeight:1.4,textDecoration:"line-through"}}>{f}</span>
                    </div>
                  ))}
                </div>
                <a href="#contacto" style={{display:"block",marginTop:22,background:isSelected?`linear-gradient(90deg,${p.color},${C.teal})`:`linear-gradient(90deg,${C.blue},${C.teal})`,color:"#fff",padding:"12px",borderRadius:12,fontFamily:"'Poppins',sans-serif",fontWeight:700,fontSize:14,textDecoration:"none",textAlign:"center"}}>
                  Quiero este plan
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Testimonials ──────────────────────────────────────────────────────────────
function Testimonials({d}){
  const [idx,setIdx]=useState(0);
  useEffect(()=>{const t=setInterval(()=>setIdx(i=>(i+1)%d.testimonials.length),5000);return()=>clearInterval(t);},[d.testimonials.length]);
  return(
    <section id="testimonios" style={{background:C.white,padding:"100px 5%"}}>
      <div style={{maxWidth:1000,margin:"0 auto"}}>
        <Reveal><SHead tag="Lo que dicen" title="Testimonios de nuestros clientes"/></Reveal>
        <div style={{position:"relative",minHeight:220}}>
          {d.testimonials.map((t,i)=>{
            const offset=i-idx;
            const isActive=i===idx;
            return(
              <div key={i} style={{position:"absolute",width:"100%",opacity:isActive?1:0,transform:isActive?"none":offset>0?"translateX(40px)":"translateX(-40px)",transition:"all .6s ease",pointerEvents:isActive?"auto":"none"}}>
                <div style={{background:C.offWhite,borderRadius:24,padding:"40px 44px",boxShadow:"0 8px 40px rgba(45,81,141,.1)",border:`1px solid ${C.border}`,position:"relative"}}>
                  <div style={{position:"absolute",top:28,left:40,fontSize:64,color:C.light,fontFamily:"serif",lineHeight:1}}>"</div>
                  <div style={{display:"flex",gap:4,marginBottom:16,position:"relative",zIndex:1}}>
                    {[...Array(t.stars)].map((_,j)=><span key={j} style={{color:"#f59e0b",fontSize:18}}>★</span>)}
                  </div>
                  <p style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:17,lineHeight:1.8,marginBottom:24,fontStyle:"italic",position:"relative",zIndex:1}}>"{t.text}"</p>
                  <div style={{display:"flex",alignItems:"center",gap:14}}>
                    <div style={{width:48,height:48,borderRadius:"50%",background:`linear-gradient(135deg,${C.blue},${C.teal})`,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontFamily:"'Poppins',sans-serif",fontSize:16,fontWeight:800}}>
                      {t.name.split(" ").map(n=>n[0]).join("")}
                    </div>
                    <div>
                      <div style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:15,fontWeight:700}}>{t.name}</div>
                      <div style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:13}}>{t.city}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{display:"flex",justifyContent:"center",gap:10,marginTop:240}}>
          {d.testimonials.map((_,i)=>(
            <button key={i} type="button" aria-label={`Ver testimonio ${i+1}`} onClick={()=>setIdx(i)} style={{width:i===idx?28:10,height:10,borderRadius:5,background:i===idx?C.blue:C.light,border:`1px solid ${C.border}`,cursor:"pointer",transition:"all .3s",padding:0}}/>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Calculator ────────────────────────────────────────────────────────────────
function Calculator({d}){
  const [step,setStep]=useState(0);
  const [answers,setAnswers]=useState({});
  const [result,setResult]=useState(null);
  const questions=[
    {key:"age",q:"¿Cuál es tu rango de edad?",opts:["18–35 años","36–50 años","51–64 años","65+ años"]},
    {key:"family",q:"¿A quién quieres cubrir?",opts:["Solo a mí","Yo y mi pareja","Familia con hijos","Solo necesito vida/funerario"]},
    {key:"budget",q:"¿Cuál es tu presupuesto mensual aproximado?",opts:["$0–50/mes","$50–150/mes","$150–300/mes","Más de $300/mes"]},
    {key:"priority",q:"¿Qué es lo más importante para ti?",opts:["Costo bajo","Amplia cobertura","Protección de vida","Atención dental y visión"]},
  ];
  const getResult=(ans)=>{
    const {age,priority,budget}=ans;
    if(age==="65+ años") return {plan:"Planes Medicare",icon:"🏥",color:"#60ADBF",bg:"#eef8fb",desc:"Basado en tu edad, los planes Medicare son la mejor opción. Te ayudamos a navegar las Partes A, B, C y D para maximizar tus beneficios."};
    if(priority==="Protección de vida") return {plan:"Seguro de Vida",icon:"💙",color:"#3a65a8",bg:"#eef4ff",desc:"Un seguro de vida protege a las personas que amas. Según tu perfil te recomendamos explorar opciones temporales o permanentes."};
    if(priority==="Costo bajo"||budget==="$0–50/mes") return {plan:"Plan ACA Subsidiado",icon:"🌱",color:"#16a34a",bg:"#f0faf4",desc:"Podrías calificar para subsidios que reducen tu prima a $0/mes. ¡Contáctanos para verificar tu elegibilidad hoy mismo!"};
    if(priority==="Atención dental y visión") return {plan:"Seguros Complementarios",icon:"🦷",color:"#2D518D",bg:"#eef2f9",desc:"Un plan complementario de dental y visión puede ahorrarte cientos de dólares al año en atención preventiva."};
    return {plan:"Plan Familiar Completo",icon:"🏠",color:"#2D518D",bg:"#eef2f9",desc:"Según tu perfil, un plan familiar integral es tu mejor opción. Te ofrecemos cobertura completa adaptada a las necesidades de tu hogar."};
  };
  const answer=(opt)=>{
    const newAns={...answers,[questions[step].key]:opt};
    setAnswers(newAns);
    if(step<questions.length-1){setStep(step+1);}
    else{setResult(getResult(newAns));}
  };
  const reset=()=>{setStep(0);setAnswers({});setResult(null);};
  return(
    <section id="calculadora" style={{background:`linear-gradient(135deg,${C.blue} 0%,${C.teal} 100%)`,padding:"100px 5%",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:-80,right:-80,width:400,height:400,borderRadius:"50%",background:"rgba(255,255,255,.05)",pointerEvents:"none"}}/>
      <div style={{position:"absolute",bottom:-60,left:-40,width:260,height:260,borderRadius:"50%",background:"rgba(255,255,255,.04)",pointerEvents:"none"}}/>
      <div style={{maxWidth:720,margin:"0 auto",position:"relative",zIndex:1}}>
        <Reveal>
          <div style={{textAlign:"center",marginBottom:48}}>
            <span style={{fontFamily:"'Poppins',sans-serif",color:C.lime,fontSize:11,fontWeight:700,letterSpacing:3,textTransform:"uppercase"}}>Herramienta gratuita</span>
            <h2 style={{fontFamily:"'Poppins',sans-serif",color:"#fff",fontSize:"clamp(26px,4vw,42px)",fontWeight:800,marginTop:10}}>¿Qué seguro necesito?</h2>
            <p style={{fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.8)",fontSize:15,marginTop:12}}>Responde 4 preguntas y te recomendaremos el plan ideal para ti</p>
          </div>
        </Reveal>
        <div style={{background:"rgba(255,255,255,.97)",borderRadius:24,padding:"40px",boxShadow:"0 24px 80px rgba(0,0,0,.2)"}}>
          {!result?(
            <>
              {/* Progress */}
              <div style={{display:"flex",gap:6,marginBottom:32}}>
                {questions.map((_,i)=>(
                  <div key={i} style={{flex:1,height:4,borderRadius:2,background:i<=step?C.blue:C.light,transition:"background .3s"}}/>
                ))}
              </div>
              <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:12,fontWeight:600,letterSpacing:1,marginBottom:8}}>PREGUNTA {step+1} DE {questions.length}</p>
              <h3 style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:22,fontWeight:800,marginBottom:28,lineHeight:1.3}}>{questions[step].q}</h3>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                {questions[step].opts.map((opt,i)=>(
                  <button key={i} onClick={()=>answer(opt)}
                    style={{background:C.light,border:`2px solid ${C.border}`,borderRadius:14,padding:"16px",fontFamily:"'Poppins',sans-serif",fontSize:14,fontWeight:600,color:C.dark,cursor:"pointer",textAlign:"left",transition:"all .2s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor=C.blue;e.currentTarget.style.background=C.offWhite;e.currentTarget.style.transform="translateY(-2px)";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.background=C.light;e.currentTarget.style.transform="none";}}
                  >{opt}</button>
                ))}
              </div>
            </>
          ):(
            <div style={{textAlign:"center"}}>
              <div style={{width:80,height:80,borderRadius:22,background:result.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:38,margin:"0 auto 20px"}}>{result.icon}</div>
              <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:12,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",marginBottom:8}}>Tu plan recomendado</p>
              <h3 style={{fontFamily:"'Poppins',sans-serif",color:result.color,fontSize:28,fontWeight:800,marginBottom:16}}>{result.plan}</h3>
              <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:15,lineHeight:1.7,marginBottom:28,maxWidth:460,margin:"0 auto 28px"}}>{result.desc}</p>
              <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
                <a href={d.waLink} target="_blank" rel="noopener noreferrer"
                  style={{background:`linear-gradient(90deg,${C.blue},${C.teal})`,color:"#fff",padding:"14px 28px",borderRadius:14,fontFamily:"'Poppins',sans-serif",fontWeight:700,fontSize:15,textDecoration:"none",boxShadow:"0 8px 24px rgba(45,81,141,.25)"}}>
                  Consultar ahora 💬
                </a>
                <button onClick={reset} style={{background:C.light,border:`1px solid ${C.border}`,color:C.blue,padding:"14px 28px",borderRadius:14,fontFamily:"'Poppins',sans-serif",fontWeight:600,fontSize:15,cursor:"pointer"}}>
                  Intentar de nuevo
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ── Why Us ────────────────────────────────────────────────────────────────────
function ReasonCard({r,i}){
  const [ref,vis]=useInView();
  return(
    <div ref={ref} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:18,padding:28,boxShadow:"0 4px 20px rgba(45,81,141,.06)",opacity:vis?1:0,transform:vis?"none":"translateY(30px)",transition:`all .6s ease ${i*.09}s`}}
      onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 16px 48px rgba(45,81,141,.14)";e.currentTarget.style.transform="translateY(-4px)";e.currentTarget.style.borderColor=C.teal;}}
      onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 4px 20px rgba(45,81,141,.06)";e.currentTarget.style.transform="none";e.currentTarget.style.borderColor=C.border;}}
    >
      <div style={{width:50,height:50,borderRadius:14,background:C.light,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,marginBottom:14}}>{r.icon}</div>
      <h4 style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:17,fontWeight:800,marginBottom:8}}>{r.title}</h4>
      <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:13.5,lineHeight:1.65}}>{r.desc}</p>
    </div>
  );
}
function WhyUs({d}){
  return(
    <section style={{background:C.offWhite,padding:"100px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <Reveal><SHead tag="Por qué elegirnos" title="Tu asesor de confianza"/></Reveal>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:18}}>
          {d.reasons.map((r,i)=><ReasonCard key={i} r={r} i={i}/>)}
        </div>
      </div>
    </section>
  );
}

// ── About ─────────────────────────────────────────────────────────────────────
function About({d,media}){
  return(
    <section id="nosotros" style={{background:C.white,padding:"100px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:64,alignItems:"center"}}>
        <Reveal dir="left">
          <SHead tag="Sobre nosotros" title="Haydhielen Sarmiento" center={false}/>
          <p style={{fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:13,fontWeight:600,letterSpacing:1,marginBottom:20,textTransform:"uppercase"}}>{d.title}</p>
          <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:16,lineHeight:1.8,marginBottom:28}}>{d.about.bio}</p>
          <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
            {[["Licencia","#"+d.license],["Desde",d.about.since],["Estados",d.about.states.length+"+"]].map(([k,v])=>(
              <div key={k} style={{background:C.light,border:`1px solid ${C.border}`,borderRadius:14,padding:"14px 22px"}}>
                <div style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:11,fontWeight:600,letterSpacing:1,marginBottom:4}}>{k.toUpperCase()}</div>
                <div style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800}}>{v}</div>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal dir="right">
          <div style={{borderRadius:22,overflow:"hidden",position:"relative",height:400,boxShadow:"0 20px 60px rgba(45,81,141,.15)"}}>
            <video autoPlay muted loop playsInline preload="metadata" poster={media.gallery[1]?.url || media.gallery[0]?.url} style={{width:"100%",height:"100%",objectFit:"cover"}} src={media.aboutVideo}/>
            <div style={{position:"absolute",inset:0,background:"linear-gradient(180deg,transparent 60%,rgba(20,45,90,.65) 100%)"}}/>
            <div style={{position:"absolute",bottom:20,left:20,right:20,display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {d.about.states.map(s=>(
                <div key={s} style={{background:"rgba(255,255,255,.92)",backdropFilter:"blur(8px)",border:`1px solid ${C.border}`,borderRadius:10,padding:"8px 12px",display:"flex",alignItems:"center",gap:8}}>
                  <span style={{color:C.teal,fontSize:13}}>📍</span>
                  <span style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:13,fontWeight:700}}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────
function FAQ({d}){
  const [open,setOpen]=useState(null);
  return(
    <section id="faq" style={{background:C.offWhite,padding:"100px 5%"}}>
      <div style={{maxWidth:800,margin:"0 auto"}}>
        <Reveal><SHead tag="Preguntas frecuentes" title="¿Tienes dudas? Tenemos respuestas" sub="Todo lo que necesitas saber antes de elegir tu plan de seguro."/></Reveal>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {d.faq.map((item,i)=>{
            const isOpen=open===i;
            return(
              <div key={i} style={{background:C.white,border:`1px solid ${isOpen?C.teal:C.border}`,borderRadius:16,overflow:"hidden",boxShadow:isOpen?"0 8px 32px rgba(45,81,141,.1)":"0 2px 10px rgba(45,81,141,.05)",transition:"all .3s"}}>
                <button type="button" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={()=>setOpen(isOpen?null:i)}
                  style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"20px 24px",background:"none",border:"none",cursor:"pointer",textAlign:"left",gap:16}}>
                  <span style={{fontFamily:"'Poppins',sans-serif",color:isOpen?C.blue:C.dark,fontSize:16,fontWeight:700,lineHeight:1.3}}>{item.q}</span>
                  <div style={{width:28,height:28,borderRadius:"50%",background:isOpen?C.blue:C.light,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .3s",transform:isOpen?"rotate(45deg)":"none"}}>
                    <span style={{color:isOpen?"#fff":C.muted,fontSize:18,lineHeight:1,fontWeight:300}}>+</span>
                  </div>
                </button>
                <div id={`faq-${i}`} style={{maxHeight:isOpen?300:0,overflow:"hidden",transition:"max-height .4s ease"}}>
                  <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:15,lineHeight:1.75,padding:"0 24px 22px"}}>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── Blog ──────────────────────────────────────────────────────────────────────
function Blog({d}){
  return(
    <section id="blog" style={{background:C.white,padding:"100px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <Reveal><SHead tag="Revista educativa" title="Aprende sobre tus seguros" sub="Artículos y guías gratuitas para que tomes decisiones informadas."/></Reveal>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))",gap:22}}>
          {d.blog.map((post,i)=>{
            const [ref,vis]=useInView(); // eslint-disable-line
            return(
              <div key={post.id} ref={ref} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:20,overflow:"hidden",boxShadow:"0 4px 20px rgba(45,81,141,.06)",opacity:vis?1:0,transform:vis?"none":"translateY(30px)",transition:`all .6s ease ${i*.1}s`,cursor:"pointer"}}
                onMouseEnter={e=>{e.currentTarget.style.boxShadow="0 16px 48px rgba(45,81,141,.14)";e.currentTarget.style.transform="translateY(-4px)";}}
                onMouseLeave={e=>{e.currentTarget.style.boxShadow="0 4px 20px rgba(45,81,141,.06)";e.currentTarget.style.transform="none";}}
              >
                <div style={{height:140,background:`linear-gradient(135deg,${post.color},${post.bg})`,display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
                  <div style={{width:60,height:60,borderRadius:18,background:"rgba(255,255,255,.6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28}}>
                    {["🏥","💙","🧓","🦷"][i]}
                  </div>
                  <div style={{position:"absolute",top:14,left:16,background:post.tc,color:"#fff",padding:"4px 12px",borderRadius:20,fontSize:11,fontWeight:700,letterSpacing:.5}}>{post.tag}</div>
                </div>
                <div style={{padding:"22px 22px 24px"}}>
                  <div style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:12,marginBottom:8}}>{post.date}</div>
                  <h3 style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:17,fontWeight:800,marginBottom:10,lineHeight:1.3}}>{post.title}</h3>
                  <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:13.5,lineHeight:1.65,marginBottom:16}}>{post.excerpt}</p>
                  <span style={{fontFamily:"'Poppins',sans-serif",color:post.tc,fontSize:13,fontWeight:700}}>Leer más →</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── CTA Banner ────────────────────────────────────────────────────────────────
function CTABanner({d}){
  const [ref,vis]=useInView();
  return(
    <div ref={ref} style={{background:`linear-gradient(135deg,${C.blue},${C.teal})`,padding:"70px 5%",position:"relative",overflow:"hidden",opacity:vis?1:0,transform:vis?"none":"translateY(30px)",transition:"all .7s ease"}}>
      <div style={{position:"absolute",top:-80,right:-80,width:360,height:360,borderRadius:"50%",background:"rgba(255,255,255,.06)",pointerEvents:"none"}}/>
      <div style={{maxWidth:1200,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:28,position:"relative",zIndex:1}}>
        <div>
          <h2 style={{fontFamily:"'Poppins',sans-serif",color:"#fff",fontSize:"clamp(22px,3vw,36px)",fontWeight:800,marginBottom:8}}>¿Listo para proteger tu familia?</h2>
          <p style={{fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.85)",fontSize:16}}>Cotiza por WhatsApp en 2 minutos y recibe una asesoría clara, gratuita y sin compromiso.</p>
        </div>
        <div style={{display:"flex",gap:14}}>
          <a href="#contacto" style={{background:"#fff",color:C.blue,padding:"14px 32px",borderRadius:40,fontFamily:"'Poppins',sans-serif",fontWeight:700,fontSize:15,textDecoration:"none",boxShadow:"0 8px 24px rgba(0,0,0,.15)",transition:"transform .2s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>Contáctanos</a>
          <a href={d.waLink} target="_blank" rel="noopener noreferrer" style={{background:"transparent",border:"2px solid rgba(255,255,255,.7)",color:"#fff",padding:"14px 32px",borderRadius:40,fontFamily:"'Poppins',sans-serif",fontWeight:600,fontSize:15,textDecoration:"none",transition:"all .2s"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,.12)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>💬 Cotizar por WhatsApp</a>
        </div>
      </div>
    </div>
  );
}

// ── Contact ───────────────────────────────────────────────────────────────────
function Contact({d}){
  const [sent,setSent]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [form,setForm]=useState({name:"",email:"",phone:"",message:"",privacy:false});
  const iS={width:"100%",background:C.light,border:`1px solid ${C.border}`,borderRadius:12,padding:"13px 16px",color:C.dark,fontFamily:"'Poppins',sans-serif",fontSize:14,marginBottom:12,outline:"none",transition:"border-color .2s,box-shadow .2s"};
  const oF=e=>{e.target.style.borderColor=C.teal;e.target.style.boxShadow=`0 0 0 3px rgba(96,173,191,.12)`;};
  const oB=e=>{e.target.style.borderColor=C.border;e.target.style.boxShadow="none";};

  const onChange=(key,val)=>setForm(prev=>({...prev,[key]:val}));
  const sendToFormSubmit=async(payload)=>{
    const endpoint=`https://formsubmit.co/ajax/${encodeURIComponent(d.contactEmail)}`;
    const res=await fetch(endpoint,{
      method:"POST",
      headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify({
        name:payload.name,
        email:payload.email,
        phone:payload.phone,
        message:payload.message,
        _subject:`Nuevo lead web - ${d.company}`
      })
    });
    if(!res.ok) throw new Error("formsubmit_error");
  };

  const onSubmit=async (e)=>{
    e.preventDefault();
    setError("");

    if(!form.name.trim()||!form.email.trim()||!form.phone.trim()||!form.message.trim()){
      setError("Completa todos los campos obligatorios.");
      return;
    }
    if(!/^\S+@\S+\.\S+$/.test(form.email)){
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if(!form.privacy){
      setError("Debes aceptar la política de privacidad.");
      return;
    }

    setLoading(true);
    try{
      const payload={
        name:form.name.trim(),
        email:form.email.trim().toLowerCase(),
        phone:normalizePhone(form.phone),
        message:form.message.trim(),
        consentPrivacy:true,
        company:d.company,
      };

      let delivered=false;

      if(hasFirebaseLeadStore){
        try{
          const { createLead } = await import("./lib/firebaseClient");
          await createLead(payload);
          delivered=true;
        }catch(err){
          console.error("Firebase lead save failed, fallback to FormSubmit.", err);
        }
      }

      if(!delivered){
        await sendToFormSubmit(payload);
      }

      setSent(true);
      setForm({name:"",email:"",phone:"",message:"",privacy:false});
    }catch{
      setError("No pudimos enviar tu mensaje. Escríbenos por WhatsApp y te ayudamos enseguida.");
    }finally{
      setLoading(false);
    }
  };

  return(
    <section id="contacto" style={{background:C.offWhite,padding:"100px 5%"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <Reveal><SHead tag="Contáctenos" title="Estamos para ayudarte" sub="Nos comunicaremos contigo a la brevedad posible"/></Reveal>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:52}}>
          <Reveal dir="left">
            <div>
              {[["📍","Dirección",d.address],["📞","Teléfonos",d.phones.join(" • ")],["📷","Instagram",d.instagram],["✉️","Email",d.contactEmail]].map(([icon,label,val])=>(
                <div key={label} style={{display:"flex",gap:16,alignItems:"flex-start",marginBottom:28}}>
                  <div style={{width:52,height:52,borderRadius:14,background:`linear-gradient(135deg,${C.blue},${C.teal})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{icon}</div>
                  <div>
                    <div style={{fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:11,fontWeight:700,letterSpacing:1,marginBottom:4}}>{label.toUpperCase()}</div>
                    <div style={{fontFamily:"'Poppins',sans-serif",color:C.dark,fontSize:15,fontWeight:500}}>{val}</div>
                  </div>
                </div>
              ))}
              <a href={d.waLink} target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:10,background:"linear-gradient(90deg,#25d366,#1aad5e)",color:"#fff",padding:"14px 28px",borderRadius:14,fontFamily:"'Poppins',sans-serif",fontWeight:700,fontSize:15,textDecoration:"none",boxShadow:"0 8px 24px rgba(37,211,102,.3)",transition:"transform .2s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>💬 Escribir por WhatsApp</a>
            </div>
          </Reveal>
          <Reveal dir="right">
            <div style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:24,padding:36,boxShadow:"0 12px 48px rgba(45,81,141,.1)"}}>
              {sent?(
                <div style={{textAlign:"center",padding:"40px 0"}}>
                  <div style={{fontSize:56,marginBottom:16}}>✅</div>
                  <h3 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:8}}>¡Mensaje enviado!</h3>
                  <p style={{fontFamily:"'Poppins',sans-serif",color:C.muted,fontSize:15}}>Nos comunicaremos contigo pronto.</p>
                  <button type="button" onClick={()=>setSent(false)} style={{marginTop:20,background:"none",border:`1px solid ${C.border}`,color:C.teal,padding:"10px 24px",borderRadius:12,cursor:"pointer",fontFamily:"'Poppins',sans-serif",fontSize:13}}>Enviar otro</button>
                </div>
              ):(
                <>
                  <h3 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:20}}>Envíanos un mensaje</h3>
                  <form onSubmit={onSubmit}>
                    <input value={form.name} onChange={e=>onChange("name",e.target.value)} placeholder="Nombre completo" autoComplete="name" style={iS} onFocus={oF} onBlur={oB}/>
                    <input value={form.email} onChange={e=>onChange("email",e.target.value)} placeholder="Correo electrónico" autoComplete="email" inputMode="email" style={iS} onFocus={oF} onBlur={oB}/>
                    <input value={form.phone} onChange={e=>onChange("phone",e.target.value)} placeholder="Número de teléfono" autoComplete="tel" inputMode="tel" style={iS} onFocus={oF} onBlur={oB}/>
                    <textarea value={form.message} onChange={e=>onChange("message",e.target.value)} placeholder="¿En qué podemos ayudarte?" rows={4} style={{...iS,resize:"vertical",marginBottom:14}} onFocus={oF} onBlur={oB}/>
                    <label style={{display:"flex",gap:10,alignItems:"center",color:C.muted,fontFamily:"'Poppins',sans-serif",fontSize:12,marginBottom:10,cursor:"pointer"}}>
                      <input checked={form.privacy} onChange={e=>onChange("privacy",e.target.checked)} type="checkbox" style={{accentColor:C.teal}}/> Acepto la <a href="/privacy.html" target="_blank" rel="noopener noreferrer" style={{color:C.blue}}>política de privacidad</a>
                    </label>
                    {error&&<p style={{fontFamily:"'Poppins',sans-serif",fontSize:12,color:"#b42318",marginBottom:12}}>{error}</p>}
                    <button type="submit" disabled={loading} style={{width:"100%",background:`linear-gradient(90deg,${C.blue},${C.teal})`,color:"#fff",padding:"15px",borderRadius:14,border:"none",fontFamily:"'Poppins',sans-serif",fontWeight:700,fontSize:15,cursor:loading?"not-allowed":"pointer",boxShadow:"0 8px 24px rgba(45,81,141,.25)",transition:"opacity .2s",opacity:loading?.75:1}} onMouseEnter={e=>!loading&&(e.currentTarget.style.opacity=".9")} onMouseLeave={e=>!loading&&(e.currentTarget.style.opacity="1")}>{loading?"Enviando...":"Enviar Mensaje →"}</button>
                  </form>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ── Footer ────────────────────────────────────────────────────────────────────
function Footer({d}){
  return(
    <footer style={{background:C.dark,borderTop:`4px solid ${C.teal}`,padding:"52px 5% 32px"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr",gap:48,marginBottom:40}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:18}}>
              <GSLogo size={40} dark/>
              <div>
                <div style={{color:"#fff",fontFamily:"'Poppins',sans-serif",fontSize:17,fontWeight:800}}>GS Insurance</div>
                <div style={{color:C.tealLt,fontFamily:"'Dancing Script',cursive",fontSize:13,fontWeight:700}}>Brokers Group LLC</div>
              </div>
            </div>
            <p style={{fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.55)",fontSize:13.5,lineHeight:1.7,maxWidth:300}}>Asesoría ética y personalizada en seguros de salud y vida. Protegemos a las familias con transparencia y compromiso.</p>
          </div>
          <div>
            <h4 style={{fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",marginBottom:16}}>Navegación</h4>
            {[["Inicio","#inicio"],["Servicios","#servicios"],["Nosotros","#nosotros"],["Blog","#blog"],["Contacto","#contacto"]].map(([l,h])=>(
              <a key={l} href={h} style={{display:"block",fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.55)",fontSize:14,textDecoration:"none",marginBottom:9,transition:"color .2s"}} onMouseEnter={e=>e.target.style.color=C.tealLt} onMouseLeave={e=>e.target.style.color="rgba(255,255,255,.55)"}>{l}</a>
            ))}
          </div>
          <div>
            <h4 style={{fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",marginBottom:16}}>Contacto</h4>
            {d.phones.map(p=>(
              <a key={p} href={`tel:+1${normalizePhone(p)}`} style={{display:"block",fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.55)",fontSize:14,textDecoration:"none",marginBottom:8}}>{p}</a>
            ))}
            <a href={`https://instagram.com/${d.instagram.replace("@","")}`} target="_blank" rel="noopener noreferrer" style={{display:"block",fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.55)",fontSize:14,marginTop:6,textDecoration:"none"}}>{d.instagram}</a>
            <a href="/privacy.html" target="_blank" rel="noopener noreferrer" style={{display:"block",fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.55)",fontSize:14,marginTop:8,textDecoration:"none"}}>Política de privacidad</a>
            <a href="/terms.html" target="_blank" rel="noopener noreferrer" style={{display:"block",fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.55)",fontSize:14,marginTop:6,textDecoration:"none"}}>Términos y condiciones</a>
          </div>
        </div>
        <div style={{borderTop:"1px solid rgba(255,255,255,.08)",paddingTop:22,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
          <span style={{fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.3)",fontSize:13}}>© 2026 GS Insurance Brokers Group LLC. Todos los derechos reservados.</span>
          <span style={{fontFamily:"'Poppins',sans-serif",color:"rgba(255,255,255,.3)",fontSize:12}}>Licencia # {d.license}</span>
        </div>
      </div>
    </footer>
  );
}

// ── Admin ─────────────────────────────────────────────────────────────────────
function Admin({data,setData,media,setMedia,setPage}){
  const [tab,setTab]=useState("general");const [saved,setSaved]=useState(false);
  const upd=(k,v)=>setData(p=>({...p,[k]:v}));
  const updN=(s,k,v)=>setData(p=>({...p,[s]:{...p[s],[k]:v}}));
  const save=()=>{saveStored(DATA_STORAGE_KEY,data);saveStored(MEDIA_STORAGE_KEY,media);setSaved(true);setTimeout(()=>setSaved(false),2200);};
  const iS={width:"100%",background:C.light,border:`1px solid ${C.border}`,borderRadius:10,padding:"11px 14px",color:C.dark,fontFamily:"'Poppins',sans-serif",fontSize:14,outline:"none",marginBottom:12};
  const lS={fontFamily:"'Poppins',sans-serif",color:C.teal,fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",marginBottom:6,display:"block"};
  const tabs=[["general","⚙️ General"],["hero","🏠 Hero"],["media","🖼️ Fotos & Videos"],["services","💼 Servicios"],["about","👤 Agente"],["testimonials","⭐ Testimonios"],["faq","❓ FAQ"],["blog","📰 Blog"],["compare","📊 Comparador"]];
  const handleFile=(e,target)=>{const file=e.target.files[0];if(!file)return;const r=new FileReader();r.onload=(ev)=>{if(target.endsWith("Video"))setMedia(m=>({...m,[target]:ev.target.result}));else if(target.startsWith("gallery-")){const idx=parseInt(target.split("-")[1]);setMedia(m=>({...m,gallery:m.gallery.map((g,i)=>i===idx?{...g,url:ev.target.result}:g)}));}};r.readAsDataURL(file);};
  return(
    <div style={{minHeight:"100vh",background:C.offWhite,fontFamily:"'Poppins',sans-serif"}}>
      <style>{`*{box-sizing:border-box;margin:0;padding:0}`}</style>
      <div style={{background:C.white,borderBottom:`1px solid ${C.border}`,padding:"0 5%",display:"flex",alignItems:"center",justifyContent:"space-between",height:66,boxShadow:"0 2px 12px rgba(45,81,141,.08)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}><GSLogo size={36}/><span style={{color:C.blue,fontWeight:800,fontSize:16}}>Panel Admin — GS Insurance</span><span style={{background:"rgba(96,173,191,.12)",color:C.teal,borderRadius:20,padding:"3px 11px",fontSize:11,fontWeight:700}}>ADMIN</span></div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>setPage("site")} style={{background:C.light,border:`1px solid ${C.border}`,color:C.blue,padding:"9px 18px",borderRadius:10,cursor:"pointer",fontSize:13,fontWeight:600}}>👁 Ver Sitio</button>
          <button onClick={save} style={{background:`linear-gradient(90deg,${C.blue},${C.teal})`,color:"#fff",padding:"9px 20px",borderRadius:10,border:"none",cursor:"pointer",fontSize:13,fontWeight:700}}>{saved?"✓ ¡Guardado!":"💾 Guardar"}</button>
        </div>
      </div>
      <div style={{display:"flex",maxWidth:1200,margin:"0 auto",padding:"32px 5%",gap:28}}>
        <div style={{width:210,flexShrink:0}}>
          {tabs.map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{width:"100%",textAlign:"left",padding:"11px 14px",borderRadius:10,border:"none",marginBottom:4,fontFamily:"'Poppins',sans-serif",fontSize:13,fontWeight:500,cursor:"pointer",background:tab===id?"rgba(96,173,191,.12)":C.white,color:tab===id?C.teal:C.muted,borderLeft:tab===id?`3px solid ${C.teal}`:"3px solid transparent",transition:"all .2s"}}>{label}</button>
          ))}
        </div>
        <div style={{flex:1}}>
          {tab==="general"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Información General</h2>{[["agent","Nombre"],["title","Cargo"],["license","Licencia"],["instagram","Instagram"],["contactEmail","Email de contacto"],["address","Dirección"],["waLink","WhatsApp Link"]].map(([k,l])=><div key={k}><label style={lS}>{l}</label><input value={data[k]} onChange={e=>upd(k,e.target.value)} style={iS}/></div>)}<label style={lS}>Teléfonos</label><textarea rows={2} value={data.phones.join("\n")} onChange={e=>upd("phones",e.target.value.split("\n").filter(x=>x))} style={{...iS,resize:"vertical"}}/></div>}
          {tab==="hero"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Hero</h2><label style={lS}>Headline</label><input value={data.hero.headline} onChange={e=>updN("hero","headline",e.target.value)} style={iS}/><label style={lS}>Subtítulo</label><textarea rows={3} value={data.hero.sub} onChange={e=>updN("hero","sub",e.target.value)} style={{...iS,resize:"vertical"}}/></div>}
          {tab==="media"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Fotos & Videos</h2>{[["heroVideo","🎬 Video Hero"],["aboutVideo","🎬 Video Nosotros"]].map(([key,title])=><div key={key} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:20,marginBottom:16}}><h3 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:14,fontWeight:700,marginBottom:10}}>{title}</h3>{media[key]&&<video src={media[key]} style={{width:"100%",height:90,objectFit:"cover",borderRadius:8,marginBottom:10}} muted/>}<label style={lS}>URL</label><input value={media[key]} onChange={e=>setMedia(m=>({...m,[key]:e.target.value}))} style={iS} placeholder="https://..."/><input type="file" accept="video/*" onChange={e=>handleFile(e,key)} style={{color:C.muted,fontSize:13,fontFamily:"'Poppins',sans-serif"}}/></div>)}<h3 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:14,fontWeight:700,marginBottom:14,marginTop:8}}>🖼️ Galería</h3>{media.gallery.map((img,i)=><div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:16,marginBottom:12,display:"flex",gap:14}}><img src={img.url} alt="" style={{width:90,height:60,objectFit:"cover",borderRadius:8,flexShrink:0}}/><div style={{flex:1}}><label style={lS}>URL</label><input value={img.url} onChange={e=>setMedia(m=>({...m,gallery:m.gallery.map((g,j)=>j===i?{...g,url:e.target.value}:g)}))} style={iS}/><input type="file" accept="image/*" onChange={e=>handleFile(e,`gallery-${i}`)} style={{color:C.muted,fontSize:13,fontFamily:"'Poppins',sans-serif"}}/></div></div>)}<button onClick={()=>setMedia(m=>({...m,gallery:[...m.gallery,{id:Date.now(),url:"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800",caption:"Nueva foto"}]}))} style={{background:C.light,border:`2px dashed ${C.teal}`,color:C.teal,padding:"10px 20px",borderRadius:10,cursor:"pointer",fontFamily:"'Poppins',sans-serif",fontSize:13,fontWeight:600}}>+ Agregar foto</button></div>}
          {tab==="services"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Servicios</h2>{data.services.map(s=><div key={s.id} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:20,marginBottom:14}}><div style={{display:"flex",gap:10,marginBottom:10}}><div><label style={lS}>Ícono</label><input value={s.icon} onChange={e=>setData(p=>({...p,services:p.services.map(x=>x.id===s.id?{...x,icon:e.target.value}:x)}))} style={{...iS,width:72}}/></div><div style={{flex:1}}><label style={lS}>Título</label><input value={s.title} onChange={e=>setData(p=>({...p,services:p.services.map(x=>x.id===s.id?{...x,title:e.target.value}:x)}))} style={iS}/></div></div><label style={lS}>Items</label><textarea rows={s.items.length+1} value={s.items.join("\n")} onChange={e=>setData(p=>({...p,services:p.services.map(x=>x.id===s.id?{...x,items:e.target.value.split("\n").filter(v=>v)}:x)}))} style={{...iS,resize:"vertical"}}/></div>)}</div>}
          {tab==="about"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Agente</h2><label style={lS}>Biografía</label><textarea rows={5} value={data.about.bio} onChange={e=>updN("about","bio",e.target.value)} style={{...iS,resize:"vertical"}}/><label style={lS}>Desde</label><input value={data.about.since} onChange={e=>updN("about","since",e.target.value)} style={{...iS,width:110}}/><label style={lS}>Estados</label><textarea rows={5} value={data.about.states.join("\n")} onChange={e=>updN("about","states",e.target.value.split("\n").filter(x=>x))} style={{...iS,resize:"vertical"}}/></div>}
          {tab==="testimonials"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Testimonios</h2>{data.testimonials.map((t,i)=><div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:18,marginBottom:14}}><div style={{display:"flex",gap:10,marginBottom:10}}><div style={{flex:1}}><label style={lS}>Nombre</label><input value={t.name} onChange={e=>{const c=[...data.testimonials];c[i]={...c[i],name:e.target.value};upd("testimonials",c);}} style={iS}/></div><div style={{flex:1}}><label style={lS}>Ciudad</label><input value={t.city} onChange={e=>{const c=[...data.testimonials];c[i]={...c[i],city:e.target.value};upd("testimonials",c);}} style={iS}/></div></div><label style={lS}>Testimonio</label><textarea rows={3} value={t.text} onChange={e=>{const c=[...data.testimonials];c[i]={...c[i],text:e.target.value};upd("testimonials",c);}} style={{...iS,resize:"vertical"}}/></div>)}<button onClick={()=>upd("testimonials",[...data.testimonials,{name:"Nuevo Cliente",city:"Ciudad, Estado",stars:5,text:"Excelente servicio y atención."}])} style={{background:C.light,border:`2px dashed ${C.teal}`,color:C.teal,padding:"10px 20px",borderRadius:10,cursor:"pointer",fontFamily:"'Poppins',sans-serif",fontSize:13,fontWeight:600}}>+ Agregar testimonio</button></div>}
          {tab==="faq"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>FAQ</h2>{data.faq.map((item,i)=><div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:18,marginBottom:12}}><label style={lS}>Pregunta</label><input value={item.q} onChange={e=>{const c=[...data.faq];c[i]={...c[i],q:e.target.value};upd("faq",c);}} style={iS}/><label style={lS}>Respuesta</label><textarea rows={3} value={item.a} onChange={e=>{const c=[...data.faq];c[i]={...c[i],a:e.target.value};upd("faq",c);}} style={{...iS,resize:"vertical"}}/></div>)}<button onClick={()=>upd("faq",[...data.faq,{q:"Nueva pregunta",a:"Respuesta aquí."}])} style={{background:C.light,border:`2px dashed ${C.teal}`,color:C.teal,padding:"10px 20px",borderRadius:10,cursor:"pointer",fontFamily:"'Poppins',sans-serif",fontSize:13,fontWeight:600}}>+ Agregar pregunta</button></div>}
          {tab==="blog"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Blog / Revista</h2>{data.blog.map((post,i)=><div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:18,marginBottom:14}}><div style={{display:"flex",gap:10,marginBottom:10}}><div style={{flex:1}}><label style={lS}>Título</label><input value={post.title} onChange={e=>{const c=[...data.blog];c[i]={...c[i],title:e.target.value};upd("blog",c);}} style={iS}/></div><div style={{width:100}}><label style={lS}>Tag</label><input value={post.tag} onChange={e=>{const c=[...data.blog];c[i]={...c[i],tag:e.target.value};upd("blog",c);}} style={iS}/></div></div><label style={lS}>Extracto</label><textarea rows={3} value={post.excerpt} onChange={e=>{const c=[...data.blog];c[i]={...c[i],excerpt:e.target.value};upd("blog",c);}} style={{...iS,resize:"vertical"}}/></div>)}</div>}
          {tab==="compare"&&<div><h2 style={{fontFamily:"'Poppins',sans-serif",color:C.blue,fontSize:22,fontWeight:800,marginBottom:22}}>Comparador de Planes</h2>{data.comparePlans.map((p,i)=><div key={i} style={{background:C.white,border:`1px solid ${C.border}`,borderRadius:14,padding:18,marginBottom:14}}><label style={lS}>Nombre del plan</label><input value={p.name} onChange={e=>{const c=[...data.comparePlans];c[i]={...c[i],name:e.target.value};upd("comparePlans",c);}} style={iS}/><label style={lS}>Precio</label><input value={p.price} onChange={e=>{const c=[...data.comparePlans];c[i]={...c[i],price:e.target.value};upd("comparePlans",c);}} style={iS}/><label style={lS}>Incluye (uno por línea)</label><textarea rows={p.features.length+1} value={p.features.join("\n")} onChange={e=>{const c=[...data.comparePlans];c[i]={...c[i],features:e.target.value.split("\n").filter(x=>x)};upd("comparePlans",c);}} style={{...iS,resize:"vertical"}}/></div>)}</div>}
        </div>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App(){
  const [data,setData]=useState(()=>loadStored(DATA_STORAGE_KEY,DEFAULT));
  const [media,setMedia]=useState(()=>loadStored(MEDIA_STORAGE_KEY,DEFAULT_MEDIA));
  const [page,setPage]=useState("site");
  const adminEnabled = useMemo(()=>{
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    return import.meta.env.DEV || params.get("admin") === "1";
  },[]);

  useEffect(()=>{saveStored(DATA_STORAGE_KEY,data);},[data]);
  useEffect(()=>{saveStored(MEDIA_STORAGE_KEY,media);},[media]);

  const openAdmin=()=>{
    if(!adminEnabled){
      window.alert("Admin deshabilitado. Usa ?admin=1 para habilitar el acceso.");
      return;
    }
    if(!ADMIN_PIN && !import.meta.env.DEV){
      window.alert("Configura VITE_ADMIN_PIN para proteger el panel admin.");
      return;
    }
    if(import.meta.env.DEV){
      setPage("admin");
      return;
    }
    const provided = window.prompt("Ingresa el PIN de administrador");
    if(provided && provided === ADMIN_PIN){
      setPage("admin");
      return;
    }
    window.alert("PIN incorrecto.");
  };

  if(page==="admin") return <Admin data={data} setData={setData} media={media} setMedia={setMedia} setPage={setPage}/>;
  return(
    <div style={{background:C.offWhite}}>
      <Navbar d={data} setPage={setPage}/>
      <Hero d={data} media={media}/>
      <StatsBar/>
      <Gallery media={media}/>
      <Services d={data}/>
      <ComparePlans d={data}/>
      <Testimonials d={data}/>
      <Calculator d={data}/>
      <WhyUs d={data}/>
      <About d={data} media={media}/>
      <FAQ d={data}/>
      <Blog d={data}/>
      <CTABanner d={data}/>
      <Contact d={data}/>
      <Footer d={data}/>
      {adminEnabled && <button onClick={openAdmin} title="Admin" aria-label="Abrir panel de administración"
        style={{position:"fixed",bottom:28,right:28,width:54,height:54,borderRadius:"50%",background:`linear-gradient(135deg,${C.blue},${C.teal})`,border:"none",color:"#fff",fontSize:22,cursor:"pointer",boxShadow:"0 6px 24px rgba(45,81,141,.4)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",transition:"transform .2s"}}
        onMouseEnter={e=>e.currentTarget.style.transform="scale(1.1)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}
      >⚙️</button>}
    </div>
  );
}
