import React,{useMemo,useState} from 'react';
import {Alert,Pressable,ScrollView,Text,TextInput,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {Button,Chip,Dialog,Pane,SectionTitle} from '../components/UI';
import {useData} from '../data/store';
import {useTheme} from '../theme';
import {CATEGORIES,DEFAULT_SELECTED,FOODS} from '../data/foods';
import {evolve} from '../data/genetic';
const lower=text=>String(text).toLocaleLowerCase('es-MX');
export default function PlanScreen({usuario}){
  const {C,s}=useTheme();const {data,savePlan}=useData();
  const [query,setQuery]=useState(''),[category,setCategory]=useState(CATEGORIES[0]),[selected,setSelected]=useState([...DEFAULT_SELECTED]),[detail,setDetail]=useState(null),[onlySelected,setOnlySelected]=useState(false),[generating,setGenerating]=useState(false);
  const plans=useMemo(()=>data.plans.filter(p=>p.patientId===usuario.id),[data.plans,usuario.id]);
  const filtered=useMemo(()=>FOODS.filter(f=>(category===CATEGORIES[0]||category===f.categoria)&&lower(f.nombre).includes(lower(query.trim()))&&(!onlySelected||selected.includes(f.nombre))),[category,query,onlySelected,selected]);
  function toggle(name){setSelected(prev=>prev.includes(name)?prev.filter(x=>x!==name):[...prev,name]);}
  function generate(){
    const foods=FOODS.filter(f=>selected.includes(f.nombre));
    if(foods.length<6)return Alert.alert('Faltan alimentos','Selecciona por lo menos seis alimentos para comparar combinaciones.');
    try{setGenerating(true);const result=evolve(foods);
      const saved={id:`vista-${Date.now()}`,patientId:usuario.id,selectedFoods:[...selected],meals:result.meals,fecha:new Date().toISOString(),tipo:'Propuesta genética de 5 comidas',gaInfo:{fitness:result.fitness,population:result.population,generations:result.generations,crossover:result.crossover,mutation:result.mutation,history:result.history}};
      savePlan(usuario.id,saved.selectedFoods,saved.meals,saved.gaInfo);setDetail(saved);
    }catch(e){Alert.alert('No se pudo generar',e.message||'Selecciona otros alimentos.');}finally{setGenerating(false);}
  }
  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.title}>Plan de alimentación</Text>
    <Text style={s.subtitle}>Catálogo de alimentos y algoritmo genético para organizar propuestas variadas en cinco comidas.</Text>
    <Pane><SectionTitle>Seleccionar alimentos</SectionTitle>
      <Text style={[s.muted,{marginBottom:12}]}>Valores aproximados del catálogo de la ficha técnica; pueden variar según el producto.</Text>
      <TextInput style={s.input} value={query} onChangeText={setQuery} placeholder="Buscar alimento..." placeholderTextColor={C.muted} autoCorrect={false}/>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop:12,marginBottom:9}} keyboardShouldPersistTaps="handled">
        {CATEGORIES.map(cat=><Chip key={cat} label={cat} selected={cat===category} onPress={()=>setCategory(cat)}/>)}</ScrollView>
      <Pressable onPress={()=>setOnlySelected(!onlySelected)} style={{flexDirection:'row',gap:6,alignItems:'center',marginBottom:11}}>
        <Ionicons name={onlySelected?'checkbox':'square-outline'} color={C.brown} size={18}/><Text style={{color:C.text,fontSize:13}}>Mostrar solo seleccionados</Text>
      </Pressable>
      <Text style={[s.muted,{marginBottom:10}]}>{selected.length} alimentos seleccionados · {filtered.length} visibles</Text>
      <View style={{flexDirection:'row',gap:8,flexWrap:'wrap',marginBottom:10}}>
        <Button title="Añadir visibles" variant="outline" onPress={()=>setSelected(prev=>[...new Set([...prev,...filtered.map(x=>x.nombre)])])}/>
        <Button title="Limpiar" variant="outline" onPress={()=>setSelected([])}/>
      </View>
      <View style={{borderWidth:1,borderColor:C.border,borderRadius:12,paddingHorizontal:10,backgroundColor:C.surface}}>
        {filtered.length?filtered.map(f=>{
          const checked=selected.includes(f.nombre);
          return <Pressable key={f.id} accessibilityRole="checkbox" accessibilityState={{checked}} onPress={()=>toggle(f.nombre)} style={{flexDirection:'row',alignItems:'center',paddingVertical:11,borderBottomWidth:1,borderBottomColor:C.border}}>
            <Ionicons name={checked?'checkbox':'square-outline'} color={checked?C.brown:C.muted} size={23}/>
            <View style={{flex:1,marginLeft:10,marginRight:7}}><Text style={{color:C.text,fontSize:13,fontWeight:'600'}}>{f.nombre}</Text><Text style={{color:C.muted,fontSize:11,marginTop:3}}>{f.categoria}</Text></View>
            <Text style={{color:C.muted,fontSize:10,textAlign:'right',maxWidth:100}}>{f.kcal} kcal / {f.porcion}</Text>
          </Pressable>;
        }):<Text style={[s.muted,{padding:14}]}>Sin resultados.</Text>}
      </View>
      <Button title={generating?'Generando...':'Generar plan con algoritmo genético'} disabled={generating} onPress={generate} style={{marginTop:14}}/>
    </Pane>
    <SectionTitle>Historial de planes ({plans.length})</SectionTitle>
    {plans.length?plans.map(p=><Pane key={p.id} style={{flexDirection:'row',alignItems:'center',gap:8}}>
      <View style={{flex:1}}><Text style={{color:C.text,fontWeight:'800'}}>{p.tipo||'Propuesta de 5 comidas'}</Text>
        <Text style={s.muted}>{p.fechaEtiqueta||new Date(p.fecha).toLocaleDateString('es-MX')} · {(p.selectedFoods||[]).length} alimentos</Text>
        {p.isDemo?<Text style={{color:C.muted,fontSize:11}}>Ejemplo del proyecto</Text>:null}</View>
      <Button title="Ver" variant="outline" onPress={()=>setDetail(p)}/>
    </Pane>):<Pane><Text style={s.muted}>Aún no hay propuestas guardadas.</Text></Pane>}
    <Text style={[s.muted,{marginTop:8}]}>El algoritmo optimiza variedad y grupos de alimentos, no calcula una dieta personal según peso. Las propuestas no sustituyen orientación profesional.</Text>
    <Dialog visible={!!detail} onClose={()=>setDetail(null)} title="Plan de cinco comidas">
      <Text style={[s.muted,{marginBottom:12}]}>{detail?.fechaEtiqueta||(detail?.fecha?new Date(detail.fecha).toLocaleDateString('es-MX'):'')}</Text>
      {(detail?.meals||[]).map((meal,i)=><View key={`${i}-${meal.title}`} style={{borderBottomWidth:1,borderColor:C.border,paddingVertical:10}}>
        <Text style={{color:C.brown,fontWeight:'800',fontSize:15,marginBottom:5}}>{meal.title}</Text><Text style={{color:C.text,lineHeight:21}}>{(meal.foods||[]).join(' · ')}</Text>
      </View>)}
      {detail?.gaInfo?<Pane style={{backgroundColor:C.pale,marginTop:12,marginBottom:4}}>
        <Text style={{color:C.text,fontWeight:'800',marginBottom:6}}>Datos del algoritmo genético</Text>
        <Text style={s.muted}>Población: {detail.gaInfo.population} · Generaciones: {detail.gaInfo.generations}</Text>
        <Text style={s.muted}>Selección por torneo · Cruce de un punto · Mutación aleatoria</Text>
        <Text style={s.muted}>Probabilidad de cruce: {Math.round(detail.gaInfo.crossover*100)}% · Mutación: {Math.round(detail.gaInfo.mutation*100)}%</Text>
        <Text style={s.muted}>Puntuación de variedad: {detail.gaInfo.fitness}</Text>
      </Pane>:null}
      <Text style={[s.muted,{marginTop:13,marginBottom:12}]}>Propuesta educativa de combinación de alimentos, no plan nutricional personalizado.</Text>
      <Button title="Cerrar" variant="outline" onPress={()=>setDetail(null)}/>
    </Dialog>
  </ScrollView>;
}
