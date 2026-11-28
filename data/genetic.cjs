// Algoritmo genético educativo que busca variedad y grupos de alimentos.
// No calcula necesidades calóricas ni prescribe porciones o cambios de peso.
const TITLES=['Desayuno','Colación de la mañana','Comida','Colación de la tarde','Cena'];
const POPULATION=40, GENERATIONS=65, CROSSOVER=0.85, MUTATION=0.2;
const CATEGORY_TARGETS=[
  ['Carbohidrato','Fruta','Lácteo','Proteína'],
  ['Fruta','Grasa','Lácteo','Leguminosa'],
  ['Proteína','Leguminosa','Verdura','Carbohidrato'],
  ['Fruta','Lácteo','Grasa','Leguminosa'],
  ['Proteína','Leguminosa','Verdura','Carbohidrato'],
];
function makeIndividual(n,rng){return Array.from({length:15},()=>Math.floor(rng()*n));}
function countDistinct(arr){return new Set(arr).size;}
function fitness(ind,foods){
  const byCategory=new Set(foods.map(f=>f.categoria));
  const unique=countDistinct(ind);
  let score=unique*6;
  for(let m=0;m<5;m++){
    const current=ind.slice(m*3,m*3+3).map(i=>foods[i]);
    const cats=current.map(f=>f.categoria);
    score+=countDistinct(cats)*4;
    score-= (3-countDistinct(ind.slice(m*3,m*3+3)))*9;
    const relevant=CATEGORY_TARGETS[m].filter(c=>byCategory.has(c));
    score+=relevant.filter(c=>cats.includes(c)).length*5;
  }
  return score;
}
function tournament(pop,scored,rng){let best=Math.floor(rng()*pop.length);for(let i=0;i<3;i++){const idx=Math.floor(rng()*pop.length);if(scored[idx]>scored[best])best=idx;}return pop[best];}
function evolve(foods,{population=POPULATION,generations=GENERATIONS,crossover=CROSSOVER,mutation=MUTATION,rng=Math.random}={}){
  if(!Array.isArray(foods)||foods.length<6)throw new Error('Selecciona al menos seis alimentos distintos.');
  if(!Number.isInteger(population)||population<4||!Number.isInteger(generations)||generations<1)throw new Error('Parámetros incorrectos.');
  if(crossover<0||crossover>1||mutation<0||mutation>1)throw new Error('Probabilidades incorrectas.');
  const normalized=[...new Map(foods.map(f=>[f.nombre,f])).values()];
  if(normalized.length<6)throw new Error('Se requieren seis alimentos diferentes.');
  let pop=Array.from({length:population},()=>makeIndividual(normalized.length,rng));
  let best=null,bestScore=-Infinity;const history=[];
  for(let g=0;g<generations;g++){
    const scores=pop.map(ind=>fitness(ind,normalized));
    const order=scores.map((score,i)=>({i,score})).sort((a,b)=>b.score-a.score);
    if(order[0].score>bestScore){bestScore=order[0].score;best=[...pop[order[0].i]];}
    history.push(bestScore);
    const next=[[...pop[order[0].i]],[...pop[order[1].i]]];
    while(next.length<population){
      const a=tournament(pop,scores,rng),b=tournament(pop,scores,rng);
      let child=[...a];
      if(rng()<crossover){const pos=1+Math.floor(rng()*(a.length-1));child=[...a.slice(0,pos),...b.slice(pos)];}
      child=child.map(gene=>rng()<mutation?Math.floor(rng()*normalized.length):gene);
      next.push(child);
    }
    pop=next;
  }
  return {
    meals:TITLES.map((title,i)=>({title,foods:[...new Set(best.slice(i*3,i*3+3).map(index=>normalized[index].nombre))]})),
    fitness:bestScore,history,population,generations,crossover,mutation,
  };
}
module.exports={evolve,fitness,tournament,makeIndividual,TITLES};
