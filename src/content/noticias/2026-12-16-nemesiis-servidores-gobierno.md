---
titulo: 'Un ataque con IA entró a 81 servidores del gobierno de EE. UU. en menos de 13 horas: revisa tus IIS'
resumen: 'La falla NemesIIS de Microsoft ya tenía parche cuando empezó el ataque. Por qué instalarlo no basta y qué revisar en tus servidores Windows.'
fecha: 2026-12-16
idioma: es
estado: publicada
fuente:
  nombre: 'Infrawatch'
  url: 'https://infrawatch.com/blog/artex-us-government-servers-nemesiis'
etiquetas: ['Seguridad', 'Hackeo', 'IA', 'Microsoft', 'Windows Server']
relacionada: sesionArquitectura
imagen: ../../assets/noticias/2026-12-16-nemesiis-servidores-gobierno.jpg
imagenAlt: 'El Capitolio de Estados Unidos al anochecer, en dos tonos rojos, con el texto: Ataque con IA. 81 servidores del gobierno de EE. UU. con puertas traseras. En menos de 13 horas, según Infrawatch.'
imagenCredito: 'Foto editada de Martin Falbisoner (CC BY-SA 3.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Capitol_at_Dusk.JPG'
---

El 8 de diciembre Microsoft corrigió NemesIIS (CVE-2026-142748), una falla crítica que permite tomar control de servidores web IIS con ASP.NET sin tener una cuenta. Al día siguiente empezó el ataque. Según [Infrawatch](https://infrawatch.com/blog/artex-us-government-servers-nemesiis), en menos de 13 horas alguien dejó puertas traseras en 81 servidores de 65 entidades públicas de Estados Unidos: federales, estatales y locales.

La firma cree que usó ARTEX, una herramienta de pruebas de seguridad con agentes de IA. El conteo sale de los registros del propio atacante, que quedaron expuestos, y no se verificó servidor por servidor. Reuters encontró allí dominios de la NASA y del Departamento de Energía, según [Cyber Security News](https://cybersecuritynews.com/nasa-us-government-ai-cyberattack-iis-flaw/). La Oficina de Patentes confirmó una intrusión "muy limitada". La NASA no la ha confirmado.

## Qué significa para empresas que construyen en la nube

El parche ya existía. Lo que cambió es el tiempo para instalarlo: si un atacante automatiza el trabajo, un ciclo mensual de parches queda corto para lo que está expuesto a internet.

Y llevar un servidor a la nube no lo arregla. Si administras máquinas virtuales con Windows, el parche del sistema te toca a ti. La falla afecta a .NET Framework 3.5 y 4.x; las versiones modernas, desde .NET 5, no están afectadas, según Microsoft.

Esto es lo que haría hoy:

1. Hacer la lista de servidores IIS expuestos, incluidos los de prueba y los de aplicaciones de terceros.
2. Instalar las dos actualizaciones: la de .NET Framework del 8 de diciembre y la de IIS del 10, que corrige [otra falla](https://www.cisa.gov/news-events/alerts/2026/12/10/critical-vulnerabilities-impacting-aspnet-and-net-framework-require-immediate-patching).
3. Reiniciar el servidor completo. [Microsoft](https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/) advierte que reiniciar solo IIS no alcanza.
4. Buscar archivos web que no sean de tu aplicación y procesos extraños. Si aparece una puerta trasera, reconstruir el servidor desde una copia limpia.
5. Cambiar las claves de máquina de ASP.NET y los secretos guardados en la configuración. Una clave robada sirve aunque ya hayas parcheado.
6. Aislar o retirar Windows Server 2012 y 2012 R2, que no tienen corrección listada, según [CERT-EU](https://cert.europa.eu/publications/security-advisories/2026-024/).

Si no puedes parchear hoy, un firewall de aplicaciones web ayuda a ganar tiempo, pero no reemplaza el parche.

La lección de fondo es de arquitectura: cuantos menos servidores tengas abiertos a internet, menos carreras de estas tienes que ganar.

¿Qué te gustaría que ampliara: cómo acelerar los parches o cómo modernizar aplicaciones viejas de .NET? Escríbeme por LinkedIn o desde la página de Contacto.
