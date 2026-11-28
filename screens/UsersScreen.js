import React,{useState} from 'react';
import {Alert,ScrollView,Text,View} from 'react-native';
import {Avatar,Button,Chip,Dialog,Field,Pane,SectionTitle,confirmDelete} from '../components/UI';
import {useData} from '../data/store';
import {useTheme} from '../theme';
import {makeLocalCredential} from '../data/auth';
import {isEmail} from '../data/analytics';
const ROLES=[['paciente','Paciente'],['entrenador','Coach'],['administrador','Administrador']];
export default function UsersScreen({usuario}){
  const {C,s}=useTheme();const {data,addAccount,updateUser,removeUser}=useData();
  const [open,setOpen]=useState(false),[editing,setEditing]=useState(null),[name,setName]=useState(''),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[role,setRole]=useState('paciente'),[coachId,setCoachId]=useState(''),[saving,setSaving]=useState(false);
  const coaches=data.users.filter(u=>u.rol==='entrenador');
  function start(user){setEditing(user?.id||null);setName(user?.nombre||'');setEmail(user?.email||'');setPassword('');setRole(user?.rol||'paciente');setCoachId(user?.coachId||coaches[0]?.id||'');setOpen(true);}
  async function save(){
    const clean=email.trim().toLowerCase();
    if(name.trim().length<2)return Alert.alert('Nombre','Escribe un nombre válido.');
    if(!isEmail(clean))return Alert.alert('Correo','Introduce un correo válido.');
    if(data.users.some(u=>u.id!==editing&&u.email.toLowerCase()===clean))return Alert.alert('Correo duplicado','Este correo ya existe.');
    if(!editing&&password.length<8)return Alert.alert('Contraseña','La contraseña inicial requiere al menos 8 caracteres.');
    if(editing===usuario.id&&role!=='administrador')return Alert.alert('Acceso','No puedes quitarte tu propio rol de administrador.');
    try{setSaving(true);const credentials=password?await makeLocalCredential(password):{};
      const record={nombre:name.trim(),email:clean,rol:role,coachId:role==='paciente'?coachId||null:null,...credentials};
      if(editing)updateUser(editing,record);else addAccount(record);
      setOpen(false);Alert.alert('Guardado','Los cambios se guardaron en este dispositivo.');
    }catch(e){Alert.alert('Error','No se pudo guardar el usuario.');}finally{setSaving(false);}
  }
  function remove(u){
    if(u.id===usuario.id)return Alert.alert('No permitido','No puedes eliminar tu propia cuenta mientras estás conectado.');
    if(u.rol==='entrenador'&&data.users.some(p=>p.rol==='paciente'&&p.coachId===u.id))return Alert.alert('Hay pacientes asignados','Reasigna primero sus pacientes a otro entrenador.');
    confirmDelete('Eliminar usuario',`Eliminar ${u.nombre} y sus registros asociados cuando corresponda. ¿Continuar?`,()=>removeUser(u.id));
  }
  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.title}>Usuarios</Text><Text style={s.subtitle}>Administración local de cuentas, roles y asignación de coach.</Text>
    <Button title="Crear usuario" onPress={()=>start(null)} style={{alignSelf:'flex-start',marginBottom:15}}/>
    <Pane><SectionTitle>Usuarios registrados ({data.users.length})</SectionTitle>
      {data.users.map(u=><View key={u.id} style={{borderTopWidth:1,borderTopColor:C.border,paddingVertical:13}}>
        <View style={{flexDirection:'row',gap:10,alignItems:'center'}}><Avatar user={u}/><View style={{flex:1}}>
          <Text style={{color:C.text,fontWeight:'800'}}>{u.nombre}</Text><Text style={s.muted}>{u.email}</Text>
          <Text style={{color:C.brown,fontSize:12}}>{u.rol}{u.rol==='paciente'?` · Coach: ${coaches.find(c=>c.id===u.coachId)?.nombre||'Sin asignar'}`:''}</Text>
        </View></View>
        <View style={{flexDirection:'row',gap:7,marginTop:10}}><Button title="Editar / contraseña" variant="outline" onPress={()=>start(u)}/>{u.id!==usuario.id?<Button title="Eliminar" variant="danger" onPress={()=>remove(u)}/>:null}</View>
      </View>)}
    </Pane>
    <Dialog visible={open} onClose={()=>setOpen(false)} title={editing?'Editar usuario':'Crear usuario'}>
      <Field label="Nombre" value={name} onChangeText={setName} placeholder="Nombre completo"/>
      <Field label="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/>
      <Field label={editing?'Restablecer contraseña (opcional)':'Contraseña inicial'} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Mínimo 8 caracteres"/>
      <Text style={s.label}>Rol</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>{ROLES.map(([value,label])=><Chip key={value} label={label} selected={role===value} onPress={()=>setRole(value)}/>)}</View>
      {role==='paciente'?<><Text style={s.label}>Asignar entrenador</Text><View style={{flexDirection:'row',flexWrap:'wrap'}}>{coaches.map(u=><Chip key={u.id} label={u.nombre} selected={coachId===u.id} onPress={()=>setCoachId(u.id)}/>)}</View>
        {!coaches.length?<Text style={s.muted}>Primero crea una cuenta de entrenador.</Text>:null}</>:null}
      <View style={{flexDirection:'row',gap:8,justifyContent:'flex-end',marginTop:14}}><Button title="Cancelar" variant="outline" onPress={()=>setOpen(false)}/><Button title={saving?'Guardando...':'Guardar usuario'} disabled={saving} onPress={save}/></View>
    </Dialog>
  </ScrollView>;
}
