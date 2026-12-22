---
titulo: 'Bedrock ya deja ponerle tope en dólares a cada usuario de IA: lo más útil de re:Invent para tu factura'
resumen: 'AWS anunció en re:Invent límites de gasto por usuario y un enrutamiento que manda cada pedido al modelo justo. Ambos están en vista previa.'
fecha: 2026-12-02
idioma: es
estado: publicada
fuente:
  nombre: 'About Amazon'
  url: 'https://www.aboutamazon.com/news/aws/amazon-bedrock-gateway-smart-routing-reduced-ai-costs'
etiquetas: ['AWS', 'Bedrock', 'IA', 'Costos', 're:Invent']
relacionada: optimizarCostos
imagen: ../../assets/noticias/2026-12-02-bedrock-limites-gasto-ia.jpg
imagenAlt: 'Tres medidores de electricidad viejos en una pared, en dos tonos ámbar, con el texto: Amazon Bedrock. 40-50 % menos costo de inferencia con el enrutamiento, según AWS. Vista previa.'
imagenCredito: 'Foto editada de Asurnipal (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Kos-Kos_city-Electricity_meter-01ASD.jpg'
---

En la presentación principal de re:Invent, el 1 de diciembre, AWS anunció dos piezas nuevas para Amazon Bedrock. La primera es [Bedrock Gateway](https://aws.amazon.com/bedrock/gateway/): permite fijar un límite en dólares para cada usuario, grupo o rol de IAM. Cuando alguien llega al límite, sus pedidos se frenan antes de llegar al modelo. Cada respuesta dice cuánto presupuesto queda, y cada cambio de límite queda registrado en CloudTrail. La segunda es el [enrutamiento inteligente](https://aws.amazon.com/bedrock/smart-routing/): envía cada pedido al modelo que mejor encaja dentro de una misma familia. Lo difícil va al modelo grande y lo simple, al barato. Según AWS, los primeros resultados muestran una calidad parecida con un costo de inferencia entre 40 % y 50 % menor que usar siempre el modelo más capaz. Las dos están en vista previa con acceso por solicitud, y AWS todavía no publicó precios ni regiones.

## Qué significa para empresas que construyen en la nube

El problema que esto ataca es real. Hoy muchas empresas reparten acceso a modelos sin saber quién gasta qué. La factura llega a fin de mes y nadie puede explicarla. Un tope por usuario cambia esa conversación: el gasto en IA pasa a tener dueño, como cualquier otro presupuesto.

El enrutamiento me parece igual de interesante, pero con cuidado. Un 40 % a 50 % menos es una cifra de AWS en pruebas tempranas, no una promesa para tu caso. Lo bueno es que se puede probar en modo de prueba con tráfico real antes de activarlo. Así se mide con datos propios y no con la diapositiva.

También hay que leer la letra chica. Que esté en vista previa significa que puede cambiar, y que no conviene montar un proceso crítico encima todavía. Sin precio conocido, tampoco se sabe cuánto del ahorro se queda en el camino.

Lo que yo haría desde ya:

1. Etiquetar el uso de Bedrock por equipo o rol, para saber quién consume hoy.
2. Definir cuánto debería gastar cada equipo al mes, aunque todavía no exista el tope automático.
3. Pedir acceso a la vista previa si el gasto en tokens ya pesa en la factura.
4. Separar las tareas simples de las complejas, porque ahí está el ahorro del enrutamiento.
5. Medir calidad antes y después de cambiar de modelo, no solo el costo.

¿Qué parte te gustaría que ampliara: cómo repartir presupuestos de IA por equipo o cómo probar el enrutamiento sin arriesgar la calidad? Escríbeme por LinkedIn o desde la página de Contacto.
