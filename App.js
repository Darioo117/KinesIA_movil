import React, {useState} from 'react';
import {ActivityIndicator,Platform,SafeAreaView,StatusBar,Text,Pressable,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {DataProvider,useData} from './data/store';
import {ThemeProvider,useTheme} from './theme';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import PacientesScreen from './screens/PacientesScreen';
import RutinasScreen from './screens/RutinasScreen';
import ProfileScreen from './screens/ProfileScreen';
import PlanScreen from './screens/PlanScreen';
import UsersScreen from './screens/UsersScreen';

function Application(){
  const {data,ready,storageError}=useData(); const {C,mode,toggleTheme}=useTheme();
  const [userId,setUserId]=useState(null),[screen,setScreen]=useState('home');
  const user=data.users.find(u=>u.id===userId);
  const isStaff=user?.rol==='entrenador'||user?.rol==='administrador';
  if(!ready)return <View style={{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:C.bg}}><ActivityIndicator color={C.brown}/><Text style={{color:C.text,marginTop:8}}>Abriendo KinesIA...</Text></View>;
  if(!user)return <LoginScreen users={data.users} onLogin={id=>{setUserId(id);setScreen('home');}}/>;
  const tabs=isStaff ? [
    ['home','Resumen','grid-outline'],['pacientes','Pacientes','people-outline'],['rutinas','Rutinas','fitness-outline'],
    ...(user.rol==='administrador'?[['usuarios','Usuarios','shield-checkmark-outline']]:[]),['profile','Perfil','person-outline'],
  ] : [['home','Mi panel','home-outline'],['plan','Alimentación','nutrition-outline'],['profile','Perfil','person-outline']];
  const go=target=>setScreen(target);
  const body=screen==='home'?<HomeScreen usuario={user} onNavigate={go}/>
    :screen==='pacientes'&&isStaff?<PacientesScreen usuario={user}/>
    :screen==='rutinas'&&isStaff?<RutinasScreen usuario={user}/>
    :screen==='usuarios'&&user.rol==='administrador'?<UsersScreen usuario={user}/>
    :screen==='plan'&&!isStaff?<PlanScreen usuario={user}/>
    :<ProfileScreen usuario={user} onLogout={()=>{setUserId(null);setScreen('home');}} onNavigate={go}/>;
  return <SafeAreaView style={{flex:1,backgroundColor:C.bg,paddingTop:Platform.OS==='android'?(StatusBar.currentHeight||0):0}}>
    <StatusBar barStyle={mode==='dark'?'light-content':'dark-content'}/>
    <View style={{backgroundColor:C.surface,paddingHorizontal:15,paddingVertical:13,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:C.border}}>
      <View style={{width:26,height:26,borderRadius:13,backgroundColor:C.brown,overflow:'hidden',marginRight:10}}><View style={{backgroundColor:C.green,width:'50%',height:'100%'}}/></View>
      <Text style={{color:C.text,fontSize:20,fontWeight:'800'}}>KinesIA</Text><View style={{flex:1}}/>
      <Pressable accessibilityLabel={mode==='dark'?'Cambiar a tema claro':'Cambiar a tema oscuro'} accessibilityRole="button" onPress={toggleTheme} style={{padding:8,borderRadius:10,backgroundColor:C.pale,marginRight:8}}>
        <Ionicons name={mode==='dark'?'sunny-outline':'moon-outline'} color={C.brown} size={21}/>
      </Pressable>
      <Text style={{color:C.brown,backgroundColor:C.brownSoft,borderRadius:18,padding:7,fontSize:10,fontWeight:'700'}}>{user.rol==='administrador'?'Admin':isStaff?'Coach':'Paciente'}</Text>
    </View>
    {storageError?<Text style={{textAlign:'center',color:C.red,fontSize:12}}>{storageError}</Text>:null}
    <View style={{flex:1}}>{body}</View>
    <View style={{backgroundColor:C.surface,borderTopColor:C.border,borderTopWidth:1,flexDirection:'row',paddingVertical:5,paddingBottom:Platform.OS==='ios'?8:6}}>
      {tabs.map(([key,label,icon])=><Pressable key={key} accessibilityRole="tab" accessibilityState={{selected:screen===key}} onPress={()=>go(key)} style={{flex:1,paddingVertical:6,alignItems:'center',justifyContent:'center',backgroundColor:screen===key?C.brownSoft:'transparent',borderRadius:9}}>
        <Ionicons name={icon} size={21} color={screen===key?C.brown:C.muted}/>
        <Text style={{fontSize:10,color:screen===key?C.brown:C.muted,fontWeight:screen===key?'800':'400',marginTop:3}} numberOfLines={1}>{label}</Text>
      </Pressable>)}
    </View>
  </SafeAreaView>;
}
export default function App(){return <ThemeProvider><DataProvider><Application/></DataProvider></ThemeProvider>;}
