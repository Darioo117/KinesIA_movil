const test=require('node:test');const assert=require('node:assert/strict');
const {evolve,fitness,tournament,makeIndividual,TITLES}=require('../data/genetic.cjs');
const {patientSessions,averagePrecision,mostUsedRoutine,lastSession,totalRepetitions,isEmail,isAngle,validSession}=require('../data/analytics.cjs');
const foods=[
  {nombre:'Arroz',categoria:'Carbohidrato'},
  {nombre:'Pechuga',categoria:'Proteína'},
  {nombre:'Manzana',categoria:'Fruta'},
  {nombre:'Brócoli',categoria:'Verdura'},
  {nombre:'Yogur',categoria:'Lácteo'},
  {nombre:'Frijol',categoria:'Leguminosa'},
  {nombre:'Aguacate',categoria:'Grasa'},
  {nombre:'Pasta',categoria:'Carbohidrato'},
];
const sessions=[
  {patientId:'a',routineId:'r1',repeticiones:8,precision:80,fecha:'2026-11-01'},
  {patientId:'a',routineId:'r1',repeticiones:10,precision:90,fecha:'2026-11-03'},
  {patientId:'b',routineId:'r2',repeticiones:6,precision:70,fecha:'2026-11-02'},
];
function seeded(seed=5){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/0x100000000;};}
test('01 El algoritmo genera cinco comidas',()=>assert.equal(evolve(foods,{generations:4,rng:seeded()}).meals.length,5));
test('02 Los títulos son los esperados',()=>assert.deepEqual(evolve(foods,{generations:4,rng:seeded()}).meals.map(m=>m.title),TITLES));
test('03 Las comidas solo usan alimentos seleccionados',()=>{const a=evolve(foods,{generations:4,rng:seeded()});assert.ok(a.meals.every(m=>m.foods.every(n=>foods.some(f=>f.nombre===n))));});
test('04 La mejor puntuación nunca baja',()=>{const h=evolve(foods,{generations:8,rng:seeded()}).history;assert.ok(h.every((n,i)=>i===0||n>=h[i-1]));});
test('05 El algoritmo rechaza menos de seis alimentos',()=>assert.throws(()=>evolve(foods.slice(0,5)),/seis/));
test('06 El algoritmo rechaza probabilidades incorrectas',()=>assert.throws(()=>evolve(foods,{mutation:1.2}),/Probabilidades/));
test('07 Se permiten parámetros de población y generaciones',()=>{const a=evolve(foods,{population:8,generations:7,rng:seeded()});assert.equal(a.history.length,7);assert.equal(a.population,8);});
test('08 La función fitness devuelve valor finito',()=>assert.ok(Number.isFinite(fitness(makeIndividual(foods.length,seeded()),foods))));
test('09 El torneo selecciona un individuo existente',()=>{const p=[[1],[2],[3]];assert.ok(p.includes(tournament(p,[1,2,3],seeded())));});
test('10 Sesiones solo del paciente asignado',()=>assert.equal(patientSessions(sessions,'a').length,2));
test('11 Precisión promedio calculada correctamente',()=>assert.equal(averagePrecision(patientSessions(sessions,'a')),85));
test('12 Precisión sin sesiones aparece como no disponible',()=>assert.equal(averagePrecision([]),null));
test('13 Rutina más usada correcta',()=>assert.equal(mostUsedRoutine(patientSessions(sessions,'a')),'r1'));
test('14 Última sesión correcta',()=>assert.equal(lastSession(patientSessions(sessions,'a')).fecha,'2026-11-03'));
test('15 Repeticiones totales correctas',()=>assert.equal(totalRepetitions(patientSessions(sessions,'a')),18));
test('16 Validaciones de email, ángulo y sesión',()=>{assert.equal(isEmail('a@ejemplo.com'),true);assert.equal(isEmail('no'),false);assert.equal(isAngle(90),true);assert.equal(isAngle(181),false);assert.equal(validSession(10,80),true);assert.equal(validSession(-1,120),false);});
