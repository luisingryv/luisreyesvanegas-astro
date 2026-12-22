---
titulo: 'Hackeo a DoorDash con ayuda de IA: 273,9 millones de correos y una pregunta para tu empresa'
resumen: 'DoorDash confirmó un ataque con herramientas de IA que expuso direcciones y teléfonos. Qué revisaría yo en tus datos de clientes.'
fecha: 2026-12-08
idioma: es
estado: publicada
fuente:
  nombre: 'BleepingComputer'
  url: 'https://www.bleepingcomputer.com/news/security/doordash-hack-allegedly-exposed-274-million-email-addresses/'
etiquetas: ['Seguridad', 'Hackeo', 'IA', 'Datos personales']
relacionada: sesionArquitectura
imagen: ../../assets/noticias/2026-12-08-hackeo-doordash.jpg
imagenAlt: 'Una fila de buzones al anochecer, en dos tonos rojos, con el texto: Hackeo a DoorDash. 273,9 millones de correos filtrados, según Have I Been Pwned.'
imagenCredito: 'Foto editada de Enoch Leung (CC BY-SA 2.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Row_of_mailboxes_at_dusk_(42049316942).jpg'
---

El 3 de diciembre, la empresa de domicilios DoorDash contó que unos atacantes usaron herramientas de IA para aprovechar una vulnerabilidad y entrar a sus sistemas. Se llevaron nombres, correos, teléfonos y direcciones de entrega. Según la empresa, no hubo acceso a contraseñas, tarjetas ni datos bancarios completos.

Cuatro días después apareció el tamaño. [Have I Been Pwned](https://haveibeenpwned.com/Breach/DoorDash2026), el servicio que te avisa si tus datos se filtraron, recibió 273,9 millones de correos únicos atribuidos a ese ataque. DoorDash no ha confirmado esa cifra ni ha dicho cuántas personas resultaron afectadas. Tampoco ha explicado cuál fue la falla. [Según BleepingComputer](https://www.bleepingcomputer.com/news/security/doordash-discloses-data-breach-caused-by-ai-powered-cyberattack/), los atacantes buscaron vulnerabilidades en sus sistemas entre el 22 de octubre y el 25 de noviembre.

## Qué significa para empresas que guardan datos de clientes en la nube

Es fácil quedarse con la parte de la IA. Yo me quedaría con otra pregunta: si alguien entra hoy a tu sistema, ¿cuántos registros se puede llevar antes de que te des cuenta?

Que no se filtraran tarjetas es buena noticia, pero una dirección no se cambia como una contraseña. Con tu nombre, tu teléfono y el lugar donde recibes pedidos, un mensaje falso suena muy real.

La IA sí cambia el ritmo: probar un sistema en busca de fallas cuesta menos tiempo. Una revisión de seguridad al año se queda corta.

Lo que yo haría:

- **Guardar menos.** Define cuánto tiempo necesitas la dirección y el teléfono de un cliente inactivo. Después, bórralos o hazlos anónimos. Lo que no guardas no te lo roban.
- **Ponerle límite a cada consulta.** Ninguna API ni cuenta de servicio debería poder leer toda la tabla de clientes.
- **Alertar por volumen.** Si un proceso que lee mil registros al día empieza a leer un millón, alguien debe enterarse en minutos.
- **Buscar tus fallas seguido.** Escaneos continuos, parches con fecha límite y prioridad para lo que está expuesto a internet.

Y si usas DoorDash, busca tu correo en Have I Been Pwned y desconfía de mensajes sobre pedidos o reembolsos que no esperabas.

¿Qué te gustaría que ampliara: cómo detectar una extracción masiva de datos o cómo definir cuánto tiempo guardarlos? Escríbeme por LinkedIn o desde la página de Contacto.
