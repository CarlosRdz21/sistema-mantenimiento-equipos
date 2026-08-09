# Sistema de Seguimiento de Mantenimiento de Equipos

Sistema web de 3 capas para administrar usuarios, tecnicos, equipos, mantenimientos, historial, reportes y notificaciones por correo.

## Estructura

- `frontend/`: Angular con Bootstrap y servicios para consumir la API REST.
- `backend/`: Node.js, Express, JWT, bcrypt, MySQL y SendGrid.
- `database/schema.sql`: script inicial para crear la base de datos y tablas.

## Puesta en marcha

1. Crea la base de datos:

```bash
mysql -u root -p < database/schema.sql
```

2. Configura variables de entorno:

```bash
copy backend\.env.example backend\.env
```

3. Instala dependencias:

```bash
npm run instalar:todo
```

4. Ejecuta backend y frontend en dos terminales:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Frontend: `http://localhost:4200`
Backend: `http://localhost:3000/api`

## Si npm falla con ECONNRESET

Ese error indica corte de red, proxy o antivirus/firewall interrumpiendo la descarga desde npm. Prueba:

```bash
npm cache verify
npm config set fetch-retries 5
npm config set fetch-retry-mintimeout 20000
npm config set fetch-retry-maxtimeout 120000
npm install --prefix backend
npm install --prefix frontend
```

Si estas en red empresarial, configura el proxy real:

```bash
npm config set proxy http://usuario:contrasena@host:puerto
npm config set https-proxy http://usuario:contrasena@host:puerto
```

## Primer usuario

Despues de cargar el SQL, entra a `/registro` y crea el primer usuario. Para desarrollo puedes elegir el rol `administrador`; en produccion conviene cerrar o restringir ese registro publico despues de crear la cuenta inicial.
