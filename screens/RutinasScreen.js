import React,{useState} from 'react';
import {Alert,Image,ScrollView,Text,View} from 'react-native';
import Svg,{Path} from 'react-native-svg';
import {VideoView,useVideoPlayer} from 'expo-video';
import {Button,Dialog,Field,Pane,confirmDelete} from '../components/UI';
import {useData} from '../data/store';
import {useTheme} from '../theme';
import {pickAndSaveMedia} from '../data/media';
import {isAngle} from '../data/analytics';
function Gauge({angle}){
  const {C}=useTheme();const a=Math.max(0,Math.min(180,Number(angle)||0));
  const radians=Math.PI-a*Math.PI/180;
  const endX=87+75*Math.cos(radians),endY=95-75*Math.sin(radians);
  const d=`M 12 95 A 75 75 0 0 1 ${endX.toFixed(3)} ${endY.toFixed(3)}`;
  return <View style={{alignItems:'center',backgroundColor:C.pale,paddingVertical:12,borderRadius:12,marginBottom:11}}>
    <Svg width={174} height={114} viewBox="0 0 174 114">
      <Path d="M 12 95 A 75 75 0 0 1 162 95" stroke={C.border} fill="none" strokeWidth={9} strokeLinecap="round"/>
      {a>0?<Path d={d} stroke={C.orange} fill="none" strokeWidth={9} strokeLinecap="round"/>:null}
    </Svg>
    <Text style={{fontWeight:'800',fontSize:22,color:C.text,marginTop:-44,marginBottom:16}}>{a}°</Text>
  </View>;
}
function RoutineVideo({uri}){const player=useVideoPlayer(uri,p=>{p.loop=false;});return <VideoView player={player} style={{height:175,width:'100%',backgroundColor:'#000',marginBottom:10,borderRadius:10}} nativeControls contentFit="contain"/>;}
export default function RutinasScreen(){
  const {C,s}=useTheme();const {data,saveRoutine,deleteRoutine}=useData();
  const [open,setOpen]=useState(false),[id,setId]=useState(null),[name,setName]=useState(''),[description,setDescription]=useState(''),[angle,setAngle]=useState('90'),[photo,setPhoto]=useState(null),[video,setVideo]=useState(null),[uploading,setUploading]=useState(false);
  function start(r){setId(r?.id||null);setName(r?.nombre||'');setDescription(r?.descripcion||'');setAngle(String(r?.angulo??90));setPhoto(r?.foto||null);setVideo(r?.video||null);setOpen(true);}
  async function attach(kind){try{setUploading(true);const picked=await pickAndSaveMedia(kind);if(!picked)return;if(kind==='video')setVideo(picked.uri);else setPhoto(picked.uri);}catch(e){Alert.alert('Archivo',e.message||'No se pudo seleccionar.');}finally{setUploading(false);}}
  function save(){if(!name.trim())return Alert.alert('Nombre obligatorio','Escribe el nombre del ejercicio.');if(!isAngle(angle))return Alert.alert('Ángulo inválido','Escribe un valor de 0 a 180.');
    saveRoutine({...(id?{id}:{}),nombre:name.trim(),descripcion:description.trim(),angulo:Number(angle),foto:photo,video});setOpen(false);
  }
  function remove(r){if(data.sessions.some(x=>x.routineId===r.id))return Alert.alert('No se puede eliminar','La rutina ya tiene sesiones y debe conservarse en el historial.');confirmDelete('Eliminar rutina',`¿Eliminar ${r.nombre}?`,()=>deleteRoutine(r.id));}
  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.title}>Rutinas</Text><Text style={s.subtitle}>El arco muestra el ángulo objetivo de cada ejercicio.</Text>
    <Button title="Crear rutina" onPress={()=>start()} style={{alignSelf:'flex-start',marginBottom:18}}/>
    {data.routines.length?data.routines.map(r=><Pane key={r.id} style={{width:'100%',maxWidth:440}}>
      <Gauge angle={r.angulo}/>
      <Text style={{color:C.text,fontSize:16,fontWeight:'800',marginBottom:5}}>{r.nombre}</Text>
      <Text style={[s.muted,{marginBottom:8}]}>{r.descripcion||'Sin descripción.'}</Text>
      {r.foto?<Image source={{uri:r.foto}} style={{width:'100%',height:180,borderRadius:10,marginBottom:9}} resizeMode="cover"/>:null}
      {r.video?<RoutineVideo uri={r.video}/>:null}
      <Text style={[s.muted,{marginBottom:11}]}>{data.sessions.filter(x=>x.routineId===r.id).length} sesiones asociadas</Text>
      <View style={{flexDirection:'row',gap:8}}><Button title="Editar" variant="outline" onPress={()=>start(r)}/><Button title="Eliminar" variant="danger" onPress={()=>remove(r)}/></View>
    </Pane>):<Text style={s.muted}>No hay rutinas.</Text>}
    <Dialog visible={open} onClose={()=>setOpen(false)} title={id?'Editar rutina':'Crear rutina'}>
      <Field label="Nombre" value={name} onChangeText={setName} placeholder="Ej. Abducción de hombro"/>
      <Field label="Descripción" value={description} onChangeText={setDescription} placeholder="Describe el ejercicio" multiline/>
      <Field label="Ángulo objetivo (0–180°)" value={angle} onChangeText={setAngle} keyboardType="numeric"/>
      <Text style={s.label}>Fotografía de la rutina</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,alignItems:'center'}}>
        <Button title={photo?'Cambiar foto':'Añadir foto'} variant="outline" disabled={uploading} onPress={()=>attach('image')}/>
        {photo?<Button title="Quitar foto" variant="danger" onPress={()=>setPhoto(null)}/>:null}
      </View>
      {photo?<Image source={{uri:photo}} style={{width:'100%',height:130,borderRadius:9,marginTop:8}}/>:null}
      <Text style={s.label}>Video de la rutina</Text>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}><Button title={video?'Cambiar video':'Añadir video'} variant="outline" disabled={uploading} onPress={()=>attach('video')}/>
        {video?<Button title="Quitar video" variant="danger" onPress={()=>setVideo(null)}/>:null}</View>
      {video?<Text style={[s.muted,{marginTop:6}]}>Video seleccionado. Se podrá reproducir en la tarjeta.</Text>:null}
      <View style={{flexDirection:'row',gap:8,justifyContent:'flex-end',marginTop:17}}><Button title="Cancelar" variant="outline" onPress={()=>setOpen(false)}/><Button title="Guardar rutina" disabled={uploading} onPress={save}/></View>
    </Dialog>
  </ScrollView>;
}
