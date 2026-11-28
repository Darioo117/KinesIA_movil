import React,{useState} from 'react';
import {Alert,ScrollView,Text,View} from 'react-native';
import {Avatar,Button,Chip,Dialog,Field,Pane,SectionTitle,confirmDelete} from '../components/UI';
import {useData} from '../data/store';
import {useTheme} from '../theme';
import {makeLocalCredential} from '../data/auth';
import {pickAndSaveMedia} from '../data/media';
import {patientSessions,averagePrecision,mostUsedRoutine,lastSession,isEmail} from '../data/analytics';

export default function PacientesScreen({usuario}){
  const {C,s}=useTheme();const {data,addAccount,updateUser,removeUser}=useData();
  const patients=data.users.filter(u=>u.rol==='paciente'&&(usuario.rol==='administrador'||u.coachId===usuario.id));
  const coaches=data.users.filter(u=>u.rol==='entrenador');
  const [modal,setModal]=useState(false),[editing,setEditing]=useState(null),[detail,setDetail]=useState(null),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[coachId,setCoachId]=useState(''),[photo,setPhoto]=useState(null),[saving,setSaving]=useState(false);
  function start(patient){setEditing(patient?.id||null);setName(patient?.nombre||'');setEmail(patient?.email||'');setPassword('');setCoachId(patient?.coachId||usuario.id);setPhoto(patient?.photo||null);setModal(true);}
  async function selectPhoto(){try{const picked=await pickAndSaveMedia('image');if(picked)setPhoto(picked.uri);}catch(e){Alert.alert('Foto',e.message||'No se pudo elegir foto.');}}
  async function save(){
    const cleanEmail=email.trim().toLowerCase();
    if(name.trim().length<2)return Alert.alert('Nombre','Escribe el nombre completo.');
    if(!isEmail(cleanEmail))return Alert.alert('Correo','Escribe un correo válido.');
    if(data.users.some(u=>u.id!==editing&&u.email.toLowerCase()===cleanEmail))return Alert.alert('Correo duplicado','Ya existe este correo.');
    if(!editing&&password.length<8)return Alert.alert('Contraseña','Usa una contraseña de al menos 8 caracteres.');
    try{
      setSaving(true);let credentials={};if(password)credentials=await makeLocalCredential(password);
      const patch={nombre:name.trim(),email:cleanEmail,rol:'paciente',coachId:usuario.rol==='administrador'?coachId:usuario.id,photo,...credentials};
      if(editing)updateUser(editing,patch);else addAccount(patch);
      setModal(false);Alert.alert('Guardado','Paciente guardado localmente.');
    }catch(e){Alert.alert('Error','No se pudo guardar el paciente.');}finally{setSaving(false);}
  }
  function remove(patient){confirmDelete('Eliminar paciente',`Se eliminará la cuenta de ${patient.nombre}, sus sesiones y planes. ¿Continuar?`,()=>{removeUser(patient.id);setDetail(null);});}
  const shown=data.users.find(u=>u.id===detail);
  const sessions=shown?patientSessions(data.sessions,shown.id):[];
  const mostUsed=mostUsedRoutine(sessions),last=lastSession(sessions);
  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.title}>Pacientes</Text><Text style={s.subtitle}>{usuario.rol==='administrador'?'Pacientes registrados y su entrenador.':'Ves solo tus pacientes asignados.'}</Text>
    <Button title="Registrar nuevo paciente" onPress={()=>start(null)} style={{alignSelf:'flex-start',marginBottom:16}}/>
    <Pane style={{borderLeftWidth:4,borderLeftColor:C.brown}}><Text style={{fontSize:29,fontWeight:'800',color:C.text}}>{patients.length}</Text><Text style={s.muted}>Total de pacientes</Text></Pane>
    <Pane><SectionTitle>Pacientes registrados</SectionTitle>{patients.length?patients.map(p=><View key={p.id} style={{borderTopWidth:1,borderTopColor:C.border,paddingVertical:13}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:11}}><Avatar user={p}/><View style={{flex:1}}>
        <Text style={{color:C.text,fontWeight:'800'}}>{p.nombre}</Text><Text style={s.muted}>{p.email}</Text>
        {usuario.rol==='administrador'?<Text style={s.muted}>Coach: {coaches.find(c=>c.id===p.coachId)?.nombre||'Sin asignar'}</Text>:null}
      </View></View>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:11}}>
        <Button title="Progreso" variant="outline" onPress={()=>setDetail(p.id)}/>
        <Button title="Editar" variant="outline" onPress={()=>start(p)}/>
        <Button title="Eliminar" variant="danger" onPress={()=>remove(p)}/>
      </View>
    </View>):<Text style={s.muted}>No hay pacientes asignados.</Text>}</Pane>
    <Dialog visible={modal} title={editing?'Editar paciente':'Registrar nuevo paciente'} onClose={()=>setModal(false)}>
      <Field label="Nombre completo" value={name} onChangeText={setName} placeholder="Nombre del paciente"/>
      <Field label="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="correo@ejemplo.com"/>
      <Field label={editing?'Nueva contraseña (opcional)':'Contraseña inicial'} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Al menos 8 caracteres"/>
      {usuario.rol==='administrador'?<><Text style={s.label}>Entrenador asignado</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>{coaches.map(c=><Chip key={c.id} label={c.nombre} selected={coachId===c.id} onPress={()=>setCoachId(c.id)}/>)}</View></>:null}
      <Text style={s.label}>Foto de perfil</Text><View style={{flexDirection:'row',gap:12,alignItems:'center'}}><Avatar user={{nombre:name,photo}}/><Button title="Elegir foto" variant="outline" onPress={selectPhoto}/></View>
      <View style={{flexDirection:'row',justifyContent:'flex-end',gap:8,marginTop:18}}><Button title="Cancelar" variant="outline" onPress={()=>setModal(false)}/><Button title={saving?'Guardando...':'Guardar'} disabled={saving} onPress={save}/></View>
    </Dialog>
    <Dialog visible={!!shown} title={`Progreso · ${shown?.nombre||''}`} onClose={()=>setDetail(null)}>
      <Text style={s.label}>Total de sesiones: <Text style={{color:C.brown}}>{sessions.length}</Text></Text>
      <Text style={s.label}>Precisión promedio: <Text style={{color:C.brown}}>{averagePrecision(sessions)===null?'—':`${averagePrecision(sessions)} %`}</Text></Text>
      <Text style={s.label}>Última sesión: <Text style={{color:C.brown}}>{last?new Date(last.fecha).toLocaleDateString('es-MX'):'—'}</Text></Text>
      <Text style={s.label}>Rutina más usada: <Text style={{color:C.brown}}>{data.routines.find(r=>r.id===mostUsed)?.nombre||'—'}</Text></Text>
      <SectionTitle>Historial de sesiones</SectionTitle>
      {sessions.length?[...sessions].sort((a,b)=>new Date(b.fecha)-new Date(a.fecha)).map(x=><View key={x.id} style={{paddingVertical:10,borderBottomWidth:1,borderColor:C.border}}>
        <Text style={{color:C.text,fontWeight:'700'}}>{data.routines.find(r=>r.id===x.routineId)?.nombre||'Rutina anterior'}</Text>
        <Text style={s.muted}>{new Date(x.fecha).toLocaleDateString('es-MX')} · {x.repeticiones??0} rep. · {x.precision}%</Text>
        {x.notes?<Text style={s.muted}>{x.notes}</Text>:null}
      </View>):<Text style={s.muted}>No hay sesiones.</Text>}
      <Button title="Cerrar" variant="outline" onPress={()=>setDetail(null)} style={{marginTop:14}}/>
    </Dialog>
  </ScrollView>;
}
