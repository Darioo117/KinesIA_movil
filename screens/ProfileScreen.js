import React,{useEffect,useState} from 'react';
import {Alert,ScrollView,Text,View} from 'react-native';
import {Avatar,Button,Dialog,Field,Pane,SectionTitle} from '../components/UI';
import {useData} from '../data/store';
import {useTheme} from '../theme';
import {validateOwnPassword,makeLocalCredential} from '../data/auth';
import {pickAndSaveMedia} from '../data/media';
export default function ProfileScreen({usuario,onLogout,onNavigate}){
  const {C,s,mode,toggleTheme}=useTheme();const {updateUser}=useData();
  const [name,setName]=useState(usuario.nombre||''),[passwordOpen,setPasswordOpen]=useState(false),[oldPassword,setOldPassword]=useState(''),[newPassword,setNewPassword]=useState(''),[saving,setSaving]=useState(false);
  useEffect(()=>{setName(usuario.nombre||'');},[usuario.nombre,usuario.id]);
  function save(){if(name.trim().length<2)return Alert.alert('Nombre','Escribe al menos dos caracteres.');updateUser(usuario.id,{nombre:name.trim()});Alert.alert('Guardado','Tus cambios se guardaron en el celular.');}
  async function changePassword(){if(newPassword.length<8)return Alert.alert('Contraseña','Usa al menos ocho caracteres.');try{
    setSaving(true);if(!await validateOwnPassword(usuario,oldPassword))return Alert.alert('Contraseña incorrecta','Revisa la contraseña actual.');
    updateUser(usuario.id,await makeLocalCredential(newPassword));setOldPassword('');setNewPassword('');setPasswordOpen(false);Alert.alert('Listo','Contraseña local modificada.');
  }catch(e){Alert.alert('Error','No se pudo cambiar la contraseña.');}finally{setSaving(false);}}
  async function choosePhoto(){try{const picked=await pickAndSaveMedia('image');if(picked)updateUser(usuario.id,{photo:picked.uri});}catch(e){Alert.alert('Foto',e.message||'No se pudo guardar.');}}
  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.title}>Mi perfil</Text><Text style={s.subtitle}>Tus datos personales en KinesIA.</Text>
    <Pane style={{flexDirection:'row',alignItems:'center',gap:15}}><Avatar user={usuario} size={70}/><View style={{flex:1}}>
      <Text style={{fontSize:19,color:C.text,fontWeight:'800'}}>{usuario.nombre}</Text><Text style={{color:C.brown,fontWeight:'700'}}>{usuario.rol}</Text><Text style={s.muted}>{usuario.email}</Text>
    </View></Pane>
    <Pane><SectionTitle>Mis datos</SectionTitle><Field label="Nombre completo" value={name} onChangeText={setName}/>
      <Text style={s.label}>Correo electrónico</Text><Text style={[s.muted,{marginBottom:12}]}>{usuario.email}</Text><Button title="Guardar nombre" onPress={save} style={{alignSelf:'flex-start'}}/>
    </Pane>
    <Pane><SectionTitle>Cuenta</SectionTitle><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
      <Button title="Cambiar foto" variant="outline" onPress={choosePhoto}/>
      <Button title="Cambiar contraseña" variant="outline" onPress={()=>setPasswordOpen(true)}/>
      {usuario.rol==='paciente'?<Button title="Plan de alimentación" variant="outline" onPress={()=>onNavigate('plan')}/>:null}
    </View></Pane>
    <Pane><SectionTitle>Apariencia</SectionTitle><Text style={[s.muted,{marginBottom:12}]}>Tema actual: {mode==='dark'?'oscuro':'claro'}</Text>
      <Button title={mode==='dark'?'Cambiar a tema blanco':'Cambiar a tema negro'} variant="outline" onPress={toggleTheme} style={{alignSelf:'flex-start'}}/>
    </Pane>
    <Text style={[s.muted,{marginBottom:15}]}>Tus datos se guardan solo en este teléfono, no en la página de Azure.</Text>
    <Button title="Cerrar sesión" variant="danger" onPress={onLogout} style={{alignSelf:'flex-start'}}/>
    <Dialog visible={passwordOpen} onClose={()=>setPasswordOpen(false)} title="Cambiar contraseña">
      <Field label="Contraseña actual" value={oldPassword} onChangeText={setOldPassword} secureTextEntry autoCapitalize="none"/>
      <Field label="Nueva contraseña" value={newPassword} onChangeText={setNewPassword} secureTextEntry autoCapitalize="none"/>
      <View style={{flexDirection:'row',justifyContent:'flex-end',gap:8,marginTop:12}}><Button title="Cancelar" variant="outline" onPress={()=>setPasswordOpen(false)}/><Button title={saving?'Guardando...':'Guardar'} disabled={saving} onPress={changePassword}/></View>
    </Dialog>
  </ScrollView>;
}
