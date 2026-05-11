export interface Product {
  id: string;
  category: string;
  name: string;
  presentations: string[];
}

export const CATEGORIES = [
  'Mezcales Joven',
  'Mezcales con Reposo',
  'Ediciones Especiales',
  'Cremas de Mezcal',
];

export const PRODUCTS: Product[] = [
  // Mezcales Joven (Clásicos y Silvestres)
  { id: 'espadin-joven', category: 'Mezcales Joven', name: 'Espadín Joven', presentations: ['200 ml', '250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'tobala', category: 'Mezcales Joven', name: 'Tobalá', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'tepeztate', category: 'Mezcales Joven', name: 'Tepeztate', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'cuishe', category: 'Mezcales Joven', name: 'Cuishe', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'mexicano', category: 'Mezcales Joven', name: 'Mexicano', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'cerrudo', category: 'Mezcales Joven', name: 'Cerrudo', presentations: ['375 ml', '750 ml'] },
  { id: 'jabali', category: 'Mezcales Joven', name: 'Jabalí', presentations: ['750 ml'] },

  // Mezcales con Reposo (Barrica)
  { id: 'reposado', category: 'Mezcales con Reposo', name: 'Reposado (10 meses)', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'anejo', category: 'Mezcales con Reposo', name: 'Añejo (4 años)', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },

  // Ediciones Especiales y Destilados
  { id: 'ensamble', category: 'Ediciones Especiales', name: 'Ensamble (Mexicano-Tobalá-Cuishe)', presentations: ['750 ml'] },
  { id: 'pechuga', category: 'Ediciones Especiales', name: 'Destilado con Pechuga', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'gusano', category: 'Ediciones Especiales', name: 'Abocado con Gusano', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'poleo', category: 'Ediciones Especiales', name: 'Abocado con Poleo', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'cedron', category: 'Ediciones Especiales', name: 'Abocado con Cedrón', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },

  // Cremas de Mezcal
  { id: 'crema-moka', category: 'Cremas de Mezcal', name: 'Moka', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'crema-pinon', category: 'Cremas de Mezcal', name: 'Piñón', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'crema-beso', category: 'Cremas de Mezcal', name: 'Beso Oaxaqueño', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'crema-mango', category: 'Cremas de Mezcal', name: 'Mango', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'crema-pina', category: 'Cremas de Mezcal', name: 'Piña', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'crema-pina-colada', category: 'Cremas de Mezcal', name: 'Piña Colada', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
  { id: 'crema-pistache', category: 'Cremas de Mezcal', name: 'Pistache', presentations: ['250 ml', '375 ml', '500 ml', '750 ml'] },
];

export function getProductKey(productId: string, presentation: string): string {
  return `${productId}_${presentation.replace(/\s/g, '')}`;
}
