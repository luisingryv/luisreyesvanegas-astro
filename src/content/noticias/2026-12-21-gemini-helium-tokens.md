---
titulo: 'Gemini Helium cuesta igual por token, pero Google dice que usa 40 % menos: qué revisar en tu factura'
resumen: 'Google reemplazó Hydrogen a las cinco semanas. Y Gemini 3.8 Flash duplica su precio el 1 de enero: es buen momento para comparar modelos.'
fecha: 2026-12-21
idioma: es
estado: publicada
fuente:
  nombre: 'Google'
  url: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/'
etiquetas: ['Google', 'Gemini', 'IA', 'Costos', 'FinOps']
relacionada: optimizarCostos
imagen: ../../assets/noticias/2026-12-21-gemini-helium-tokens.jpg
imagenAlt: 'Globos que suben al cielo, en dos tonos ámbar, con el texto: Gemini Helium: más de 40 % menos tokens de salida que Hydrogen, según Google. Mismo precio por token.'
imagenCredito: 'Foto editada de Eve (CC BY-SA 3.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Ballonnen.jpg'
---

Google lanzó Gemini Helium el 18 de diciembre, cinco semanas después de Hydrogen, el modelo al que reemplaza. El precio de lista no cambió: 1,50 dólares por millón de tokens de entrada y 7,50 por millón de salida, según la [página de precios](https://aistudio.google.com/docs/pricing).

Lo que cambia es cuánto escribe. Google dice que Helium, en su configuración por defecto, iguala el mejor puntaje de inteligencia de Hydrogen con más de 40 % menos tokens de salida. En sus pruebas internas de programación, con razonamiento medio, calcula un costo entre 20 % y 30 % menor. Son cifras de Google, no de un tercero.

En la misma página de precios hay otro dato con fecha: Gemini 3.8 Flash pasa el 1 de enero de 0,75 y 3,75 dólares a 1,50 y 7,50. El doble, y justo lo que cuesta Helium.

## Qué significa para empresas que pagan IA por uso

El precio por token ya no alcanza para comparar modelos. Dos modelos con la misma tarifa pueden dejar facturas muy distintas si uno necesita más tokens para llegar a la misma respuesta. El razonamiento interno también se cobra como salida, aunque el usuario no lo vea.

Por eso yo mediría el costo por tarea terminada: cuánto cuesta un correo clasificado, un documento resumido o un caso resuelto, contando los reintentos.

Si usas Gemini, haría esto antes de que termine el año:

1. Busca qué aplicaciones llaman a Gemini 3.8 Flash y calcula su gasto con el precio de enero.
2. Toma una muestra de tareas reales y pásala por tu modelo actual y por Helium. Compara calidad, tokens de salida y costo total.
3. Prueba varios niveles de razonamiento. Helium viene en alto por defecto y agrega uno mínimo, que puede bastar para tareas simples.
4. Lee la [guía de migración](https://aistudio.google.com/docs/whats-new-gemini-helium) antes de cambiar el nombre del modelo. Por ejemplo, cambia la forma en que procesa los PDF.
5. No pruebes con datos de clientes en el nivel gratuito: Google indica que usa ese contenido para mejorar sus productos. En el nivel pago, no.

No cambiaría todo por un anuncio. Pero si el modelo se reemplaza cada pocas semanas, conviene que tu aplicación permita cambiarlo sin rehacerla y que tengas una prueba lista para repetir.

¿Qué te gustaría que ampliara: cómo medir el costo por tarea o cómo armar esa prueba para comparar modelos? Escríbeme por LinkedIn o desde la página de Contacto.
