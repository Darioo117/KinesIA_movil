import React,{useMemo,useState} from 'react';
import {Alert,ScrollView,Text,Pressable,View} from 'react-native';
import {Avatar,Button,Chip,Dialog,Field,Legend,Pane,SectionTitle,Stat} from '../components/UI';
import {useData} from '../data/store';
import {useTheme} from '../theme';
import {patientSessions,averagePrecision,lastSession,mostUsedRoutine,totalRepetitions,validSession} from '../data/analytics';

export default function HomeScreen({usuario,onNavigate}){
  const {C,s}=useTheme();const {data,addSession}=useData();
  const isPatient=usuario.rol==='paciente';
  const patients=useMemo(()=>data.users.filter(u=>u.rol==='paciente'&&(usuario.rol==='administrador'||u.coachId===usuario.id)),[data.users,usuario]);
  const mySessions=useMemo(()=>data.sessions.filter(x=>isPatient?x.patientId===usuario.id:patients.some(p=>p.id===x.patientId)),[data.sessions,isPatient,usuario.id,patients]);
  const [modal,setModal]=useState(false),[patientId,setPatientId]=useState(''),[routineId,setRoutineId]=useState(''),[reps,setReps]=useState(''),[precision,setPrecision]=useState(''),[notes,setNotes]=useState(''),[date,setDate]=useState('');
  const latest=lastSession(mySessions),used=mostUsedRoutine(mySessions);
  const usedName=data.routines.find(r=>r.id===used)?.nombre||'Sin datos';
  function openSession(){setPatientId(isPatient?usuario.id:patients[0]?.id||'');setRoutineId(data.routines[0]?.id||'');setReps('');setPrecision('');setNotes('');setDate(new Date().toISOString().slice(0,10));setModal(true);}
  function saveSession(){
    if(!isPatient&&!patients.some(p=>p.id===patientId))return Alert.alert('Paciente','Selecciona un paciente asignado.');
    if(!data.routines.some(r=>r.id===routineId))return Alert.alert('Rutina','Selecciona una rutina.');
    if(!validSession(reps,precision))return Alert.alert('Datos inválidos','Repeticiones: número entero desde 0. Precisión: valor entre 0 y 100.');
    const day=new Date(`${date}T12:00:00`);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(day.getTime())||day.toISOString().slice(0,10)!==date)return Alert.alert('Fecha inválida','Escribe la fecha como AAAA-MM-DD.');
    addSession(isPatient?usuario.id:patientId,routineId,Number(reps),Number(precision),notes.trim(),day.toISOString());
    setModal(false);Alert.alert('Sesión registrada','Guardada en este teléfono.');
  }
  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.title}>{isPatient?'Mi panel':'Resumen'}</Text>
    <Text style={s.subtitle}>{isPatient?`Bienvenido/a, ${usuario.nombre}`:`Bienvenido/a, ${usuario.nombre}`}</Text>
    <View style={{flexDirection:'row',gap:10,marginBottom:13}}>
      <Stat value={mySessions.length} label="Sesiones totales"/>
      <Stat value={averagePrecision(mySessions)===null?'—':`${averagePrecision(mySessions)}%`} label="Precisión promedio" color={C.red}/>
    </View>
    <View style={{flexDirection:'row',gap:10,marginBottom:14}}>
      <Stat value={latest?new Date(latest.fecha).toLocaleDateString('es-MX'):'—'} label="Última sesión" color={C.green}/>
      <Stat value={totalRepetitions(mySessions)} label="Repeticiones" color={C.orange}/>
    </View>
    {isPatient?<>
      <Pane style={{borderLeftWidth:4,borderLeftColor:C.orange}}>
        <SectionTitle>Plan de alimentación</SectionTitle><Text style={[s.muted,{marginBottom:11}]}>Explora alimentos y propuestas de cinco comidas.</Text>
        <Button title="Ver plan" variant="outline" style={{alignSelf:'flex-start'}} onPress={()=>onNavigate('plan')}/>
      </Pane>
      <Legend/>
      <SectionTitle>Mi perfil</SectionTitle>
      <Pane style={{flexDirection:'row',gap:14,alignItems:'center'}}><Avatar user={usuario} size={62}/><View style={{flex:1}}>
        <Text style={{fontSize:18,fontWeight:'800',color:C.text}}>{usuario.nombre}</Text><Text style={{color:C.brown}}>● paciente</Text><Text style={s.muted}>{usuario.email}</Text>
      </View></Pane>
      <View style={{flexDirection:'row',gap:8,flexWrap:'wrap',marginBottom:14}}>
        <Button title="Cambiar foto" variant="outline" onPress={()=>onNavigate('profile')}/>
        <Button title="Plan de alimentación" variant="outline" onPress={()=>onNavigate('plan')}/>
        <Button title="Registrar sesión" onPress={openSession}/>
      </View>
    </>:<>
      <Pane style={{borderLeftWidth:4,borderLeftColor:C.green}}>
        <Text style={{color:C.green,fontWeight:'800',marginBottom:5}}>● Entrenador activo</Text>
        <Text style={s.muted}>{usuario.rol==='administrador'?'Vista de los pacientes registrados.':'Ves solo tus pacientes asignados.'}</Text>
      </Pane>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginBottom:12}}>
        <Button title="Ver pacientes" onPress={()=>onNavigate('pacientes')}/>
        <Button title="Ver rutinas" variant="outline" onPress={()=>onNavigate('rutinas')}/>
        <Button title="Registrar sesión" variant="outline" onPress={openSession}/>
      </View>
      <Text style={s.muted}>Rutina más utilizada: {usedName}</Text>
      <Legend/>
    </>}
    <SectionTitle>{isPatient?'Mis sesiones':'Actividad reciente'}</SectionTitle>
    {mySessions.length?[...mySessions].sort((a,b)=>new Date(b.fecha)-new Date(a.fecha)).slice(0,6).map(x=><Pane key={x.id}>
      <Text style={{fontWeight:'800',color:C.text}}>{isPatient?'':`${data.users.find(u=>u.id===x.patientId)?.nombre||'Paciente'} · `}{data.routines.find(r=>r.id===x.routineId)?.nombre||'Rutina anterior'}</Text>
      <Text style={s.muted}>{new Date(x.fecha).toLocaleDateString('es-MX')} · {x.repeticiones??0} repeticiones · {x.precision}%</Text>
      {x.notes?<Text style={s.muted}>{x.notes}</Text>:null}
    </Pane>):<Pane><Text style={s.muted}>Todavía no hay sesiones registradas.</Text></Pane>}
    <Dialog visible={modal} onClose={()=>setModal(false)} title="Registrar sesión de terapia">
      {!isPatient?<><Text style={s.label}>Paciente</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>{patients.map(p=><Chip key={p.id} label={p.nombre} selected={patientId===p.id} onPress={()=>setPatientId(p.id)}/>)}</View></>:null}
      <Text style={s.label}>Rutina</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>{data.routines.map(r=><Chip key={r.id} label={r.nombre} selected={routineId===r.id} onPress={()=>setRoutineId(r.id)}/>)}</View>
      <Field label="Fecha (AAAA-MM-DD)" value={date} onChangeText={setDate} placeholder="2026-11-06"/>
      <Field label="Repeticiones" value={reps} onChangeText={setReps} placeholder="Ej. 10" keyboardType="numeric"/>
      <Field label="Precisión (0–100 %)" value={precision} onChangeText={setPrecision} placeholder="Ej. 85" keyboardType="numeric"/>
      <Field label="Observaciones" value={notes} onChangeText={setNotes} placeholder="Observaciones de la sesión" multiline/>
      <View style={{flexDirection:'row',justifyContent:'flex-end',gap:8,marginTop:12}}><Button title="Cancelar" variant="outline" onPress={()=>setModal(false)}/><Button title="Guardar" onPress={saveSession}/></View>
    </Dialog>
  </ScrollView>;
}
