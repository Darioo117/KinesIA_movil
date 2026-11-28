import React,{useState} from 'react';
import {KeyboardAvoidingView,Platform,Pressable,SafeAreaView,ScrollView,StatusBar,Text,TextInput,View} from 'react-native';
import {useTheme} from '../theme';
import {Button} from '../components/UI';
import {validateLocalUser} from '../data/auth';
export default function LoginScreen({users,onLogin}){
  const {C,s,mode,toggleTheme}=useTheme();
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[visible,setVisible]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(false);
  async function login(){if(loading)return;setLoading(true);setError('');try{
    const user=await validateLocalUser(users,email,password);
    if(!user){setError('Correo o contraseña incorrectos.');return;}
    setPassword('');onLogin(user.id);
  }catch(e){setError('No se pudo comprobar el acceso local.');}finally{setLoading(false);}}
  return <SafeAreaView style={{flex:1,backgroundColor:C.bg}}><StatusBar barStyle={mode==='dark'?'light-content':'dark-content'}/>
    <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,padding:18,justifyContent:'center',alignItems:'center'}}>
        <View style={{width:'100%',maxWidth:440,borderWidth:1,borderColor:C.border,borderRadius:16,backgroundColor:C.surface,padding:22}}>
          <View style={{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:9,marginBottom:17}}>
            <View style={{width:27,height:27,borderRadius:14,backgroundColor:C.brown,overflow:'hidden'}}><View style={{width:'50%',height:'100%',backgroundColor:C.green}}/></View>
            <Text style={{fontSize:23,fontWeight:'900',color:C.text}}>KinesIA</Text>
          </View>
          <Text style={{fontSize:27,fontWeight:'900',textAlign:'center',color:C.text}}>Iniciar sesión</Text>
          <Text style={{fontSize:13,color:C.muted,textAlign:'center',marginTop:5,marginBottom:20}}>Accede a tu panel de rehabilitación.</Text>
          <Text style={s.label}>Correo electrónico</Text>
          <TextInput style={s.input} value={email} onChangeText={setEmail} placeholder="tu@correo.com" placeholderTextColor={C.muted} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email"/>
          <Text style={s.label}>Contraseña</Text>
          <View style={{flexDirection:'row',borderWidth:1,borderColor:C.border,borderRadius:10,backgroundColor:C.input,alignItems:'center'}}>
            <TextInput value={password} onChangeText={setPassword} placeholder="Contraseña" placeholderTextColor={C.muted} secureTextEntry={!visible} autoCapitalize="none" style={{flex:1,color:C.text,padding:12}} onSubmitEditing={login}/>
            <Pressable onPress={()=>setVisible(v=>!v)} style={{padding:12}}><Text style={{color:C.brown,fontWeight:'700'}}>{visible?'Ocultar':'Mostrar'}</Text></Pressable>
          </View>
          {error?<Text style={{color:C.red,marginTop:10}}>{error}</Text>:null}
          <Button title={loading?'Comprobando...':'Entrar'} disabled={loading} onPress={login} style={{marginTop:20}}/>
          <Text style={{color:C.muted,textAlign:'center',lineHeight:20,marginTop:18,fontSize:13}}>¿No tienes cuenta? Contacta a tu entrenador o al administrador.</Text>
        </View>
        <Pressable onPress={toggleTheme} style={{padding:14}}><Text style={{color:C.brown}}>{mode==='dark'?'☀ Usar tema claro':'☾ Usar tema oscuro'}</Text></Pressable>
        <Text style={{color:C.muted,textAlign:'center',fontSize:11}}>Expo Go · Práctica local, no sincronizada con Azure.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
