# Frontend React Native

Aplicación sencilla en React Native + Expo, separada de los tres microservicios del backend.

Incluye:

- Login contra `srv-autenticacion`.
- Lista de personas contra `srv-gestion`.
- Descarga y compartir del reporte PDF contra `srv-reportes`.
- Perfil editable con links de redes sociales.
- Cierre de sesión y navegación simple.

## Ejecutar

```bash
npm install
npx expo start
```

Para Android, iOS o navegador se puede usar el QR de Expo Go o los comandos `npm run android`, `npm run ios` y `npm run web`. Expo recomienda iniciar proyectos nuevos con `create-expo-app` y ejecutar el servidor con `npx expo start`.

Las URLs se pueden cambiar mediante `.env` usando `.env.example` como base. El campo `ID de persona` es el identificador del registro en gestión; actualmente el backend no tiene una relación automática entre la cuenta de autenticación y la persona de gestión.
