import { useState, useEffect, useRef } from "react";

const injectFonts = () => {
  if (document.getElementById("fitforge-fonts")) return;
  const l = document.createElement("link");
  l.id = "fitforge-fonts";
  l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap";
  document.head.appendChild(l);
  const s = document.createElement("style");
  s.id = "fitforge-styles";
  s.textContent = `
    .ff * { box-sizing: border-box; margin: 0; padding: 0; }
    .ff ::-webkit-scrollbar { width: 3px; height: 3px; }
    .ff ::-webkit-scrollbar-thumb { background: #f97316; border-radius: 99px; }
    .ff ::-webkit-scrollbar-track { background: transparent; }
    .ff-card { transition: transform 0.22s cubic-bezier(.4,0,.2,1), border-color 0.22s; }
    .ff-card:hover { transform: translateY(-3px); }
    .ff-day { transition: all 0.18s; }
    .ff-day:hover { transform: scale(1.06); }
    .ff-water { transition: all 0.15s; cursor: pointer; }
    .ff-water:hover { transform: scale(1.18); }
    .ff-water:active { transform: scale(0.88); }
    .ff-btn { transition: all 0.18s; }
    .ff-btn:hover { opacity: 0.85; }
    .ff-btn:active { transform: scale(0.97); }
    @keyframes ffFadeIn { from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)} }
    .ff-fade { animation: ffFadeIn 0.38s ease forwards; }
    @keyframes ffPop { from{opacity:0;transform:scale(0.88) translateY(-8px)}to{opacity:1;transform:scale(1) translateY(0)} }
    .ff-pop { animation: ffPop 0.28s cubic-bezier(.34,1.56,.64,1) forwards; }
    @keyframes ffPulse { 0%,100%{opacity:1}50%{opacity:0.55} }
    .ff-pulse { animation: ffPulse 1.6s infinite; }
    @keyframes ffSpin { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }
    .ff-spin { animation: ffSpin 1s linear infinite; }
    input[type=time] { color-scheme: dark; }
    select option { background: #1a1a2e; }
    @media (max-width: 520px) { .ff-stats-grid { grid-template-columns: repeat(2,1fr) !important; } }
  `;
  document.head.appendChild(s);
};

const DAYS_SHORT = ["SUN","MON","TUE","WED","THU","FRI","SAT"];

const WORKOUTS = {
  0: {
    focus: "Rest & Recovery", emoji: "🧘", shortEmoji: "🧘", color: "#818cf8", gradient: "135deg, #818cf822, #818cf808",
    isRest: true, exercises: [],
    cardio: [{ name:"Yoga Flow", dur:"30 min", intensity:"Low", cal:80, emoji:"🧘" },
              { name:"Light Stretching", dur:"20 min", intensity:"Low", cal:50, emoji:"🤸" }],
    tip:"Recovery is where growth happens. Focus on sleep, nutrition and mobility today.",
    badge:"REST DAY"
  },
  1: {
    focus: "Chest Day", emoji: "💪", shortEmoji: "💪", color: "#f97316", gradient: "135deg, #f9731622, #f9731608",
    exercises: [
      { name:"Barbell Bench Press", muscle:"Chest (Primary)", sets:4, reps:"8–10", weight:"60–80 kg", rest:"90 sec",
        vid:"gRVjAtPip0Y", emoji:"🏋️",
        tip:"Retract shoulder blades, slight arch, bar touches lower chest each rep. Control the descent.",
        diff:"Intermediate" },
      { name:"Incline Dumbbell Press", muscle:"Upper Chest", sets:3, reps:"10–12", weight:"22–30 kg each",rest:"75 sec",
        vid:"8iPEnn-ltC8", emoji:"📐",
        tip:"Set bench 30–45°. Elbows at 45° angle. Don't let them flare wide.",
        diff:"Beginner" },
      { name:"Cable Chest Fly", muscle:"Inner Chest", sets:3, reps:"12–15", weight:"15–20 kg/side",rest:"60 sec",
        vid:"Iwe6AmxVf7o", emoji:"🔗",
        tip:"Slight permanent bend in elbows. Prioritize the squeeze at center over heavy weight.",
        diff:"Beginner" },
      { name:"Decline Push-up", muscle:"Lower Chest", sets:3, reps:"15–20", weight:"Bodyweight",rest:"60 sec",
        vid:"SKPab2YC8BE", emoji:"⬇️",
        tip:"Feet elevated on bench. Keep core braced throughout the full range of motion.",
        diff:"Beginner" },
    ],
    cardio: [{ name:"Treadmill Run", dur:"20 min", intensity:"Moderate", cal:200, emoji:"🏃" }],
    tip:"Mind-muscle connection is everything on chest day. Visualize the pec squeezing on every rep!",
    badge:"PUSH"
  },
  2: {
    focus: "Back Day", emoji: "🏋️", shortEmoji: "🏋️", color: "#10b981", gradient: "135deg, #10b98122, #10b98108",
    exercises: [
      { name:"Conventional Deadlift", muscle:"Full Back / Hamstrings", sets:4, reps:"5–6", weight:"80–120 kg",rest:"2 min",
        vid:"op9kVnSso6Q", emoji:"⚡",
        tip:"Neutral spine, bar over mid-foot. Drive legs into floor first, then extend hips through.",
        diff:"Advanced" },
      { name:"Lat Pulldown", muscle:"Latissimus Dorsi", sets:4, reps:"10–12", weight:"50–70 kg",rest:"75 sec",
        vid:"CAwf7n6Luuc", emoji:"↘️",
        tip:"Lean back 15°. Pull to upper chest. Squeeze lats hard at the bottom position.",
        diff:"Beginner" },
      { name:"Barbell Bent-over Row", muscle:"Mid Back / Rhomboids", sets:3, reps:"8–10", weight:"60–80 kg",rest:"90 sec",
        vid:"FWJR5Ve8bnQ", emoji:"🔄",
        tip:"Hinge hips 45°. Pull bar to belly button. Lead with your elbows, not hands.",
        diff:"Intermediate" },
      { name:"Seated Cable Row", muscle:"Mid Back / Traps", sets:3, reps:"12–15", weight:"40–60 kg",rest:"60 sec",
        vid:"GZbfZ033f74", emoji:"🎯",
        tip:"Full stretch forward on each rep. Pull to navel. Squeeze shoulder blades at the peak.",
        diff:"Beginner" },
    ],
    cardio: [{ name:"Rowing Machine", dur:"15 min", intensity:"Moderate", cal:180, emoji:"🚣" }],
    tip:"Imagine your hands as hooks — pull with your elbows to activate your lats properly.",
    badge:"PULL"
  },
  3: {
    focus: "Leg Day", emoji: "🦵", shortEmoji: "🦵", color: "#ef4444", gradient: "135deg, #ef444422, #ef444408",
    exercises: [
      { name:"Barbell Back Squat", muscle:"Quads, Glutes, Core", sets:4, reps:"8–10", weight:"70–100 kg",rest:"2 min",
        vid:"ultWZbUMPL8", emoji:"👑",
        tip:"Chest up, knees track over toes. Hit parallel. Breathe in at top, exhale driving up.",
        diff:"Intermediate" },
      { name:"Romanian Deadlift", muscle:"Hamstrings / Glutes", sets:3, reps:"10–12", weight:"60–80 kg",rest:"90 sec",
        vid:"JCXUYuzwNrM", emoji:"🔧",
        tip:"Bar stays close to legs. Hinge — don't squat. Feel the hamstring stretch at the bottom.",
        diff:"Intermediate" },
      { name:"Leg Press", muscle:"Quadriceps", sets:3, reps:"12–15", weight:"100–150 kg",rest:"75 sec",
        vid:"IZxyjW7MPJQ", emoji:"🏗️",
        tip:"Feet shoulder-width. Full depth. Never lock your knees at the top.",
        diff:"Beginner" },
      { name:"Standing Calf Raise", muscle:"Gastrocnemius", sets:4, reps:"15–20", weight:"60–80 kg",rest:"60 sec",
        vid:"gwLzBJYoWlI", emoji:"📈",
        tip:"Full stretch at bottom. Pause. Contract hard at top. Slow tempo — calves respond to time under tension.",
        diff:"Beginner" },
    ],
    cardio: [{ name:"Stair Climber", dur:"20 min", intensity:"High", cal:250, emoji:"🏔️" }],
    tip:"Legs = 60% of your muscle mass. Heavy leg sessions spike testosterone and burn the most fat.",
    badge:"LEGS"
  },
  4: {
    focus: "Shoulders", emoji: "🔝", shortEmoji: "🔝", color: "#a78bfa", gradient: "135deg, #a78bfa22, #a78bfa08",
    exercises: [
      { name:"Overhead Press", muscle:"Anterior Deltoid", sets:4, reps:"8–10", weight:"40–60 kg",rest:"90 sec",
        vid:"2yjwXTZQDDI", emoji:"🚀",
        tip:"Brace core. Bar starts at chin height. Elbows slightly forward, not flared.",
        diff:"Intermediate" },
      { name:"Dumbbell Lateral Raise", muscle:"Medial Deltoid", sets:4, reps:"12–15", weight:"8–15 kg each",rest:"60 sec",
        vid:"3VcKaXpzqRo", emoji:"↔️",
        tip:"Lead with elbows. Slight forward lean at hips. Pause at shoulder height for 1s.",
        diff:"Beginner" },
      { name:"Rear Delt Fly", muscle:"Posterior Deltoid", sets:3, reps:"12–15", weight:"8–12 kg each",rest:"60 sec",
        vid:"EA7u4Q_8HQ0", emoji:"🦅",
        tip:"Bent 90° forward. Wide arc. Feel the rear delt contract at the peak.",
        diff:"Beginner" },
      { name:"Barbell Shrug", muscle:"Trapezius", sets:3, reps:"12–15", weight:"80–100 kg",rest:"60 sec",
        vid:"cJRVVxmytaM", emoji:"⬆️",
        tip:"Straight up — no rolling motion. Hold the top for 1 second every rep.",
        diff:"Beginner" },
    ],
    cardio: [{ name:"Cycling", dur:"20 min", intensity:"Moderate", cal:180, emoji:"🚴" }],
    tip:"Big shoulders create the V-taper. Train all 3 deltoid heads every session!",
    badge:"PUSH"
  },
  5: {
    focus: "Arms Day", emoji: "💥", shortEmoji: "💥", color: "#fbbf24", gradient: "135deg, #fbbf2422, #fbbf2408",
    exercises: [
      { name:"Barbell Bicep Curl", muscle:"Biceps Brachii", sets:4, reps:"10–12", weight:"30–50 kg",rest:"75 sec",
        vid:"ykJmrZ5v0Oo", emoji:"💪",
        tip:"No swinging. Full extension at bottom. Squeeze hard at the top. Slow negative.",
        diff:"Beginner" },
      { name:"Hammer Curl", muscle:"Brachialis / Brachioradialis", sets:3, reps:"12–15", weight:"15–22 kg each",rest:"60 sec",
        vid:"zC3nLlEvin4", emoji:"🔨",
        tip:"Neutral grip thumbs up. Builds arm thickness. Controlled tempo both ways.",
        diff:"Beginner" },
      { name:"Tricep Rope Pushdown", muscle:"Triceps (Lateral Head)", sets:4, reps:"12–15", weight:"25–40 kg",rest:"60 sec",
        vid:"vB5OHsJ3EME", emoji:"🎗️",
        tip:"Spread rope at bottom. Elbows pinned to sides. Full extension on every rep.",
        diff:"Beginner" },
      { name:"Skull Crusher", muscle:"Triceps (Long Head)", sets:3, reps:"10–12", weight:"30–40 kg",rest:"75 sec",
        vid:"d_KZxkY_0cM", emoji:"💀",
        tip:"Lower bar slowly to forehead. Elbows stay pointed to ceiling. Explosive press up.",
        diff:"Intermediate" },
    ],
    cardio: [{ name:"Jump Rope", dur:"15 min", intensity:"High", cal:200, emoji:"🪢" }],
    tip:"Triceps = 2/3 of your arm. Don't skip them if you want bigger arms!",
    badge:"ARMS"
  },
  6: {
    focus: "Core & Cardio", emoji: "🔥", shortEmoji: "🔥", color: "#22d3ee", gradient: "135deg, #22d3ee22, #22d3ee08",
    exercises: [
      { name:"Dead Bug", muscle:"Deep Core Stabilizers", sets:3, reps:"10 each side", weight:"Bodyweight",rest:"45 sec",
        vid:"pSHjTRCQxIw", emoji:"🐛",
        tip:"Low back pressed to floor the entire time. Slow and deliberate. No rushing.",
        diff:"Beginner" },
      { name:"Hanging Leg Raise", muscle:"Lower Abdominals", sets:4, reps:"12–15", weight:"Bodyweight",rest:"60 sec",
        vid:"hdng3Nm1x_E", emoji:"🙌",
        tip:"No swinging. Tuck pelvis at the top. Slow negative for maximum tension.",
        diff:"Intermediate" },
      { name:"Russian Twist", muscle:"Obliques", sets:3, reps:"20 each side", weight:"10–20 kg plate",rest:"45 sec",
        vid:"wkD8rjkodUI", emoji:"🔄",
        tip:"Feet off ground. Rotate from your core — not just your arms. Touch floor each side.",
        diff:"Beginner" },
      { name:"Cable Crunch", muscle:"Upper Abdominals", sets:3, reps:"15–20", weight:"30–50 kg",rest:"45 sec",
        vid:"AV5PmR6SCKo", emoji:"⚡",
        tip:"Kneel facing cable. Round spine down fully. Full contraction at the bottom.",
        diff:"Beginner" },
    ],
    cardio: [
      { name:"HIIT Sprint Intervals", dur:"20 min", intensity:"Very High", cal:300, emoji:"⚡" },
      { name:"Cool-down Walk", dur:"10 min", intensity:"Low", cal:40, emoji:"🚶" }
    ],
    tip:"Saturday HIIT + core maximizes weekend calorie burn before your Sunday rest day.",
    badge:"CORE"
  }
};

const INTENSITY_COLORS = { "Low":"#10b981","Moderate":"#f59e0b","High":"#ef4444","Very High":"#dc2626" };
const DIFF_COLORS = { "Beginner":"#10b981","Intermediate":"#f59e0b","Advanced":"#ef4444" };

export default function FitForge() {
  injectFonts();
  const todayIdx = new Date().getDay();
  const [activeDay, setActiveDay] = useState(todayIdx);
  const [gymTime, setGymTime] = useState("06:30");
  const [editTime, setEditTime] = useState(false);
  const [waterCount, setWaterCount] = useState(0);
  const [completed, setCompleted] = useState({});
  const [videoModal, setVideoModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [reminderSecs, setReminderSecs] = useState(1800);
  const [countdown, setCountdown] = useState(null);
  const [animKey, setAnimKey] = useState(0);
  const [tab, setTab] = useState("workout");
  const timerRef = useRef(null);
  const timeInputRef = useRef(null);

  const W = WORKOUTS[activeDay];
  const dayCompleted = completed[activeDay] || {};
  const totalEx = W.exercises.length;
  const doneEx = Object.values(dayCompleted).filter(Boolean).length;
  const progress = totalEx > 0 ? (doneEx / totalEx) * 100 : 0;

  useEffect(() => {
    if (countdown === null) { clearInterval(timerRef.current); return; }
    timerRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(timerRef.current);
          showToast("💧 Time to drink water! Stay hydrated!", "#0ea5e9");
          return null;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [countdown]);

  const showToast = (msg, color = "#f97316") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 4500);
  };

  const toggleEx = (day, idx) => {
    setCompleted(prev => ({
      ...prev,
      [day]: { ...(prev[day] || {}), [idx]: !prev[day]?.[idx] }
    }));
    const newDone = !(completed[day]?.[idx]);
    if (newDone) showToast("✅ Exercise marked complete!", W.color);
  };

  const tapWater = (i) => {
    const newCount = i < waterCount ? i : i + 1;
    setWaterCount(newCount);
    if (newCount === 8) showToast("🎉 Daily hydration goal reached! Amazing!", "#06b6d4");
    else if (newCount > waterCount) showToast(`💧 Glass ${newCount} of 8 logged!`, "#0ea5e9");
  };

  const fmtCD = (s) => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

  const switchDay = (i) => { setActiveDay(i); setTab("workout"); setAnimKey(k => k+1); };

  const S = {
    root: { background:"#06060f", minHeight:"100vh", fontFamily:"'Plus Jakarta Sans', sans-serif", color:"#fff", overflowX:"hidden", maxWidth:"100vw" },
    page: { maxWidth:520, margin:"0 auto", padding:"0 14px 60px" },
  };

  return (
    <div className="ff" style={S.root}>

      {/* Toast */}
      {toast && (
        <div className="ff-pop" style={{ position:"fixed", top:16, left:"50%", transform:"translateX(-50%)", background:toast.color, padding:"10px 22px", borderRadius:99, zIndex:9999, fontWeight:700, fontSize:14, boxShadow:`0 6px 30px ${toast.color}60`, whiteSpace:"nowrap", color:"#fff" }}>
          {toast.msg}
        </div>
      )}

      {/* Video Modal */}
      {videoModal && (
        <div onClick={() => setVideoModal(null)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.88)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, backdropFilter:"blur(12px)", padding:16 }}>
          <div className="ff-pop" onClick={e=>e.stopPropagation()} style={{ background:"#0f0f1f", border:"1px solid #2a2a3f", borderRadius:22, overflow:"hidden", width:"100%", maxWidth:500 }}>
            <div style={{ padding:"16px 18px 12px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontFamily:"'Bebas Neue'", fontSize:24, letterSpacing:1.5, color:"#fff" }}>{videoModal.name}</div>
                <div style={{ fontSize:12, color:"#666", marginTop:2 }}>{videoModal.muscle} · {videoModal.diff}</div>
              </div>
              <button onClick={()=>setVideoModal(null)} style={{ background:"#1e1e30", border:"none", color:"#888", width:34, height:34, borderRadius:9, cursor:"pointer", fontSize:17, fontFamily:"inherit" }}>✕</button>
            </div>
            <div onClick={()=>window.open(`https://www.youtube.com/watch?v=${videoModal.vid}`,"_blank")}
              style={{ position:"relative", paddingTop:"56.25%", background:"#000", cursor:"pointer" }}>
              <img src={`https://img.youtube.com/vi/${videoModal.vid}/maxresdefault.jpg`} alt={videoModal.name}
                style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }}
                onError={e=>{e.target.src=`https://img.youtube.com/vi/${videoModal.vid}/hqdefault.jpg`;}} />
              <div style={{ position:"absolute", inset:0, background:"rgba(0,0,0,0.42)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <div style={{ width:62, height:62, background:"#ff0000", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, boxShadow:"0 4px 22px rgba(255,0,0,0.5)" }}>▶</div>
              </div>
              <div style={{ position:"absolute", bottom:10, left:"50%", transform:"translateX(-50%)", background:"rgba(0,0,0,0.8)", padding:"5px 14px", borderRadius:99, fontSize:11, fontWeight:700, whiteSpace:"nowrap", letterSpacing:0.5 }}>TAP TO WATCH ON YOUTUBE →</div>
            </div>
            <div style={{ padding:"14px 18px 18px" }}>
              <div style={{ fontSize:13, color:"#999", lineHeight:1.65, marginBottom:12 }}>
                <span style={{ color:W.color, fontWeight:700 }}>Pro Tip: </span>{videoModal.tip}
              </div>
              <button className="ff-btn" onClick={()=>window.open(`https://www.youtube.com/watch?v=${videoModal.vid}`,"_blank")}
                style={{ width:"100%", padding:"11px", borderRadius:12, background:"#ff0000", border:"none", color:"#fff", fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:0.3 }}>
                ▶ Watch Full Tutorial on YouTube
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{ background:`linear-gradient(180deg, rgba(249,115,22,0.12) 0%, transparent 100%)`, borderBottom:"1px solid #151525", padding:"18px 14px 0" }}>
        <div style={{ maxWidth:520, margin:"0 auto" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
            <div>
              <div style={{ fontFamily:"'Bebas Neue'", fontSize:34, letterSpacing:2.5, lineHeight:1 }}>
                <span style={{ color:"#f97316" }}>FIT</span><span style={{ color:"#fff" }}>FORGE</span>
              </div>
              <div style={{ fontSize:12, color:"#555", marginTop:3 }}>
                {new Date().toLocaleDateString("en-IN",{weekday:"long", month:"long", day:"numeric"})}
              </div>
            </div>
            <div style={{ background:"#10101e", borderRadius:14, padding:"10px 14px", border:"1px solid #1e1e35", textAlign:"center", minWidth:110, cursor:"pointer" }}
              onClick={()=>{ setEditTime(true); setTimeout(()=>timeInputRef.current?.focus(),50); }}>
              <div style={{ fontSize:9, color:"#555", fontWeight:700, letterSpacing:1, marginBottom:3 }}>GYM TIME</div>
              {editTime
                ? <input ref={timeInputRef} type="time" value={gymTime} onChange={e=>setGymTime(e.target.value)} onBlur={()=>setEditTime(false)}
                    style={{ background:"none", border:"none", color:"#f97316", fontWeight:800, fontSize:17, outline:"none", fontFamily:"inherit", width:80, textAlign:"center" }} />
                : <div style={{ color:"#f97316", fontWeight:800, fontSize:17, letterSpacing:0.5 }}>⏰ {gymTime}</div>
              }
              <div style={{ fontSize:9, color:"#444", marginTop:2 }}>tap to edit</div>
            </div>
          </div>

          {/* Day Selector */}
          <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:14 }}>
            {DAYS_SHORT.map((d,i) => {
              const w = WORKOUTS[i];
              const active = activeDay === i;
              const isToday = todayIdx === i;
              return (
                <button key={i} className="ff-day" onClick={()=>switchDay(i)} style={{
                  flex:"0 0 auto", padding:"9px 10px", borderRadius:14, cursor:"pointer",
                  border: active ? `2px solid ${w.color}` : "2px solid #151525",
                  background: active ? `${w.color}1a` : "#0d0d1a",
                  color: active ? w.color : "#444", fontWeight: active ? 700 : 500, fontSize:11,
                  fontFamily:"'Plus Jakarta Sans',sans-serif", position:"relative", outline:"none"
                }}>
                  <div style={{ fontSize:16, marginBottom:3 }}>{w.shortEmoji}</div>
                  <div>{d}</div>
                  {isToday && <div style={{ position:"absolute", top:4, right:4, width:5, height:5, borderRadius:"50%", background:"#f97316" }} />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main */}
      <div key={animKey} className="ff-fade" style={S.page}>

        {/* Hero Card */}
        <div style={{ background:`linear-gradient(${W.gradient})`, border:`1px solid ${W.color}33`, borderRadius:22, padding:"20px 18px", marginTop:18, marginBottom:18 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                <span style={{ fontSize:10, fontWeight:700, letterSpacing:1.2, color:W.color, background:`${W.color}22`, padding:"3px 9px", borderRadius:99, border:`1px solid ${W.color}44` }}>{W.badge || "TODAY"}</span>
              </div>
              <div style={{ fontFamily:"'Bebas Neue'", fontSize:38, letterSpacing:2.5, lineHeight:1, color:"#fff" }}>{W.focus}</div>
              <div style={{ fontSize:13, color:"#666", marginTop:6 }}>
                {W.isRest ? "🌿 Active recovery day" : `${totalEx} exercises · ${W.cardio.length} cardio · ${[...W.exercises,...W.cardio].reduce((a,_)=>a,0)>=0?"Full session":""}`}
              </div>
            </div>
            <div style={{ fontSize:52, lineHeight:1 }}>{W.emoji}</div>
          </div>

          {!W.isRest && totalEx > 0 && (
            <div style={{ marginTop:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"#555", marginBottom:5, fontWeight:600, letterSpacing:0.5 }}>
                <span>PROGRESS</span>
                <span style={{ color:W.color }}>{doneEx}/{totalEx} done</span>
              </div>
              <div style={{ background:"#1a1a2e", borderRadius:99, height:7, overflow:"hidden" }}>
                <div style={{ width:`${progress}%`, height:"100%", background:`linear-gradient(90deg,${W.color},${W.color}99)`, borderRadius:99, transition:"width 0.45s ease" }} />
              </div>
              {progress === 100 && (
                <div style={{ marginTop:8, textAlign:"center", fontSize:13, color:W.color, fontWeight:700 }}>🎉 Workout complete! Amazing work!</div>
              )}
            </div>
          )}

          <div style={{ marginTop:14, background:"rgba(0,0,0,0.28)", borderRadius:12, padding:"10px 13px", fontSize:12.5, color:"#888", lineHeight:1.6 }}>
            💡 {W.tip}
          </div>
        </div>

        {/* Tab Nav */}
        <div style={{ display:"flex", gap:6, marginBottom:18, background:"#0d0d1a", borderRadius:14, padding:5 }}>
          {["workout","cardio","hydration"].map(t=>(
            <button key={t} onClick={()=>setTab(t)} style={{
              flex:1, padding:"8px 6px", borderRadius:10, border:"none", cursor:"pointer", fontWeight:600,
              fontSize:12, fontFamily:"'Plus Jakarta Sans',sans-serif", letterSpacing:0.3,
              background: tab===t ? W.color : "transparent",
              color: tab===t ? "#fff" : "#444", transition:"all 0.2s", textTransform:"capitalize"
            }}>{t==="workout"?"💪 Workout":t==="cardio"?"🏃 Cardio":"💧 Hydration"}</button>
          ))}
        </div>

        {/* WORKOUT TAB */}
        {tab==="workout" && (
          <>
            {W.isRest ? (
              <div style={{ textAlign:"center", padding:"40px 20px" }}>
                <div style={{ fontSize:64, marginBottom:16 }}>🧘‍♂️</div>
                <div style={{ fontFamily:"'Bebas Neue'", fontSize:26, letterSpacing:2, color:"#818cf8", marginBottom:10 }}>REST & RECOVER</div>
                <div style={{ fontSize:14, color:"#555", lineHeight:1.7, maxWidth:280, margin:"0 auto" }}>
                  Your muscles grow during rest, not during training. Prioritize sleep, nutrition and light movement today.
                </div>
              </div>
            ) : (
              <>
                <div style={{ fontFamily:"'Bebas Neue'", fontSize:20, letterSpacing:2, marginBottom:12, color:"#fff", opacity:0.5 }}>STRENGTH EXERCISES</div>
                {W.exercises.map((ex,i) => {
                  const done = dayCompleted[i];
                  return (
                    <div key={i} className="ff-card" style={{
                      background: done ? `${W.color}10` : "#0d0d1a",
                      border: done ? `1px solid ${W.color}55` : "1px solid #151525",
                      borderRadius:18, padding:"16px", marginBottom:12, opacity: done ? 0.72 : 1
                    }}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
                        <div style={{ flex:1, marginRight:10 }}>
                          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <span style={{ fontSize:18 }}>{ex.emoji}</span>
                            <span style={{ fontWeight:700, fontSize:15.5 }}>{ex.name}</span>
                            {done && <span style={{ color:"#10b981", fontSize:15 }}>✓</span>}
                          </div>
                          <div style={{ fontSize:11, color:"#555", marginTop:2 }}>{ex.muscle}</div>
                        </div>
                        <span style={{ fontSize:10, fontWeight:700, padding:"3px 9px", borderRadius:99, flexShrink:0,
                          background:`${DIFF_COLORS[ex.diff]}1a`, color:DIFF_COLORS[ex.diff], border:`1px solid ${DIFF_COLORS[ex.diff]}33` }}>
                          {ex.diff}
                        </span>
                      </div>

                      <div className="ff-stats-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:7, marginBottom:12 }}>
                        {[{l:"SETS",v:ex.sets},{l:"REPS",v:ex.reps},{l:"WEIGHT",v:ex.weight},{l:"REST",v:ex.rest}].map(s=>(
                          <div key={s.l} style={{ background:"#080814", borderRadius:10, padding:"8px 5px", textAlign:"center", border:"1px solid #151525" }}>
                            <div style={{ fontSize:9, color:"#444", fontWeight:700, letterSpacing:0.6 }}>{s.l}</div>
                            <div style={{ fontSize:11.5, fontWeight:700, color:W.color, marginTop:3 }}>{s.v}</div>
                          </div>
                        ))}
                      </div>

                      <div style={{ display:"flex", gap:7 }}>
                        <button className="ff-btn" onClick={()=>setVideoModal(ex)} style={{
                          flex:1, padding:"9px 8px", borderRadius:10, border:"1px solid #1e1e30",
                          background:"#111120", color:"#ccc", cursor:"pointer", fontSize:12, fontWeight:600,
                          fontFamily:"'Plus Jakarta Sans',sans-serif", display:"flex", alignItems:"center", justifyContent:"center", gap:6
                        }}>
                          <span style={{ color:"#ff4444" }}>▶</span> Watch Tutorial
                        </button>
                        <button className="ff-btn" onClick={()=>toggleEx(activeDay,i)} style={{
                          padding:"9px 14px", borderRadius:10, cursor:"pointer", fontSize:12, fontWeight:700,
                          border: done ? `1px solid ${W.color}` : "1px solid #1e1e30",
                          background: done ? `${W.color}25` : "#111120",
                          color: done ? W.color : "#555", fontFamily:"'Plus Jakarta Sans',sans-serif", transition:"all 0.2s"
                        }}>
                          {done ? "✓ Done" : "Mark Done"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </>
        )}

        {/* CARDIO TAB */}
        {tab==="cardio" && (
          <>
            <div style={{ fontFamily:"'Bebas Neue'", fontSize:20, letterSpacing:2, marginBottom:12, color:"#fff", opacity:0.5 }}>CARDIO SESSION</div>
            {W.cardio.map((c,i)=>(
              <div key={i} className="ff-card" style={{ background:"#0d0d1a", border:"1px solid #151525", borderRadius:18, padding:"16px 18px", marginBottom:10, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                  <div style={{ fontSize:36, lineHeight:1 }}>{c.emoji}</div>
                  <div>
                    <div style={{ fontWeight:700, fontSize:15 }}>{c.name}</div>
                    <div style={{ fontSize:12, color:"#555", marginTop:3 }}>{c.dur}</div>
                  </div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:10, fontWeight:700, padding:"3px 9px", borderRadius:99, marginBottom:5,
                    background:`${INTENSITY_COLORS[c.intensity]}1a`, color:INTENSITY_COLORS[c.intensity],
                    border:`1px solid ${INTENSITY_COLORS[c.intensity]}33` }}>{c.intensity}</div>
                  <div style={{ fontSize:14, color:"#f97316", fontWeight:800 }}>~{c.cal} cal</div>
                </div>
              </div>
            ))}

            {/* Weekly cardio summary */}
            <div style={{ marginTop:18, background:"#0d0d1a", border:"1px solid #151525", borderRadius:18, padding:"16px 18px" }}>
              <div style={{ fontFamily:"'Bebas Neue'", fontSize:18, letterSpacing:2, marginBottom:12, color:"#fff", opacity:0.6 }}>WEEKLY CALORIE BURN</div>
              {DAYS_SHORT.map((d,i)=>{
                const totalCal = WORKOUTS[i].cardio.reduce((acc,c)=>acc+c.cal,0) + (WORKOUTS[i].isRest?0:WORKOUTS[i].exercises.length*35);
                const maxCal = 550;
                return (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:7 }}>
                    <div style={{ fontSize:11, fontWeight:600, color: i===todayIdx?"#f97316":"#444", width:30 }}>{d}</div>
                    <div style={{ flex:1, background:"#151525", borderRadius:99, height:7, overflow:"hidden" }}>
                      <div style={{ width:`${(totalCal/maxCal)*100}%`, height:"100%", background: i===todayIdx?`linear-gradient(90deg,#f97316,#fbbf24)`:WORKOUTS[i].color, borderRadius:99 }} />
                    </div>
                    <div style={{ fontSize:11, color:"#555", width:55, textAlign:"right" }}>{WORKOUTS[i].isRest?"Rest":`~${totalCal} cal`}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* HYDRATION TAB */}
        {tab==="hydration" && (
          <>
            {/* Big water visual */}
            <div style={{ background:"linear-gradient(135deg, rgba(6,182,212,0.12), rgba(14,165,233,0.06))", border:"1px solid rgba(6,182,212,0.2)", borderRadius:22, padding:"22px 18px", marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                <div>
                  <div style={{ fontFamily:"'Bebas Neue'", fontSize:26, letterSpacing:2, color:"#fff" }}>💧 HYDRATION</div>
                  <div style={{ fontSize:13, color:"#555", marginTop:3 }}>Daily goal: 8 glasses (2L)</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:36, fontWeight:800, color:"#22d3ee", lineHeight:1 }}>{waterCount}<span style={{ fontSize:18, color:"#555" }}>/8</span></div>
                  <div style={{ fontSize:12, color:"#22d3ee", fontWeight:600 }}>{Math.round((waterCount/8)*100)}% complete</div>
                </div>
              </div>

              {/* Water bottle fill visual */}
              <div style={{ display:"flex", justifyContent:"center", marginBottom:18 }}>
                <div style={{ width:70, height:130, position:"relative", borderRadius:"8px 8px 16px 16px", border:"2px solid rgba(6,182,212,0.35)", overflow:"hidden", background:"rgba(6,182,212,0.04)" }}>
                  <div style={{ position:"absolute", bottom:0, left:0, right:0, height:`${(waterCount/8)*100}%`, background:"linear-gradient(180deg,rgba(34,211,238,0.7),rgba(6,182,212,0.5))", transition:"height 0.5s ease", borderRadius:"0 0 13px 13px" }} />
                  <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28 }}>💧</div>
                </div>
              </div>

              {/* Glass buttons */}
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, justifyContent:"center", marginBottom:14 }}>
                {Array.from({length:8}).map((_,i)=>(
                  <button key={i} className="ff-water" onClick={()=>tapWater(i)} style={{
                    width:46, height:46, borderRadius:12, border:"none", background: i<waterCount?"rgba(6,182,212,0.3)":"#151525",
                    fontSize:20, cursor:"pointer", outline:"none", display:"flex", alignItems:"center", justifyContent:"center"
                  }}>
                    {i<waterCount ? "💧" : <span style={{ opacity:0.25, fontSize:22 }}>○</span>}
                  </button>
                ))}
              </div>

              <div style={{ background:"rgba(0,0,0,0.25)", borderRadius:12, height:8, overflow:"hidden" }}>
                <div style={{ width:`${(waterCount/8)*100}%`, height:"100%", background:"linear-gradient(90deg,#0ea5e9,#22d3ee)", borderRadius:99, transition:"width 0.45s ease" }} />
              </div>
            </div>

            {/* Reminder Control */}
            <div style={{ background:"#0d0d1a", border:"1px solid #151525", borderRadius:18, padding:"16px 18px" }}>
              <div style={{ fontFamily:"'Bebas Neue'", fontSize:18, letterSpacing:2, marginBottom:12, color:"#fff", opacity:0.6 }}>⏰ REMINDER TIMER</div>

              <div style={{ display:"flex", gap:8, marginBottom:12 }}>
                {[15,20,30,45,60].map(m=>(
                  <button key={m} className="ff-btn" onClick={()=>setReminderSecs(m*60)} style={{
                    flex:1, padding:"8px 4px", borderRadius:10, border: reminderSecs===m*60?"1px solid #22d3ee":"1px solid #1e1e30",
                    background: reminderSecs===m*60?"rgba(34,211,238,0.15)":"#111120",
                    color: reminderSecs===m*60?"#22d3ee":"#555", cursor:"pointer", fontSize:11, fontWeight:700,
                    fontFamily:"'Plus Jakarta Sans',sans-serif"
                  }}>{m}m</button>
                ))}
              </div>

              {countdown !== null && (
                <div style={{ textAlign:"center", marginBottom:10 }}>
                  <div className={countdown < 60 ? "ff-pulse" : ""} style={{ fontFamily:"'Bebas Neue'", fontSize:42, letterSpacing:3, color:"#22d3ee", lineHeight:1 }}>{fmtCD(countdown)}</div>
                  <div style={{ fontSize:11, color:"#555", marginTop:2 }}>until next reminder</div>
                </div>
              )}

              <div style={{ display:"flex", gap:8 }}>
                <button className="ff-btn" onClick={()=>setCountdown(reminderSecs)} style={{
                  flex:1, padding:"11px", borderRadius:12, border:"none", background: countdown!==null?"#1e1e30":"#0ea5e9",
                  color: countdown!==null?"#0ea5e9":"#fff", cursor:"pointer", fontSize:13, fontWeight:700,
                  fontFamily:"'Plus Jakarta Sans',sans-serif"
                }}>{countdown!==null?"⟳ Restart":"▶ Start Reminder"}</button>
                {countdown !== null && (
                  <button className="ff-btn" onClick={()=>setCountdown(null)} style={{
                    padding:"11px 16px", borderRadius:12, border:"1px solid #1e1e30",
                    background:"#111120", color:"#666", cursor:"pointer", fontSize:13,
                    fontFamily:"'Plus Jakarta Sans',sans-serif"
                  }}>⏹</button>
                )}
              </div>

              <div style={{ marginTop:14, padding:"10px 13px", background:"rgba(6,182,212,0.05)", borderRadius:10, border:"1px solid rgba(6,182,212,0.1)" }}>
                <div style={{ fontSize:11.5, color:"#666", lineHeight:1.65 }}>
                  🧠 <strong style={{ color:"#22d3ee" }}>Why hydration matters:</strong> Even 2% dehydration reduces strength output by up to 15%. Aim for 2–3L on training days. Drink a glass before and after each workout set!
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
