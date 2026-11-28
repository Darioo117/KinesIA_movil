// Catálogo de demostración basado en los datos facilitados para la interfaz.
// Valores de referencia: pueden variar por marca, preparación y tamaño de porción.
const rows = [
  ['Aceite de oliva (cucharada)', 'Grasa', 119, '15 ml'],
  ['Aceitunas', 'Grasa', 115, '100 g'],
  ['Aguacate', 'Grasa', 160, '100 g'],
  ['Almendras', 'Grasa', 579, '100 g'],
  ['Arándanos', 'Fruta', 57, '100 g'],
  ['Arroz blanco cocido', 'Carbohidrato', 130, '100 g'],
  ['Arroz integral cocido', 'Carbohidrato', 123, '100 g'],
  ['Atún en agua', 'Proteína', 132, '100 g'],
  ['Avena en hojuelas', 'Carbohidrato', 389, '100 g'],
  ['Brócoli', 'Verdura', 34, '100 g'],
  ['Calabacita', 'Verdura', 17, '100 g'],
  ['Camote cocido', 'Carbohidrato', 86, '100 g'],
  ['Carne de res magra', 'Proteína', 250, '100 g'],
  ['Cebolla', 'Verdura', 40, '100 g'],
  ['Claras de huevo', 'Proteína', 52, '100 g'],
  ['Crema de cacahuate', 'Grasa', 588, '100 g'],
  ['Espinaca', 'Verdura', 23, '100 g'],
  ['Fresas', 'Fruta', 32, '100 g'],
  ['Frijol cocido', 'Leguminosa', 127, '100 g'],
  ['Garbanzo cocido', 'Leguminosa', 164, '100 g'],
  ['Huevo entero', 'Proteína', 155, '100 g'],
  ['Hummus', 'Leguminosa', 166, '100 g'],
  ['Leche descremada', 'Lácteo', 34, '100 ml'],
  ['Leche entera', 'Lácteo', 61, '100 ml'],
  ['Lechuga', 'Verdura', 15, '100 g'],
  ['Lenteja cocida', 'Leguminosa', 116, '100 g'],
  ['Lomo de cerdo', 'Proteína', 242, '100 g'],
  ['Mango', 'Fruta', 60, '100 g'],
  ['Mantequilla', 'Grasa', 717, '100 g'],
  ['Manzana', 'Fruta', 52, '100 g'],
  ['Muslo de pollo sin piel', 'Proteína', 209, '100 g'],
  ['Naranja', 'Fruta', 47, '100 g'],
  ['Nueces', 'Grasa', 654, '100 g'],
  ['Pan blanco', 'Carbohidrato', 265, '100 g'],
  ['Pan integral', 'Carbohidrato', 247, '100 g'],
  ['Papa cocida', 'Carbohidrato', 87, '100 g'],
  ['Pasta cocida', 'Carbohidrato', 158, '100 g'],
  ['Pechuga de pollo', 'Proteína', 165, '100 g'],
  ['Pimiento morrón', 'Verdura', 31, '100 g'],
  ['Piña', 'Fruta', 50, '100 g'],
  ['Plátano', 'Fruta', 89, '100 g'],
  ['Plátano macho cocido', 'Carbohidrato', 122, '100 g'],
  ['Proteína de suero (cucharada)', 'Proteína', 120, '30 g'],
  ['Queso cheddar', 'Lácteo', 403, '100 g'],
  ['Queso panela', 'Lácteo', 240, '100 g'],
  ['Quinoa cocida', 'Carbohidrato', 120, '100 g'],
  ['Requerimiento', 'Lácteo', 98, '100 g'],
  ['Proteína de salmón', 'Proteína', 208, '100 g'],
  ['Sandía', 'Fruta', 30, '100 g'],
  ['Sardinas', 'Proteína', 208, '100 g'],
  ['Proteína de tempeh', 'Proteína', 192, '100 g'],
  ['Tofu firme', 'Proteína', 76, '100 g'],
  ['Tomate', 'Verdura', 18, '100 g'],
  ['Tortilla de maíz', 'Carbohidrato', 218, '100 g'],
  ['Uvas', 'Fruta', 69, '100 g'],
  ['Yogur griego natural', 'Lácteo', 97, '100 g'],
  ['Yogur natural', 'Lácteo', 61, '100 g'],
  ['Zanahoria', 'Verdura', 41, '100 g'],
];

export const FOODS = rows.map(([nombre, categoria, kcal, porcion], index) => ({
  id: `alimento-${index + 1}`,
  nombre,
  categoria,
  kcal,
  porcion,
}));

export const CATEGORIES = ['Todas las categorías', 'Grasa', 'Fruta', 'Carbohidrato', 'Proteína', 'Verdura', 'Leguminosa', 'Lácteo'];

export const DEFAULT_SELECTED = [
  'Aguacate', 'Arándanos', 'Arroz integral cocido', 'Avena en hojuelas',
  'Brócoli', 'Frijol cocido', 'Huevo entero', 'Manzana', 'Pechuga de pollo',
  'Plátano', 'Tortilla de maíz', 'Yogur natural',
];

export const MEAL_TITLES = ['Desayuno', 'Colación de la mañana', 'Comida', 'Colación de la tarde', 'Cena'];

export function makeMealExamples(foodsSelected) {
  // Combinaciones ilustrativas: no se calculan necesidades nutricionales ni porciones.
  const selected = FOODS.filter(food => foodsSelected.includes(food.nombre));
  const group = categories => selected.filter(food => categories.includes(food.categoria)).map(food => food.nombre);
  const all = selected.map(food => food.nombre);
  const take = (categories, pos) => {
    const groupNames = group(categories);
    return (groupNames.length ? groupNames : all)[pos % (groupNames.length || all.length)];
  };
  const meals = [
    [take(['Carbohidrato'], 0), take(['Fruta'], 0), take(['Lácteo', 'Proteína', 'Leguminosa'], 0)],
    [take(['Fruta'], 1), take(['Grasa', 'Lácteo'], 0)],
    [take(['Proteína', 'Leguminosa'], 0), take(['Verdura'], 0), take(['Carbohidrato'], 1)],
    [take(['Fruta'], 2), take(['Lácteo', 'Grasa', 'Leguminosa'], 1)],
    [take(['Proteína', 'Leguminosa'], 1), take(['Verdura'], 1), take(['Carbohidrato'], 2)],
  ];
  return meals.map((items, i) => ({ title: MEAL_TITLES[i], foods: [...new Set(items)] }));
}
