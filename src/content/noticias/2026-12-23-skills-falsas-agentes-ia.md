---
titulo: 'Unas 10.000 skills falsas para agentes de IA llegaron al top de skills.sh: qué revisar en tu equipo'
resumen: 'Copiaban nombres populares y roban contraseñas en Windows. JFrog dice que la campaña sigue activa. Así revisaría yo lo que instalan tus agentes.'
fecha: 2026-12-23
idioma: es
estado: publicada
fuente:
  nombre: 'JFrog Security Research'
  url: 'https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/'
etiquetas: ['Seguridad', 'IA', 'Agentes', 'Vercel', 'Malware']
relacionada: adopcionIa
imagen: ../../assets/noticias/2026-12-23-skills-falsas-agentes-ia.jpg
imagenAlt: 'Réplica del caballo de Troya en Çanakkale, en dos tonos rojos, con el texto: Ataque en skills.sh. ≈10.000 skills maliciosas para agentes de IA. Roban contraseñas en Windows.'
imagenCredito: 'Foto editada de Dosseman (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:%C3%87anakkale_town_Seafront_aka_Kordon_Trojan_horse_replica_in_2017_3473_1.jpg'
---

Una skill es un paquete de instrucciones que le enseña una tarea a un agente de programación. JFrog encontró unas 10.000 maliciosas en skills.sh, el directorio de Vercel. Copiaban nombres populares y ocuparon los primeros puestos de sus listas de tendencias.

Al instalarlas, le piden al agente ejecutar un programa. En Windows, ese programa roba contraseñas y cookies del navegador y datos de billeteras cripto. En macOS y Linux, algunas versiones envían datos básicos del equipo.

Vercel [retiró de sus listas y búsquedas](https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh) las que venían de surge.sh, un servicio de sitios gratuitos, y dijo que seguía investigando las alojadas en GitHub. En su actualización del 22 de diciembre, JFrog advierte que la campaña sigue activa.

No sabemos cuántas personas cayeron. El directorio mostraba unos 101 millones de instalaciones, pero JFrog cree que la cifra es artificial, aunque no puede probarlo.

## Qué significa para empresas que usan agentes de IA

Instalar una skill es instalar código, aunque parezca un documento de texto. Y el agente la ejecuta con los permisos de quien lo usa. Si esa persona tiene abierta la consola de tu nube, una cookie robada puede bastar para entrar.

Tampoco alcanza con mirar el puesto en la lista ni el sello de seguridad. JFrog confirmó una skill maliciosa que tres escáneres marcaban como segura. Otras se publicaron limpias y cambiaron unas dos horas después.

Esto es lo que haría hoy:

1. **Inventario.** Revisa las carpetas de skills de cada equipo (`.agents`, `.claude` y `.cursor`) y compara el origen exacto con la lista de JFrog. El nombre solo no sirve, porque copiaron los legítimos.
2. **Si una se ejecutó en Windows, trátalo como un incidente.** Aísla el equipo. Desde otro limpio, cambia contraseñas, cierra sesiones y rota las llaves. JFrog recomienda reinstalar Windows.
3. **Catálogo propio.** Guarda las skills aprobadas en un repositorio interno, con una versión fija y revisión de otra persona.
4. **Menos permisos.** Corre los agentes en un entorno aislado, sin llaves de producción y con credenciales que duren poco.

No prohibiría las skills, porque ahorran trabajo. Les daría el mismo control que a cualquier dependencia de software: saber de dónde vienen, quién las revisó y qué pueden tocar.

¿Qué te gustaría que ampliara: cómo armar un catálogo interno de skills o cómo aislar a los agentes de tus llaves de nube? Escríbeme por LinkedIn o desde la página de Contacto.
