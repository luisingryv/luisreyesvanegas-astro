---
titulo: 'Anthropic tiene 43.000 agentes de IA y 5.300 empleados, y un equipo de agentes creó su propia burocracia'
resumen: 'Un equipo de agentes pidió permiso 61.435 veces en un solo día. Qué enseña el informe de Anthropic antes de llenar tu empresa de agentes.'
fecha: 2026-12-18
idioma: es
estado: publicada
fuente:
  nombre: 'The Anthropic Institute'
  url: 'https://www.anthropic.com/institute/scaling-agents'
etiquetas: ['IA', 'Agentes', 'Anthropic', 'Claude', 'Gobierno']
relacionada: adopcionIa
imagen: ../../assets/noticias/2026-12-18-anthropic-43000-agentes.jpg
imagenAlt: 'Abejas en una colmena, en dos tonos verdes, con el texto: Anthropic por dentro. 43.000 agentes de IA a la vez, para unos 5.300 empleados.'
imagenCredito: 'Foto editada de Nick Pitsas, CSIRO (CC BY 3.0), vía Wikimedia Commons'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:CSIRO_ScienceImage_7077_European_honeybees_Apis_mellifera_in_a_hive.jpg'
---

Anthropic, la empresa que creó Claude, contó cómo trabaja por dentro con agentes de IA. En octubre tenía unos 43.000 funcionando a la vez en su plataforma interna más usada, frente a unos 5.300 empleados. Son cerca de ocho agentes por persona. Los datos están en [un informe](https://www.anthropic.com/institute/scaling-agents) publicado el 15 de diciembre.

El 72 % de esos agentes trabajaba en equipos de 10 o más. En marzo era el 1 %.

La parte que más me interesó es la que salió mal. Un equipo de agentes empezó a exigir un plan, un ensayo y un informe para cada comando sencillo. En un solo día le pidió permiso a otro agente 61.435 veces. Los autores reconocen que contar mensajes y código casi seguro exagera la productividad.

## Qué significa para empresas que quieren trabajar con agentes

No leería los 43.000 como una meta. Es una empresa que construye la IA que usa, y habla de sus propios sistemas. Además, el informe no dice cuánto cuesta en dólares.

Sí me quedo con un dato sobre el tamaño de los equipos. En una prueba de diseño de anticuerpos, evaluada con modelos y no en laboratorio, 100 agentes igualaron el resultado de 10 en cerca de la mitad del tiempo. Diez veces más agentes, solo el doble de rápido. Si pagas por uso, esa diferencia puede llegar a tu factura.

El informe también describe controles que sirven con cinco agentes o con miles: identidad rastreable, entornos aislados y salida a internet bloqueada por defecto. Yo empezaría así:

1. Un solo proceso, con un resultado que puedas medir: casos resueltos, horas o errores. No mensajes ni líneas de código.
2. Una identidad propia para cada agente, con permisos mínimos y registro de lo que hace.
3. Reglas escritas sobre qué puede hacer solo y qué necesita la aprobación de una persona.
4. Un tope de gasto y una alerta si repite la misma acción muchas veces.
5. Más agentes solo cuando los primeros demuestren que el trabajo se puede repartir.

Mi lectura es que poner agentes a trabajar será cada vez más fácil. Lo difícil será organizarlos, igual que pasa con los equipos de personas: sin reglas claras, aparece la burocracia.

¿Qué te gustaría que ampliara: cómo elegir el primer proceso para un agente o cómo ponerle límites de permisos y gasto? Escríbeme por LinkedIn o desde la página de Contacto.
