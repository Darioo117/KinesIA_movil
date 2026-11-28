import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PALETTES = {
  light: {
    bg:'#F8F8F8', surface:'#FFFFFF', text:'#171717', muted:'#62686C',
    brown:'#985C36', brownDark:'#7D4828', brownSoft:'#F6EEE8',
    orange:'#CB7C38', green:'#5D7364', red:'#BD483B', border:'#E0E1E1',
    input:'#FFFFFF', pale:'#F3F4F4', white:'#FFFFFF',
  },
  dark: {
    bg:'#11171B', surface:'#20282D', text:'#F6F7F7', muted:'#B3BEC5',
    brown:'#D59A6E', brownDark:'#E3B18B', brownSoft:'#463226',
    orange:'#E3AB6C', green:'#9AB8A1', red:'#F08C84', border:'#3C4A51',
    input:'#263139', pale:'#29343A', white:'#FFFFFF',
  },
};
const ThemeContext = createContext(null);
const KEY = 'kinesia_app_ficha_preferencia_tema_2026';

export function ThemeProvider({children}) {
  const [mode, setMode] = useState('light');
  useEffect(() => { AsyncStorage.getItem(KEY).then(v => {
    if (v === 'light' || v === 'dark') setMode(v);
  }).catch(() => {}); }, []);
  const changeMode = next => {
    const m = next === 'dark' ? 'dark' : 'light'; setMode(m);
    AsyncStorage.setItem(KEY,m).catch(() => {});
  };
  const C = PALETTES[mode];
  const s = useMemo(() => StyleSheet.create({
    page:{flex:1,backgroundColor:C.bg},
    content:{padding:18,paddingBottom:36},
    title:{color:C.text,fontSize:27,fontWeight:'800',marginBottom:4},
    subtitle:{color:C.muted,fontSize:14,lineHeight:20,marginBottom:18},
    card:{backgroundColor:C.surface,padding:17,borderRadius:14,borderWidth:1,borderColor:C.border,marginBottom:13},
    section:{color:C.text,fontSize:17,fontWeight:'800',marginBottom:10},
    muted:{color:C.muted,fontSize:13,lineHeight:19},
    label:{color:C.text,fontSize:14,fontWeight:'600',marginBottom:7,marginTop:10},
    input:{borderWidth:1,borderColor:C.border,borderRadius:10,paddingHorizontal:13,paddingVertical:11,backgroundColor:C.input,color:C.text,fontSize:15,minHeight:46},
    row:{flexDirection:'row',alignItems:'center'},
    divider:{height:1,backgroundColor:C.border,marginVertical:12},
  }),[C]);
  return <ThemeContext.Provider value={{C,s,mode,setMode:changeMode,toggleTheme:()=>changeMode(mode==='light'?'dark':'light')}}>{children}</ThemeContext.Provider>;
}
export function useTheme(){const ctx=useContext(ThemeContext);if(!ctx)throw new Error('ThemeProvider requerido');return ctx;}
