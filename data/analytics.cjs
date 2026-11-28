function patientSessions(sessions, patientId){return sessions.filter(s=>s.patientId===patientId);}
function averagePrecision(sessions){const valid=sessions.filter(s=>Number.isFinite(Number(s.precision)));return valid.length?Math.round(valid.reduce((sum,s)=>sum+Number(s.precision),0)/valid.length):null;}
function mostUsedRoutine(sessions){const counts={};for(const s of sessions){if(s.routineId)counts[s.routineId]=(counts[s.routineId]||0)+1;}return Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0]||null;}
function lastSession(sessions){return [...sessions].sort((a,b)=>new Date(b.fecha)-new Date(a.fecha))[0]||null;}
function totalRepetitions(sessions){return sessions.reduce((sum,s)=>sum+(Number(s.repeticiones)||0),0);}
function isEmail(email){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email||'').trim());}
function isAngle(n){return Number.isFinite(Number(n))&&String(n).trim()!==''&&Number(n)>=0&&Number(n)<=180;}
function validSession(reps,precision){return Number.isInteger(Number(reps))&&String(reps).trim()!==''&&Number(reps)>=0&&Number(reps)<=10000&&Number.isFinite(Number(precision))&&String(precision).trim()!==''&&Number(precision)>=0&&Number(precision)<=100;}
module.exports={patientSessions,averagePrecision,mostUsedRoutine,lastSession,totalRepetitions,isEmail,isAngle,validSession};
