## Estructura del proyecto

```
frontend/
├── public/
├── src/
│   ├── components/   Piezas reutilizables de la interfaz (Navbar, campos de formulario, alertas)
│   ├── context/      Estado global de la aplicación (sesión del usuario y su rol)
│   ├── pages/        Pantallas completas, una por ruta (login, eventos, formularios)
│   ├── routes/       Definición de rutas y protección por sesión y rol
│   ├── services/     Comunicación con el backend (configuración de axios y llamadas a la API)
│   ├── utils/        Funciones auxiliares (validaciones, manejo de errores)
│   ├── App.jsx       Componente raíz de la aplicación
│   ├── main.jsx      Punto de entrada: monta React y activa el enrutador
│   └── index.css     Estilos globales
├── .env.example      Plantilla de variables de entorno
├── index.html
├── package.json
└── vite.config.js    Configuración de Vite y proxy hacia el backend
```
