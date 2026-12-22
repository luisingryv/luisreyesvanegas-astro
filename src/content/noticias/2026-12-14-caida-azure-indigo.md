---
titulo: 'Una falla de Azure Storage duró 11 horas y una aerolínea canceló 287 vuelos: la lección para tu nube'
resumen: 'El almacenamiento de Azure falló en varias regiones a la vez e IndiGo, en India, tuvo que cancelar vuelos. Qué revisar antes de que te pase a ti.'
fecha: 2026-12-14
idioma: es
estado: publicada
fuente:
  nombre: 'Microsoft Azure'
  url: 'https://azure.status.microsoft/en-us/status/history/'
etiquetas: ['Azure', 'Microsoft', 'Resiliencia', 'Arquitectura']
relacionada: sesionArquitectura
imagen: ../../assets/noticias/2026-12-14-caida-azure-indigo.jpg
imagenAlt: 'Un avión de IndiGo en el aeropuerto de Delhi, en dos tonos ámbar, con el texto: Falla de Azure. 287 vuelos cancelados en un día por IndiGo. Según el ministerio de India.'
imagenCredito: 'Foto editada de Ravi Dwivedi (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Indigo_aircraft_at_Delhi_Airport_Terminal_1.jpg'
---

Entre las 17:20 UTC del 13 de diciembre y las 04:30 UTC del 14, una parte del almacenamiento de Azure falló en varias regiones, según el [historial de estado de Microsoft](https://azure.status.microsoft/en-us/status/history/) (incidente YG6T-SK8). También afectó a máquinas virtuales y bases de datos que dependen de él. A las 04:30 ya se había recuperado más del 99,9 % del acceso a los datos; la solución completa llegó a las 11:55. En su revisión preliminar, Microsoft explica la causa: un escaneo de seguridad interno y autorizado activó un defecto que estaba oculto en Host Agent, un componente de los servidores. No encontró evidencia de un ataque, y calcula que el arreglo definitivo estará en abril de 2027.

La cara más visible fue IndiGo, una aerolínea de India. Según [Upstox](https://upstox.com/news/business-news/latest-updates/microsoft-azure-outage-indi-go-restores-check-in-systems-287-flights-cancelled/article-205006/), que cita al Ministerio de Aviación Civil, canceló 287 de los 2.253 vuelos del lunes y hubo 51.264 pasajeros afectados. Sus sistemas de reservas y check-in volvieron hacia las 6 de la mañana, hora de India, pero las cancelaciones siguieron pesando en la operación del día.

## Qué significa para empresas que construyen en la nube

Para mí, el dato clave es "varias regiones". Muchas empresas copian su sistema en una segunda región y dan el tema por resuelto. Esa copia ayuda mucho, pero no cubre todo: si las dos regiones comparten un componente que falla, pueden caer juntas.

También me llama la atención la diferencia entre recuperar el sistema y recuperar el negocio. Los servidores vuelven en horas. Los aviones, las tripulaciones y los pasajeros tardan más en volver a su sitio.

No creo que la respuesta sea irse de Azure ni duplicar todo en otra nube. Eso cuesta y suma complejidad. Yo empezaría por aquí:

1. Hacer la lista de los procesos que no pueden parar: vender, cobrar, despachar, atender.
2. Anotar de qué depende cada uno, incluidos los proveedores de software que también corren en la nube.
3. Definir cuánto tiempo puede estar caído cada proceso y cuántos datos se pueden perder.
4. Preparar un modo mínimo para lo crítico, como una copia de consulta fuera de la plataforma principal o un procedimiento manual.
5. Ensayarlo. Un plan que nadie ha probado es solo un documento.
6. Configurar las alertas de Azure Service Health, como recomienda Microsoft, para enterarte antes que tus clientes.

Queda una lección más: lo que disparó la falla fue una tarea de seguridad rutinaria. Yo trataría los escaneos internos como cualquier cambio en producción: por etapas, una región a la vez y con una forma rápida de detenerlos.

¿Te gustaría que ampliara cómo armar un plan de continuidad sin duplicar toda tu nube? Escríbeme por LinkedIn o desde la página de Contacto.
