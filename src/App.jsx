import React, { useEffect, useMemo, useState } from "react";
import {
  Home, CalendarDays, ChartNoAxesCombined, GraduationCap, UserRound,
  Plus, Bell, BellRing, BookOpen, Dumbbell, BriefcaseBusiness, Heart,
  Users, Brain, Clock3, Check, ChevronRight, Settings, Trash2, Pencil,
  X, Volume2, VolumeX, Sun, Moon, Palette, HelpCircle, CalendarCheck,
  CircleHelp, AlarmClock, Sparkles, ClipboardCheck, TrendingUp, Menu
} from "lucide-react";

const STORAGE_KEY = "pulso-app-v1";
const PALETTES = [
  { name: "Rojo", colors: ["#F44336", "#EF9A9A", "#B71C1C"] },
  { name: "Naranja", colors: ["#FF9800", "#FFCC80", "#E65100"] },
  { name: "Amarillo", colors: ["#FDD835", "#FFF59D", "#F9A825"] },
  { name: "Verde", colors: ["#4CAF50", "#A5D6A7", "#1B5E20"] },
  { name: "Azul", colors: ["#2196F3", "#90CAF9", "#0D47A1"] },
  { name: "Morado", colors: ["#9C27B0", "#CE93D8", "#4A148C"] },
  { name: "Rosa", colors: ["#E91E63", "#F48FB1", "#880E4F"] },
  { name: "Turquesa", colors: ["#26A69A", "#80CBC4", "#00695C"] }
];
const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const CATEGORIES = ["Educación", "Ejercicio", "Trabajo", "Desarrollo personal", "Bienestar", "Vida social", "Otros"];
const ICONS = { Educación: BookOpen, Ejercicio: Dumbbell, Trabajo: BriefcaseBusiness, "Desarrollo personal": Brain, Bienestar: Heart, "Vida social": Users, Otros: Sparkles };
const initialState = {
  activities: [
    { id: crypto.randomUUID(), name: "Estudiar inglés", category: "Educación", start: "08:00", end: "09:00", days: ["Lun","Mar","Mié","Jue","Vie"], sound: true, notification: true, alarm: "both", score: null, date: null },
    { id: crypto.randomUUID(), name: "Ejercicio", category: "Ejercicio", start: "17:00", end: "18:00", days: ["Lun","Mié","Vie"], sound: true, notification: true, alarm: "start", score: null, date: null }
  ],
  theme: { color: "#4CAF50", mode: "dark" },
  closure: { auto: true, manual: true, time: "23:59" },
  settings: { sound: true, notifications: true }
};
function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialState;
    const parsed = JSON.parse(saved);
    return { ...initialState, ...parsed, theme: { ...initialState.theme, ...parsed.theme }, settings: { ...initialState.settings, ...parsed.settings }, closure: { ...initialState.closure, ...parsed.closure } };
  } catch { return initialState; }
}
const todayName = () => ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][new Date().getDay()];
const todayKey = () => new Date().toISOString().slice(0,10);
const average = values => values.length ? Math.round(values.reduce((a,b)=>a+b,0)/values.length) : null;

function App() {
  const [data, setData] = useState(loadState);
  const [page, setPage] = useState("Inicio");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [scoreId, setScoreId] = useState(null);
  const [scoreValue, setScoreValue] = useState(75);
  const [tutorial, setTutorial] = useState("Primeros pasos");
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [closeReview, setCloseReview] = useState(false);
  const [form, setForm] = useState(emptyForm());

  const color = data.theme.color;
  const dark = data.theme.mode === "dark";
  const day = todayName();
  const todayActivities = data.activities.filter(a => a.days.includes(day));
  const evaluated = todayActivities.filter(a => a.date === todayKey() && a.score !== null);
  const pending = todayActivities.filter(a => !(a.date === todayKey() && a.score !== null));
  const dayAverage = average(evaluated.map(a => a.score));
  const progress = todayActivities.length ? Math.round(evaluated.length / todayActivities.length * 100) : 0;
  const byCategory = useMemo(() => {
    const groups = {};
    data.activities.filter(a => a.date === todayKey() && a.score !== null).forEach(a => {
      (groups[a.category] ||= []).push(a.score);
    });
    return Object.entries(groups).map(([name, scores]) => ({ name, score: average(scores) }));
  }, [data.activities]);
  const categoryAverage = average(byCategory.map(x => x.score));

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`;
      if (data.closure.auto && time === data.closure.time && now.getSeconds() < 2) setCloseReview(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [data.closure]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  function emptyForm() {
    return { name:"", category:"Educación", start:"08:00", end:"09:00", days:["Lun","Mar","Mié","Jue","Vie"], sound:true, notification:true, alarm:"both" };
  }
  function openCreate(activity = null) {
    setEditing(activity);
    setForm(activity ? { ...activity } : emptyForm());
    setModal("activity");
  }
  function saveActivity(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.days.length) return;
    if (editing) setData(d => ({ ...d, activities: d.activities.map(a => a.id === editing.id ? { ...a, ...form, name:form.name.trim() } : a) }));
    else setData(d => ({ ...d, activities: [...d.activities, { ...form, id:crypto.randomUUID(), name:form.name.trim(), score:null, date:null }] }));
    setModal(null); setToast(editing ? "Actividad actualizada" : "Actividad creada");
  }
  function saveScore(id) {
    setData(d => ({ ...d, activities:d.activities.map(a => a.id === id ? { ...a, score:scoreValue, date:todayKey() } : a) }));
    setScoreId(null); setToast("Evaluación guardada");
  }
  function deleteActivity(id) {
    setData(d => ({ ...d, activities:d.activities.filter(a => a.id !== id) }));
    setToast("Actividad eliminada");
  }
  function toggleDay(dayName) {
    setForm(f => ({ ...f, days:f.days.includes(dayName) ? f.days.filter(x=>x!==dayName) : [...f.days,dayName] }));
  }
  function notify(title, body) {
    if ("Notification" in window && Notification.permission === "granted") new Notification(title,{body});
    else setToast(body);
  }
  async function enableNotifications() {
    if (!("Notification" in window)) return setToast("Este navegador no admite notificaciones web");
    const result = await Notification.requestPermission();
    setData(d => ({ ...d, settings:{ ...d.settings, notifications:result === "granted" } }));
    setToast(result === "granted" ? "Notificaciones autorizadas" : "Permiso de notificaciones no concedido");
  }
  function closeDay() {
    setCloseReview(false);
    setToast("Revisión diaria finalizada. Las actividades pendientes se conservarán.");
  }
  const nav = [
    ["Inicio",Home],["Rutina",CalendarDays],["Estadísticas",ChartNoAxesCombined],["Tutorial",GraduationCap],["Perfil",UserRound]
  ];

  return <div className={`app ${dark ? "dark" : "light"}`} style={{"--accent":color}}>
    <header className="topbar">
      <div className="brand">
        <img src="/apday-logo.png" alt="Logotipo de APDAY" />
        <div><strong>APDAY</strong><small>Tu progreso, hecho visible.</small></div>
      </div>
      <button className="icon-button mobile-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Abrir menú"><Menu size={20}/></button>
      <div className="top-actions">
        <span className="date-label">{new Intl.DateTimeFormat("es",{weekday:"long",day:"numeric",month:"long"}).format(new Date())}</span>
        <button className="icon-button" title="Notificaciones" onClick={enableNotifications}><Bell size={19}/></button>
      </div>
    </header>

    <div className="layout">
      <aside className={`sidebar ${menuOpen ? "show" : ""}`}>
        <div className="side-caption">MENÚ PRINCIPAL</div>
        {nav.map(([label,Icon]) => <button key={label} className={`nav-item ${page===label?"active":""}`} onClick={()=>{setPage(label);setMenuOpen(false);}}>
          <Icon size={19}/><span>{label}</span>{page===label && <i/>}
        </button>)}
        <div className="sidebar-bottom">
          <div className="mini-tip"><Sparkles size={17}/><b>Un paso a la vez</b><p>La constancia también incluye descansar y reajustar tus planes.</p></div>
          <small> APDAY · Versión 1.0</small>
        </div>
      </aside>

      <main className="content">
        {page === "Inicio" && <section>
          <div className="welcome-row"><div><span className="eyebrow">TU JORNADA</span><h1>Hola, vamos paso a paso.</h1><p className="muted">Organiza el día y registra cómo te fue.</p></div><div className="today-chip"><CalendarCheck size={17}/>{day}</div></div>
          <div className="summary-grid">
            <div className="panel progress-panel"><div><span className="eyebrow">ACTIVIDADES EVALUADAS</span><h2>{progress}%</h2><p className="muted">{evaluated.length} de {todayActivities.length} actividades registradas</p></div><div className="progress-ring" style={{"--progress":`${progress*3.6}deg`}}><div>{progress}%</div></div><div className="progress-track"><span style={{width:`${progress}%`}}/></div></div>
            <div className="panel metric"><span className="metric-icon"><ChartNoAxesCombined size={19}/></span><span className="eyebrow">PROMEDIO DEL DÍA</span><strong>{dayAverage === null ? "—" : `${dayAverage}/100`}</strong><small>{dayAverage === null ? "Aún no hay evaluaciones" : "Promedio de actividades evaluadas"}</small></div>
            <div className="panel metric"><span className="metric-icon"><Clock3 size={19}/></span><span className="eyebrow">PENDIENTES</span><strong>{pending.length}</strong><small>Actividades por revisar</small></div>
          </div>
          <div className="section-heading"><div><h2>Actividades de hoy</h2><p className="muted">Tus compromisos programados para este día.</p></div><button className="primary-button" onClick={()=>openCreate()}><Plus size={17}/> Nueva actividad</button></div>
          <div className="activity-list">
            {todayActivities.length === 0 && <div className="panel empty"><CalendarDays size={30}/><h3>Tu día está libre</h3><p>Crea una actividad para comenzar a organizar tu rutina.</p><button className="primary-button" onClick={()=>openCreate()}>Crear actividad</button></div>}
            {todayActivities.map(a => <ActivityCard key={a.id} activity={a} onScore={()=>{setScoreId(a.id);setScoreValue(a.score ?? 75)}} onEdit={()=>openCreate(a)} onDelete={()=>deleteActivity(a.id)}/>)}
          </div>
          <div className="bottom-callout panel"><div className="callout-icon"><ClipboardCheck size={20}/></div><div><b>¿Terminaste tu jornada?</b><p className="muted">Revisa las actividades que todavía no has evaluado.</p></div><button className="secondary-button" onClick={()=>setCloseReview(true)}>Revisar día</button></div>
        </section>}

        {page === "Rutina" && <section><div className="page-heading"><div><span className="eyebrow">ORGANIZACIÓN</span><h1>Mi rutina</h1><p className="muted">Administra tus actividades y horarios.</p></div><button className="primary-button" onClick={()=>openCreate()}><Plus size={17}/> Nueva actividad</button></div>
          <div className="panel routine-info"><CalendarDays/><div><b>Planificación flexible</b><p className="muted">Cada actividad puede repetirse ciertos días, tener su propio horario y configurar sus alarmas.</p></div></div>
          <div className="activity-list">{data.activities.map(a=><ActivityCard key={a.id} activity={a} onScore={()=>{setScoreId(a.id);setScoreValue(a.score ?? 75)}} onEdit={()=>openCreate(a)} onDelete={()=>deleteActivity(a.id)} showDays/>)}</div>
        </section>}

        {page === "Estadísticas" && <section><div className="page-heading"><div><span className="eyebrow">TU EVOLUCIÓN</span><h1>Estadísticas</h1><p className="muted">Comprende tus resultados sin reducir todo a un solo número.</p></div></div>
          <div className="summary-grid stats-grid"><div className="panel metric"><span className="eyebrow">PROMEDIO POR ACTIVIDAD</span><strong>{dayAverage===null?"—":`${dayAverage}%`}</strong><small>Cada actividad evaluada tiene el mismo peso.</small></div><div className="panel metric"><span className="eyebrow">PROMEDIO POR CATEGORÍA</span><strong>{categoryAverage===null?"—":`${categoryAverage}%`}</strong><small>Cada categoría con datos tiene el mismo peso.</small></div></div>
          <div className="panel chart-panel"><h2>Resultados por categoría · Hoy</h2>{byCategory.length===0?<p className="muted">Todavía no hay categorías evaluadas hoy. Cuando califiques actividades aparecerán aquí.</p>:byCategory.map(c=><div className="bar-row" key={c.name}><span>{c.name}</span><div className="bar-track"><i style={{width:`${c.score}%`}}/></div><b>{c.score}%</b></div>)}</div>
          <div className="panel note-panel"><HelpCircle size={19}/><p><b>¿Cómo se calculan?</b><br/>El promedio por actividad promedia todas las puntuaciones registradas. El promedio por categoría calcula primero la media de cada categoría y después promedia esas categorías. Las actividades pendientes no cuentan.</p></div>
        </section>}

        {page === "Tutorial" && <section><div className="page-heading"><div><span className="eyebrow">CENTRO DE AYUDA</span><h1>Tutorial</h1><p className="muted">Aprende cómo funciona cada botón y espacio de APDAY.</p></div><div className="help-badge"><GraduationCap size={22}/></div></div>
          <div className="tutorial-layout"><div className="panel tutorial-menu">{["Primeros pasos","Inicio y actividades","Crear una rutina","Calificar actividades","Alarmas y notificaciones","Estadísticas","Personalización","Cierre diario"].map(t=><button key={t} className={tutorial===t?"selected":""} onClick={()=>setTutorial(t)}>{t}<ChevronRight size={16}/></button>)}</div>
          <div className="panel tutorial-content"><span className="eyebrow">GUÍA PASO A PASO</span><h2>{tutorial}</h2><TutorialText topic={tutorial}/></div></div>
        </section>}

        {page === "Perfil" && <section><div className="page-heading"><div><span className="eyebrow">PREFERENCIAS</span><h1>Perfil y configuración</h1><p className="muted">Adapta la aplicación a tu forma de organizarte.</p></div></div>
          <div className="panel settings-panel"><div className="setting-title"><Palette/><div><h2>Color principal</h2><p className="muted">8 colores, cada uno con 3 variantes.</p></div></div>
            <div className="variant-row">{["Estándar","Claro","Oscuro"].map((v,i)=><button key={v} className={data.theme.variant===v?"chosen":""} onClick={()=>setData(d=>({...d,theme:{...d.theme,variant:v,color:PALETTES.find(p=>p.colors.includes(d.theme.color))?.colors[i] || PALETTES[3].colors[i]}}))}>{v}</button>)}</div>
            <div className="palette-grid">{PALETTES.map(p=><button key={p.name} className={`palette-option ${p.colors.includes(color)?"chosen":""}`} onClick={()=>setData(d=>({...d,theme:{...d.theme,color:p.colors[["Estándar","Claro","Oscuro"].indexOf(d.theme.variant||"Estándar")]}}))}><span style={{background:p.colors[["Estándar","Claro","Oscuro"].indexOf(data.theme.variant||"Estándar")]}}/><small>{p.name}</small></button>)}</div>
          </div>
          <div className="panel settings-panel"><div className="setting-title"><Settings/><div><h2>Apariencia</h2><p className="muted">Elige un fondo cómodo para leer.</p></div></div><div className="setting-row"><div><b>Modo oscuro</b><small>Fondo oscuro y texto claro.</small></div><button className={`switch ${dark?"on":""}`} onClick={()=>setData(d=>({...d,theme:{...d.theme,mode:dark?"light":"dark"}}))}><span/></button></div></div>
          <div className="panel settings-panel"><div className="setting-title"><BellRing/><div><h2>Alarmas y notificaciones</h2><p className="muted">Las alarmas se configuran también dentro de cada actividad.</p></div></div>
            <div className="setting-row"><div><b>Notificaciones del navegador</b><small>Solicitar permiso para avisos.</small></div><button className="secondary-button" onClick={enableNotifications}>Activar</button></div>
            <div className="setting-row"><div><b>Sonido global</b><small>Preferencia general de sonido.</small></div><button className={`switch ${data.settings.sound?"on":""}`} onClick={()=>setData(d=>({...d,settings:{...d.settings,sound:!d.settings.sound}}))}><span/></button></div>
          </div>
          <div className="panel settings-panel"><div className="setting-title"><CalendarCheck/><div><h2>Cierre diario</h2><p className="muted">La revisión automática se inicia a las 23:59, según el reloj del dispositivo.</p></div></div><div className="setting-row"><div><b>Cierre automático</b><small>Mostrar revisión al llegar la hora.</small></div><button className={`switch ${data.closure.auto?"on":""}`} onClick={()=>setData(d=>({...d,closure:{...d.closure,auto:!d.closure.auto}}))}><span/></button></div><div className="setting-row"><div><b>Hora de cierre</b><small>Hora local del dispositivo.</small></div><input className="time-input" type="time" value={data.closure.time} onChange={e=>setData(d=>({...d,closure:{...d.closure,time:e.target.value}}))}/></div></div>
        </section>}
      </main>
    </div>

    <nav className="mobile-nav">{nav.map(([label,Icon])=><button key={label} className={page===label?"active":""} onClick={()=>setPage(label)}><Icon size={19}/><small>{label}</small></button>)}</nav>

    {scoreId && <div className="overlay" onClick={()=>setScoreId(null)}><div className="modal score-modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">EVALUACIÓN MANUAL</span><h2>Calificar actividad</h2></div><button className="icon-button" onClick={()=>setScoreId(null)}><X/></button></div><p className="muted">Selecciona una puntuación de 0 a 100.</p><div className="score-number">{scoreValue}<small>/100</small></div><input className="score-slider" type="range" min="0" max="100" value={scoreValue} onChange={e=>setScoreValue(Number(e.target.value))} style={{accentColor:color}}/><div className="range-labels"><span>0 · No cumplida</span><span>100 · Cumplida</span></div><div className="modal-actions"><button className="secondary-button" onClick={()=>setScoreId(null)}>Dejar pendiente</button><button className="primary-button" onClick={()=>saveScore(scoreId)}>Guardar puntuación</button></div></div></div>}

    {modal==="activity" && <div className="overlay" onClick={()=>setModal(null)}><form className="modal activity-modal" onSubmit={saveActivity} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">PLANIFICACIÓN</span><h2>{editing?"Editar actividad":"Nueva actividad"}</h2></div><button type="button" className="icon-button" onClick={()=>setModal(null)}><X/></button></div>
      <label>Nombre de la actividad<input required maxLength="70" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Ej. Estudiar inglés"/></label>
      <label>Categoría<select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
      <div className="form-two"><label>Hora de inicio<input type="time" value={form.start} onChange={e=>setForm(f=>({...f,start:e.target.value}))}/></label><label>Hora de finalización<input type="time" value={form.end} onChange={e=>setForm(f=>({...f,end:e.target.value}))}/></label></div>
      <label>Días de repetición</label><div className="days-picker">{DAYS.map(d=><button type="button" key={d} className={form.days.includes(d)?"picked":""} onClick={()=>toggleDay(d)}>{d}</button>)}</div>
      <label>Momento de alarma<select value={form.alarm} onChange={e=>setForm(f=>({...f,alarm:e.target.value}))}><option value="both">Al comenzar y al terminar</option><option value="start">Solo al comenzar</option><option value="end">Solo al terminar</option><option value="none">Sin alarma</option></select></label>
      <div className="form-checks"><label><input type="checkbox" checked={form.sound} onChange={e=>setForm(f=>({...f,sound:e.target.checked}))}/> Alarma sonora</label><label><input type="checkbox" checked={form.notification} onChange={e=>setForm(f=>({...f,notification:e.target.checked}))}/> Notificación</label></div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(null)}>Cancelar</button><button type="submit" className="primary-button">Guardar actividad</button></div>
    </form></div>}

    {closeReview && <div className="overlay" onClick={()=>setCloseReview(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">CIERRE DIARIO</span><h2>Revisión de jornada</h2></div><button className="icon-button" onClick={()=>setCloseReview(false)}><X/></button></div><p className="muted">Estas actividades todavía no tienen evaluación. Puedes calificarlas ahora o dejarlas pendientes.</p>{pending.length===0?<p className="success-text">No tienes actividades pendientes.</p>:pending.map(a=><div className="pending-row" key={a.id}><div><b>{a.name}</b><small>{a.start}–{a.end}</small></div><button className="secondary-button" onClick={()=>{setCloseReview(false);setScoreId(a.id);setScoreValue(0)}}>Calificar</button></div>)}<div className="modal-actions"><button className="secondary-button" onClick={()=>setCloseReview(false)}>Seguir con mi día</button><button className="primary-button" onClick={closeDay}>Finalizar revisión</button></div></div></div>}
    {toast && <div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}

function ActivityCard({activity:a,onScore,onEdit,onDelete,showDays=false}) {
  const Icon = ICONS[a.category] || Sparkles;
  const scored = a.date === todayKey() && a.score !== null;
  return <article className="panel activity-card"><div className="activity-icon"><Icon size={21}/></div><div className="activity-main"><div className="activity-title"><h3>{a.name}</h3>{scored?<span className="status done">Evaluada · {a.score}/100</span>:<span className="status pending">Pendiente</span>}</div><div className="activity-meta"><span><Clock3 size={14}/>{a.start}–{a.end}</span><span>{a.category}</span>{showDays&&<span>{a.days.join(", ")}</span>}</div><div className="activity-meta"><span>{a.alarm==="both"?"Al comenzar y terminar":a.alarm==="start"?"Al comenzar":a.alarm==="end"?"Al terminar":"Sin alarma"}</span>{a.sound&&<span><Volume2 size={13}/> Sonido</span>}{a.notification&&<span><Bell size={13}/> Aviso</span>}</div></div><div className="activity-actions"><button className="small-action" title="Editar" onClick={onEdit}><Pencil size={16}/></button><button className="small-action danger" title="Eliminar" onClick={onDelete}><Trash2 size={16}/></button><button className="primary-button compact" onClick={onScore}>{scored?"Cambiar nota":"Calificar"}</button></div></article>;
}
function TutorialText({topic}) {
  const content = {
    "Primeros pasos":["APDAY te ayuda a convertir tus objetivos en actividades programadas y observables.","Empieza creando una actividad con nombre, categoría, horario y días de repetición.","Al terminar, entra en Calificar y registra tu puntuación de 0 a 100."],
    "Inicio y actividades":["Inicio muestra las actividades que corresponden al día actual.","Cada tarjeta presenta el horario, categoría, alarmas y estado de evaluación.","Usa Calificar para registrar cómo te fue; puedes dejar una actividad pendiente."],
    "Crear una rutina":["En Rutina, pulsa Nueva actividad.","Escribe el nombre, elige una categoría y establece la hora de inicio y finalización.","Selecciona los días en que se repetirá y configura las alarmas de esa actividad."],
    "Calificar actividades":["Pulsa Calificar en una tarjeta.","Mueve el control entre 0 y 100. La opción 0 está dentro del evaluador.","Guarda la puntuación. Las actividades pendientes no entran en los promedios."],
    "Alarmas y notificaciones":["Cada actividad puede avisar al comenzar, al terminar, en ambos momentos o no avisar.","Puedes activar sonido y notificaciones por separado.","La versión web necesita permiso del navegador y estar abierta para ejecutar recordatorios locales fiables."],
    "Estadísticas":["El promedio por actividad da el mismo peso a cada actividad evaluada.","El promedio por categoría da el mismo peso a cada categoría que tenga evaluaciones.","Esta primera versión muestra datos del día actual; el historial ampliado puede añadirse después."],
    "Personalización":["En Perfil puedes elegir entre ocho colores y tres variantes: estándar, clara y oscura.","El modo claro u oscuro se configura por separado.","Tus preferencias se guardan en este navegador."],
    "Cierre diario":["Puedes abrir Revisar día manualmente desde Inicio.","La revisión automática se activa a la hora configurada mientras la aplicación esté abierta.","En la revisión puedes calificar actividades o dejarlas pendientes."]
  };
  return <div className="tutorial-steps">{(content[topic]||content["Primeros pasos"]).map((line,i)=><div className="tutorial-step" key={line}><span>{i+1}</span><p>{line}</p></div>)}</div>;
}
export default App;