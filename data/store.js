import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SELECTED, makeMealExamples } from './foods';

const KEY='kinesia_app_ficha_sdk58_version2';
const seedMeals=makeMealExamples(DEFAULT_SELECTED);
const seedPlans=[
  ['ejemplo-1','2026-11-06T12:00:00','6 nov 2026'],
  ['ejemplo-2','2026-11-05T16:00:00','5 nov 2026'],
  ['ejemplo-3','2026-11-05T12:00:00','5 nov 2026'],
  ['ejemplo-4','2026-11-05T08:00:00','5 nov 2026'],
].map(([id,fecha,fechaEtiqueta])=>({id,fecha,fechaEtiqueta,patientId:'mauro',selectedFoods:[...DEFAULT_SELECTED],meals:seedMeals,tipo:'Propuesta de 5 comidas',isDemo:true}));
const INITIAL={
  users:[
    {id:'coach',nombre:'Darío',email:'dario@gmail.com',rol:'entrenador',photo:null},
    {id:'mauro',nombre:'Mauro',email:'mauro@gmail.com',rol:'paciente',coachId:'coach',photo:null},
    {id:'admin',nombre:'Administrador',email:'admin@kinesia.com',rol:'administrador',photo:null},
  ],
  routines:[{id:'r1',nombre:'Abducción de Hombro',descripcion:'Elevación lateral del brazo.',angulo:90,foto:null,video:null}],
  sessions:[],
  plans:seedPlans,
};
const Context=createContext(null);
const freshId=()=>`${Date.now()}_${Math.random().toString(36).slice(2,10)}`;
function sanitize(raw){
  return {
    users:Array.isArray(raw.users)?raw.users:INITIAL.users,
    routines:Array.isArray(raw.routines)?raw.routines:INITIAL.routines,
    sessions:Array.isArray(raw.sessions)?raw.sessions:[],
    plans:Array.isArray(raw.plans)?raw.plans:[],
  };
}
export function DataProvider({children}){
  const [data,setData]=useState(INITIAL),[ready,setReady]=useState(false),[storageError,setStorageError]=useState('');
  useEffect(()=>{(async()=>{try{const saved=await AsyncStorage.getItem(KEY);if(saved)setData(sanitize(JSON.parse(saved)));}catch(e){setStorageError('No se pudieron cargar los datos locales.');}finally{setReady(true);}})();},[]);
  useEffect(()=>{if(ready)AsyncStorage.setItem(KEY,JSON.stringify(data)).catch(()=>setStorageError('Error al guardar datos locales.'));},[ready,data]);
  const actions=useMemo(()=>({
    addAccount:(payload)=>{const id=freshId();setData(old=>({...old,users:[...old.users,{id,photo:null,...payload}]}));return id;},
    updateUser:(id,patch)=>setData(old=>({...old,users:old.users.map(u=>u.id===id?{...u,...patch}:u)})),
    removeUser:(id)=>setData(old=>({
      ...old,users:old.users.filter(u=>u.id!==id),
      sessions:old.sessions.filter(s=>s.patientId!==id),
      plans:old.plans.filter(p=>p.patientId!==id),
    })),
    saveRoutine:(payload)=>setData(old=>({...old,routines:payload.id
      ? old.routines.map(r=>r.id===payload.id?{...r,...payload}:r)
      : [...old.routines,{...payload,id:freshId()}]})),
    deleteRoutine:id=>setData(old=>old.sessions.some(s=>s.routineId===id)?old:{...old,routines:old.routines.filter(r=>r.id!==id)}),
    addSession:(patientId,routineId,repeticiones,precision,notes,fecha)=>setData(old=>({...old,sessions:[...old.sessions,{
      id:freshId(),patientId,routineId,repeticiones:Number(repeticiones),precision:Number(precision),notes:notes||'',fecha:fecha||new Date().toISOString(),
    }]})),
    updateSession:(id,patch)=>setData(old=>({...old,sessions:old.sessions.map(s=>s.id===id?{...s,...patch}:s)})),
    savePlan:(patientId,selectedFoods,meals,gaInfo)=>setData(old=>({...old,plans:[{
      id:freshId(),patientId,selectedFoods,meals,fecha:new Date().toISOString(),tipo:'Propuesta de 5 comidas',
      ...(gaInfo?{gaInfo}:{})
    },...old.plans]})),
    reset:()=>setData(INITIAL),
  }),[]);
  return <Context.Provider value={{data,ready,storageError,...actions}}>{children}</Context.Provider>;
}
export function useData(){const context=useContext(Context);if(!context)throw new Error('DataProvider requerido');return context;}
export const average=(sessions)=>{const good=sessions.filter(s=>Number.isFinite(Number(s.precision)));return good.length?Math.round(good.reduce((sum,s)=>sum+Number(s.precision),0)/good.length):0;};
