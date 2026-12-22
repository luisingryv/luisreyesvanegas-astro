---
titulo: 'OpenAI y Anthropic hallan debilidades en el cifrado de internet: qué revisar antes del 15 de marzo'
resumen: 'OpenAI y Anthropic dicen que no hay peligro inmediato, pero Chrome y Edge ya pusieron fecha. Lo que conviene revisar en tu nube.'
fecha: 2026-12-07
idioma: es
estado: publicada
fuente:
  nombre: 'Anthropic'
  url: 'https://www.anthropic.com/news/joint-statement-cryptography'
etiquetas: ['Seguridad', 'IA', 'Cifrado', 'Anthropic', 'OpenAI']
relacionada: sesionArquitectura
imagen: ../../assets/noticias/2026-12-07-ia-debilidades-cifrado.jpg
imagenAlt: 'Una caja con rotores de una máquina de cifrado Enigma, en dos tonos rojos, con el texto: IA y cifrado. 2027, OpenAI y Anthropic adelantan su nuevo cifrado. Primer semestre.'
imagenCredito: 'Foto editada de Nachosan (CC BY-SA 3.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Enigma_machine_National_Museum_of_Scotland_10.JPG'
---

El 5 de diciembre, OpenAI y Anthropic confirmaron que, cada una por su lado y mientras probaban modelos que aún no han lanzado, encontraron debilidades matemáticas en parte del cifrado que protege internet. Avisaron al gobierno de Estados Unidos y no publicaron cómo lo hicieron ni qué algoritmos están afectados. También aclaran que no es una amenaza inmediata para el público y que los estándares poscuánticos del NIST, los que deben reemplazar al cifrado actual, no tienen esas debilidades. Las dos adelantaron su propia migración al primer semestre de 2027.

Los navegadores ya pusieron fecha. [Chrome](https://blog.google/security/keeping-https-connections-safe-in-chrome/) planea dejar de confiar el 15 de marzo de 2027 en las autoridades que emiten certificados con claves ECDSA P-256, un tipo de clave criptográfica. [Edge](https://blogs.windows.com/msedgedev/2026/12/04/post-quantum-certificate-changes-coming-to-microsoft-edge/) hará lo mismo. Si tu sitio depende de una de ellas, tus visitantes verán una advertencia a pantalla completa.

## Qué significa para empresas que construyen en la nube

Yo no entraría en pánico. Nadie ha mostrado en público un ataque que rompa el cifrado de tu sitio hoy. Pero tampoco lo dejaría para después: cambiar certificados a última hora es una forma segura de tumbar algo en producción.

Además, que tu proveedor de nube migre no significa que tú ya migraste. [AWS lo explica bien](https://aws.amazon.com/security/post-quantum-cryptography/aws-pq-readiness-confidentiality/): CloudFront ya prefiere el cifrado poscuántico híbrido entre el visitante y su red, sin que hagas nada. En los balanceadores (ALB y NLB) y en API Gateway, el cambio lo tienes que activar tú.

Lo que yo haría, en este orden:

- **Esta semana:** revisar la cadena completa de certificados de cada dominio, incluida la raíz. Si alguna autoridad usa ECDSA P-256, pedir el reemplazo.
- **Este mes:** hacer un inventario de dónde usas cifrado: dominios, balanceadores, VPN, integraciones y aplicaciones móviles con certificados fijos.
- **Antes de marzo:** activar las políticas TLS poscuánticas donde dependan de ti. Primero en pruebas, por si algún cliente viejo deja de conectarse.
- **Con tus proveedores:** preguntarles por escrito para cuándo tienen su migración.

Empezaría por los datos que deben seguir siendo secretos dentro de diez años. Alguien puede guardarlos cifrados hoy y abrirlos cuando tenga cómo.

¿Qué te gustaría que ampliara: cómo revisar tus certificados o cómo activar el cifrado poscuántico en AWS? Escríbeme por LinkedIn o desde la página de Contacto.
