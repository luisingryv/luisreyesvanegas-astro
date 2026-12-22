---
titulo: 'Amazon lanza Ergo, su propio modelo de pesos abiertos: barato, rápido y para correr donde quieras'
resumen: 'AWS presentó en re:Invent Ergo, un modelo abierto para código y agentes a 1 dólar por millón de tokens de entrada en Bedrock. Qué cambia y cómo probarlo.'
fecha: 2026-12-03
idioma: es
estado: publicada
fuente:
  nombre: 'AWS News Blog'
  url: 'https://aws.amazon.com/blogs/aws/aws-builds-for-more-ambitious-agents/'
etiquetas: ['AWS', 'IA', 'Bedrock', 'Modelos abiertos', 're:Invent']
relacionada: adopcionIa
imagen: ../../assets/noticias/2026-12-03-amazon-ergo-modelo-abierto.jpg
imagenAlt: 'Las esferas de vidrio de la sede de Amazon en Seattle vistas desde arriba, en dos tonos violeta, con el texto: Amazon Ergo. 1 dólar por millón de tokens de entrada en Bedrock. Pesos abiertos.'
imagenCredito: 'Foto editada de Sea Cow (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Amazon_spheres_W.jpg'
---

El 1 de diciembre, en re:Invent, AWS presentó Amazon Ergo, un modelo propio de pesos abiertos. Está pensado para programar y para flujos con agentes, y ya está disponible en Amazon Bedrock. Según AWS, en Bedrock genera más de 400 tokens de salida por segundo y cuesta 1 dólar por millón de tokens de entrada y 3 por millón de salida. Hay un modo turbo de 2.200 tokens por segundo, todavía en vista previa limitada y sin precio. En sus pruebas internas, AWS dice que Ergo terminó tareas 3,5 veces más rápido que Opus 5.5 y a una décima parte del costo. Como los pesos son abiertos, se puede correr en infraestructura propia o ajustar con SageMaker AI. Según [CNBC](https://www.cnbc.com/2026/12/01/aws-ergo-open-weight-ai-model.html), los pesos se descargan desde Hugging Face con una licencia que permite uso comercial, y AWS lo presenta como una opción hecha en Estados Unidos frente a los modelos abiertos chinos.

## Qué significa para empresas que construyen en la nube

Lo primero que me llama la atención es el precio. Para tareas de código y agentes, que consumen muchos tokens, un modelo así puede cambiar la cuenta de un proyecto. Pero las comparaciones de velocidad y costo son de AWS, con sus propias pruebas. No reemplazan medir con tus datos.

Lo segundo es el control. Un modelo abierto se puede correr dentro de tu propia red. Eso le sirve a quien tiene datos sensibles o reglas que le impiden mandarlos a un tercero. Y le sirve a quien teme quedarse amarrado a un solo proveedor de modelos.

También veo el contexto regulatorio. Muchas empresas usan modelos abiertos chinos porque son baratos. Si las reglas en Estados Unidos se endurecen, tener una alternativa a mano reduce el riesgo.

Lo que yo haría esta semana:

1. Elegir dos o tres tareas reales, como revisar código o resolver tickets, y correrlas con Ergo y con el modelo que usas hoy.
2. Medir calidad, tiempo y costo por tarea completa, no solo el precio por token.
3. Revisar la licencia antes de usarlo en un producto, sobre todo si revendes servicios de IA.
4. Dejar el modo turbo para después: está en vista previa y sin precio.

¿Qué parte te gustaría que ampliara: cómo comparar modelos con tus propias tareas o cuándo conviene correr un modelo abierto en tu propia infraestructura? Escríbeme por LinkedIn o desde la página de Contacto.
