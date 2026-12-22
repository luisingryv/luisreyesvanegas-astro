---
titulo: 'S3 ya puede guardar en Intelligent-Tiering por defecto: el anuncio de re:Invent que toca tu factura'
resumen: 'Desde el 29 de noviembre, un bucket de S3 puede usar Intelligent-Tiering como clase por defecto. Qué cambia, qué no y cómo activarlo sin sorpresas.'
fecha: 2026-12-01
idioma: es
estado: publicada
fuente:
  nombre: "AWS What's New"
  url: 'https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-s3-intelligent-tiering-default-storage-class/'
etiquetas: ['AWS', 'S3', 'Costos', 'FinOps', 're:Invent']
relacionada: optimizarCostos
imagen: ../../assets/noticias/2026-12-01-s3-intelligent-tiering-por-defecto.jpg
imagenAlt: 'Tres discos duros externos apilados sobre una mesa de madera, en dos tonos verdes, con el texto: Amazon S3. +10.000 millones de dólares ahorrados con Intelligent-Tiering frente a S3 Standard, según AWS. Por defecto desde el 29 nov.'
imagenCredito: 'Foto editada de Shixart1985 (CC BY 2.0), vía Wikimedia Commons'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Three_external_hard_drives_are_stacked_on_a_wooden_table.jpg'
---

AWS arrancó re:Invent 2026 en Las Vegas con decenas de anuncios de agentes. Entre tantos, hay uno pequeño que me parece de los más útiles. El 29 de noviembre, Amazon S3 empezó a permitir que un bucket de propósito general use Intelligent-Tiering como clase de almacenamiento por defecto. Hasta ahora, todo lo que subías sin indicar la clase quedaba en S3 Standard. Con el cambio, esos objetos quedan en Intelligent-Tiering, que los mueve solos a niveles más baratos cuando nadie los usa: a los 30 días sin acceso pasan a Infrequent Access y a los 90 días, a Archive Instant Access. Está disponible en todas las regiones y no cuesta más que el precio normal de Intelligent-Tiering. Según AWS, sus clientes ya ahorraron más de 10.000 millones de dólares con esa clase frente a Standard. El cambio también aparece en el [resumen oficial de re:Invent](https://www.aboutamazon.com/news/aws/aws-re-invent-2026-ai-news-updates).

## Qué significa para empresas que construyen en la nube

En muchas cuentas, el gasto de S3 crece por inercia. Los equipos suben datos sin pensar en la clase, y nadie vuelve a mirarlos. Este cambio ataca justo eso: el ahorro deja de depender de que cada aplicación haga las cosas bien.

Pero hay letra pequeña, y conviene leerla en la [documentación](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-default-storage-class.html):

- **Solo aplica a lo nuevo.** Los objetos que ya están en el bucket no se mueven. Para esos necesitas una regla de ciclo de vida.
- **Los archivos pequeños no ganan.** Los objetos de menos de 128 KB se guardan, pero siempre se cobran como acceso frecuente.
- **Las réplicas no lo heredan.** Mantienen la clase del origen o la que diga la configuración de replicación.
- **Las copias sí cambian.** Una copia sin clase explícita toma la del bucket destino, no la del objeto original.

Yo haría esto:

1. Revisa en Storage Lens qué buckets tienen datos que casi nadie lee.
2. Mira el tamaño promedio de los objetos. Si son miles de archivos diminutos, el beneficio será bajo.
3. Activa el cambio por código, con la propiedad `DefaultStorageClass` en CloudFormation, para que quede igual en todos los ambientes.
4. Agrega una regla de ciclo de vida para lo que ya existe.
5. Compara la factura de S3 en uno o dos meses antes de extenderlo a todo.

No es magia ni un ahorro garantizado. Es un buen valor por defecto, y en FinOps los valores por defecto pesan mucho.

¿Te gustaría que ampliara cómo revisar tus buckets antes de activarlo, o cómo mover los objetos que ya tienes? Escríbeme por LinkedIn o desde la página de Contacto.
