---
titulo: 'Microsoft corrige 1.541 fallas en un mes, y en Azure el parche no basta: hay que rotar secretos'
resumen: 'El Patch Tuesday más grande de Microsoft trae una falla ya explotada en Azure API Management que robaba credenciales. Parchear no es suficiente.'
fecha: 2026-12-10
idioma: es
estado: publicada
fuente:
  nombre: 'BleepingComputer'
  url: 'https://www.bleepingcomputer.com/news/microsoft/microsoft-december-2026-patch-tuesday-fixes-1-541-flaws-four-zero-days/'
etiquetas: ['Seguridad', 'Microsoft', 'Azure', 'Parches', 'Secretos']
relacionada: escalarInfraestructura
imagen: ../../assets/noticias/2026-12-10-parches-microsoft-azure-api-management.jpg
imagenAlt: 'Un manojo de llaves colgado de la cerradura de una caja fuerte, en dos tonos rojos, con el texto: Parches de Microsoft. 1.541 fallas corregidas en diciembre, según BleepingComputer. 2 ya se explotaban. Rota tus secretos.'
imagenCredito: 'Foto editada de Tha-uzhavan (CC BY-SA 3.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Keys-_bunch-Tamil_Nadu.JPG'
---

El 8 de diciembre Microsoft publicó su paquete mensual de parches, y según el conteo de BleepingComputer es el más grande de su historia: 1.541 fallas corregidas, 105 de ellas críticas. Hay cuatro de día cero. Dos ya se usaban en ataques: una en Exchange Server, que permitía ejecutar código en el navegador de quien abría un correo en Outlook en la web, y otra en [Azure API Management](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-139934) (CVE-2026-139934). Esta última sirvió para robar credenciales y secretos de clientes, y BleepingComputer la vincula con ataques a empresas noruegas como Equinor. Afecta los niveles Developer, Basic, Standard y Premium de la versión clásica del servicio. Microsoft la corrigió en su nube el 19 de noviembre, pero aclara que eso no invalida las credenciales que ya se filtraron.

## Qué significa para empresas que construyen en la nube

La cifra récord llama la atención, pero lo que más me importa está en la falla de Azure. En un servicio administrado, el proveedor parchea por ti y tú no tienes que hacer nada. Aquí no alcanza. Si alguien se llevó una llave antes del 19 de noviembre, esa llave sigue sirviendo hasta que la cambies.

Es la lección de responsabilidad compartida en su versión más concreta: la nube arregla la plataforma, pero tus secretos son tuyos. Y una puerta de entrada de APIs suele guardar justo los secretos más valiosos: llaves de sistemas internos, de socios y de pagos.

Si usas Azure API Management clásico, esto es lo que haría esta semana:

1. Rotar las credenciales y los secretos guardados en API Management, como recomienda Microsoft.
2. Rotar también los secretos de Azure Key Vault a los que API Management hace referencia.
3. Revisar los registros de los sistemas a los que se llega con esas llaves, buscando accesos raros desde noviembre.
4. Si usas Entra Connect, aplicar el parche de este mes y vigilar los errores de sincronización que Microsoft indica.
5. Priorizar los servidores IIS expuestos a internet: el paquete también corrige una falla crítica en .NET Framework que permite ejecutar código sin autenticarse.

Si una llave robada todavía funciona un mes después, el problema no es la falla. Es que rotar secretos sigue siendo un trabajo manual y raro. Vale la pena automatizarlo antes del próximo incidente.

¿Te gustaría que ampliara cómo automatizar la rotación de secretos en Azure o en AWS? Escríbeme por LinkedIn o desde la página de Contacto.
