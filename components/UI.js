import React from 'react';
import { Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useTheme } from '../theme';

export function Button({ title, onPress, variant='primary', style, disabled, icon }) {
  const { C }=useTheme(); const primary=variant==='primary';
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({pressed})=>[
    {paddingHorizontal:14,paddingVertical:11,borderRadius:10,minHeight:44,alignItems:'center',justifyContent:'center',flexDirection:'row',
      backgroundColor:primary?C.brown:C.surface,borderWidth:primary?0:1,borderColor:variant==='danger'?C.red:C.border},
    disabled&&{opacity:0.55},pressed&&{opacity:0.78},style,
  ]}>{icon?<Text style={{color:primary?'#FFFFFF':C.text,marginRight:6}}>{icon}</Text>:null}
    <Text style={{fontSize:13,fontWeight:'700',color:primary?'#FFFFFF':variant==='danger'?C.red:C.text}}>{title}</Text>
  </Pressable>;
}
export function Field({label,value,onChangeText,placeholder,multiline,keyboardType,secureTextEntry,autoCapitalize,...rest}){
  const {C,s}=useTheme();return <View style={{marginBottom:8}}><Text style={s.label}>{label}</Text>
    <TextInput style={[s.input,multiline&&{minHeight:78,textAlignVertical:'top'}]} value={value}
      onChangeText={onChangeText} placeholder={placeholder||''} placeholderTextColor={C.muted}
      multiline={multiline} keyboardType={keyboardType} secureTextEntry={secureTextEntry} autoCapitalize={autoCapitalize} {...rest}/></View>;
}
export function Pane({children,style}){const {s}=useTheme();return <View style={[s.card,style]}>{children}</View>;}
export function SectionTitle({children}){const {s}=useTheme();return <Text style={s.section}>{children}</Text>;}
export function Avatar({user,size=44}){return <View style={{width:size,height:size,borderRadius:size/2,backgroundColor:'#92701F',alignItems:'center',justifyContent:'center',overflow:'hidden'}}>
  {user?.photo?<Image source={{uri:user.photo}} style={{width:size,height:size}}/>:<Text style={{fontSize:size*0.42,color:'#FFFFFF',fontWeight:'700'}}>{(user?.nombre||'?')[0].toUpperCase()}</Text>}</View>;}
export function Stat({value,label,color,style}){const {C,s}=useTheme();return <Pane style={[{flex:1,borderLeftWidth:4,borderLeftColor:color||C.brown,marginBottom:0,minWidth:125},style]}>
  <Text style={{fontSize:27,fontWeight:'800',color:C.text}}>{value}</Text><Text style={s.muted}>{label}</Text></Pane>;}
export function Legend(){const {C}=useTheme();return <View style={{flexDirection:'row',flexWrap:'wrap',gap:14,marginVertical:8}}>
  {[['Buena (85+)',C.green],['Regular (70–84)',C.orange],['Baja',C.red]].map(([label,color])=><View key={label} style={{flexDirection:'row',alignItems:'center'}}>
    <View style={{backgroundColor:color,width:8,height:8,borderRadius:4,marginRight:5}}/><Text style={{fontSize:11,color:C.muted}}>{label}</Text></View>)}</View>;}
export function Dialog({visible,onClose,title,children}){const {C}=useTheme();return <Modal visible={!!visible} transparent animationType="fade" onRequestClose={onClose}>
  <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1,backgroundColor:'rgba(0,0,0,0.6)',justifyContent:'center',padding:16}}>
    <View style={{backgroundColor:C.surface,borderRadius:16,maxHeight:'88%',width:'100%',maxWidth:520,alignSelf:'center',borderColor:C.border,borderWidth:1}}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:17}}>
        <Text style={{fontSize:19,fontWeight:'800',color:C.text,marginBottom:10}}>{title}</Text>{children}
      </ScrollView></View>
  </KeyboardAvoidingView></Modal>;}
export function confirmDelete(title,message,onConfirm){Alert.alert(title,message,[{text:'Cancelar',style:'cancel'},{text:'Eliminar',style:'destructive',onPress:onConfirm}]);}
export function Chip({label,selected,onPress}){const {C}=useTheme();return <Pressable onPress={onPress} accessibilityRole="button" style={{paddingVertical:9,paddingHorizontal:12,borderRadius:9,borderWidth:1,borderColor:selected?C.brown:C.border,backgroundColor:selected?C.brownSoft:C.surface,marginRight:7,marginBottom:6}}><Text style={{color:selected?C.brown:C.text,fontWeight:selected?'800':'400',fontSize:12}}>{label}</Text></Pressable>;}
