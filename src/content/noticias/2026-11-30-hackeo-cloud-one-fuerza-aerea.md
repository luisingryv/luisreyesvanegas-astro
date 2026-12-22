---
titulo: 'Hackean Cloud One, la nube de la Fuerza Aérea de EE. UU.: migraciones en pausa y actualizaciones bloqueadas'
resumen: 'Intrusos llegaron al plano de control de Cloud One, la plataforma que conecta apps militares con cuatro nubes. Qué se sabe y qué revisar en tu nube.'
fecha: 2026-11-30
idioma: es
estado: publicada
fuente:
  nombre: 'Reuters, vía Military Times'
  url: 'https://www.militarytimes.com/news/your-military/2026/11/27/hackers-breach-us-air-force-flagship-cloud-one-computing-platform/'
etiquetas: ['Seguridad', 'Hackeos', 'Migración', 'Multinube']
relacionada: sesionArquitectura
imagen: ../../assets/noticias/2026-11-30-hackeo-cloud-one-fuerza-aerea.jpg
imagenAlt: 'Un centro de ciberoperaciones de la Fuerza Aérea con pantallas y operadores, en dos tonos rojos, con el texto: Hackeo a Cloud One. 4 nubes comerciales detrás de la plataforma de la Fuerza Aérea. Migraciones en pausa.'
imagenCredito: 'Foto editada de dominio público, vía Wikimedia Commons'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Cyber_Airmen_further_defensive_cyber_operations_skills_(5167006).jpg'
---

El 27 de noviembre, Reuters contó que unos atacantes entraron a Cloud One, la plataforma de nube de la Fuerza Aérea de Estados Unidos. Cloud One nació en 2017 como un punto único para que las aplicaciones militares se conecten a cuatro nubes comerciales: AWS, Azure, Google Cloud y Oracle. Ahí corren sistemas de personal, nómina, logística, mantenimiento y uno que sigue municiones en más de 200 bases. Según una de las fuentes de Reuters, los intrusos aprovecharon una vulnerabilidad para llegar al plano de control, la parte que administra todo lo demás. Todavía no se sabe quién fue, hasta dónde llegó ni si se llevaron datos. Mientras investigan, se pausaron las migraciones de aplicaciones administrativas a la plataforma y se bloquearon las actualizaciones de las que ya están ahí. La Fuerza Aérea no comenta el estado de sus sistemas. [Federal News Network](https://federalnewsnetwork.com/air-force/2026/11/hackers-breach-air-forces-cloud-one-computing-environment/) confirmó parte de la historia, aunque su fuente ubica el hallazgo más temprano, a comienzos de este año.

## Qué significa para empresas que construyen en la nube

Lo que más me llama la atención no es el ataque. Es el efecto en cadena. Cuando el problema está en la capa que lo controla todo, se frenan las migraciones, se quitan permisos de administrador y nadie puede parchar. Justo cuando más hace falta.

Muchas empresas construyen su propia versión de esto: una zona de aterrizaje, una cuenta central de red o una plataforma interna que provisiona todo. Es una buena idea. Pero esa capa se vuelve la llave maestra y merece más cuidado que cualquier aplicación.

Esto es lo que yo revisaría:

1. **Quién administra la plataforma central.** Pocas personas, con MFA resistente a phishing y accesos que expiran.
2. **Dónde vive el plano de control.** Separado de las cargas de trabajo, con sus propios registros de auditoría guardados en otra cuenta.
3. **Cómo se parcha si todo está congelado.** Ten un procedimiento de emergencia probado para actualizar sin abrir la puerta otra vez.
4. **Qué pasa con la migración en curso.** Si la plataforma destino se detiene, ¿tu plan tiene un punto seguro donde pausar?
5. **Quién responde cuando cambia el proveedor.** Cloud One pasó de un contratista a otro hace poco. En cada traspaso, revisa accesos y llaves heredadas.

La lección es simple: centralizar ahorra trabajo, pero concentra el riesgo. La seguridad de esa capa tiene que crecer al mismo ritmo que lo que conectas a ella.

¿Qué parte te gustaría que ampliara: el diseño de la zona de aterrizaje o el plan para parchar en una emergencia? Escríbeme por LinkedIn o desde la página de Contacto.
