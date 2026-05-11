# Configuración de Firebase - El Rey Zapoteco

## Pasos para configurar Firebase

### 1. Crear proyecto en Firebase
1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Click en "Agregar proyecto"
3. Nombre del proyecto: `el-rey-zapoteco` (o el nombre que prefieras)
4. Puedes desactivar Google Analytics si no lo necesitas
5. Click en "Crear proyecto"

### 2. Configurar Firestore Database
1. En el menú lateral, ve a **Firestore Database**
2. Click en **Crear base de datos**
3. Selecciona modo de producción o prueba
4. Selecciona la ubicación más cercana (ej: `us-central1`)
5. Click en **Habilitar**

### 3. Obtener credenciales de configuración
1. Ve a **Configuración del proyecto** (ícono de engranaje)
2. En la pestaña **General**, baja hasta **Tus apps**
3. Click en el ícono de **Web** (`</>`)
4. Registra la app con el nombre "El Rey Zapoteco Web"
5. Copia las credenciales de configuración

### 4. Configurar en la aplicación
1. Abre el archivo `src/lib/firebase.ts`
2. Reemplaza los valores del objeto `firebaseConfig` con tus credenciales:

```typescript
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};
```

### 5. Reglas de Firestore (Para usuario único)
En la consola de Firebase, ve a Firestore > Reglas y configura:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

> **Nota:** Estas reglas son para uso de un único usuario. Si necesitas autenticación, configura Firebase Auth y ajusta las reglas.

### 6. Colecciones que se crearán automáticamente
- `clients` - Datos de clientes y sus precios personalizados
- `orders` - Pedidos y ventas
- `quotes` - Cotizaciones
- `settings` - Configuración general (logo, datos de empresa)

### 7. Firebase Storage (para el logo)
1. En el menú lateral, ve a **Storage**
2. Click en **Comenzar**
3. Selecciona modo de producción o prueba
4. Esto permitirá subir el logo de la empresa

## Estructura de datos

### Cliente
```json
{
  "id": "uuid",
  "name": "Nombre del cliente",
  "email": "email@ejemplo.com",
  "phone": "1234567890",
  "address": "Dirección",
  "rfc": "RFC123456",
  "customPrices": {
    "product_id_presentation": precio
  },
  "createdAt": "timestamp"
}
```

### Pedido
```json
{
  "id": "uuid",
  "clientId": "uuid",
  "items": [...],
  "total": 0,
  "deposit": 0,
  "balance": 0,
  "deliveryDate": "fecha",
  "status": "pending|delivered|cancelled",
  "invoiced": false,
  "notes": "",
  "createdAt": "timestamp"
}
```
