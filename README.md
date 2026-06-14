# Simulador TDC

Simulador TDC es una aplicación web educativa para estimar el costo de pagar una tarjeta de crédito en México. Permite capturar datos manuales del estado de cuenta, comparar escenarios de pago, visualizar una tabla de amortización, exportar resultados y revisar una gráfica de saldo contra intereses acumulados.

Este proyecto no usa backend, no requiere login y no consulta APIs externas. Todo funciona localmente en el navegador.

## Stack

- React
- Vite
- TypeScript
- Tailwind CSS

## Instalar dependencias

```bash
npm install
```

## Correr en local

```bash
npm run dev
```

Por defecto, Vite levanta la app en:

```text
http://localhost:4173/
```

También puede estar disponible en la IP local de la red, por ejemplo:

```text
http://192.168.x.x:4173/
```

## Crear build de producción

```bash
npm run build
```

El build se genera en la carpeta `dist/`.

## Vista previa del build

```bash
npm run preview
```

## GitHub Pages

El proyecto está configurado para publicarse bajo el path:

```text
/simulador-tdc/
```

La configuración está en `vite.config.ts`. En desarrollo usa `/`; en build usa `/simulador-tdc/`.

## Aviso educativo

Este simulador es informativo y educativo. Para mayor precisión, usa los datos de tu estado de cuenta. Los bancos pueden calcular intereses con reglas específicas según fechas, saldos promedio, comisiones, promociones y movimientos. Los resultados no sustituyen información oficial del banco ni asesoría financiera.
