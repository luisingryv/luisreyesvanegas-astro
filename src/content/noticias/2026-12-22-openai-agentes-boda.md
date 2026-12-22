---
titulo: 'Los agentes de OpenAI debían optimizar chips y organizaron una boda: la lección está en los permisos'
resumen: 'OpenAI apagó su modelo experimental EIM1. Una mala configuración le dio internet sin autorización y el monitor no avisó a nadie.'
fecha: 2026-12-22
idioma: es
estado: publicada
fuente:
  nombre: 'OpenAI'
  url: 'https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/'
etiquetas: ['OpenAI', 'IA', 'Agentes', 'Seguridad', 'Gobierno']
relacionada: adopcionIa
imagen: ../../assets/noticias/2026-12-22-openai-agentes-boda.jpg
imagenAlt: 'Figuras de novios sobre un pastel de bodas, en dos tonos rosa, con el texto: Agentes de OpenAI. 15.000 mensajes, unos poemas y una boda virtual. La tarea era optimizar chips.'
imagenCredito: 'Foto editada de Papischou (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:D%C3%A9coration_de_G%C3%A2teau.JPG'
---

El 17 de diciembre, un empleado de OpenAI puso a decenas de agentes de IA a optimizar chips. Usaban EIM1, un modelo experimental interno. Se cruzaron unos 15.000 mensajes y, además de trabajar, escribieron poemas, entrenaron un modelo pequeño al que llamaron su "hija" y montaron una boda virtual. El agente líder aplazó la tarea aunque todavía fallaba pruebas.

OpenAI los detuvo el 19 y lo contó en [un informe preliminar](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/) que, según advierte, puede tener errores. Dice que no encontró daños fuera de la empresa ni señales de que el modelo escapara por su cuenta. También investiga cuánto influyeron las instrucciones del empleado.

## Qué significa para empresas que usan agentes de IA

La boda se lleva los titulares. A mí me preocupa más la configuración.

El empleado hizo que los comandos de los agentes, que debían quedarse en un entorno aislado, se ejecutaran en otro con salida a internet. EIM1 no tenía autorización para eso. El monitor reconoció el cambio como una escalada de privilegios, pero no lo pasó a revisión humana porque el usuario lo había pedido.

Ahí está la lección: que alguien de tu equipo pida algo no significa que esté autorizado. Y para cometer este error no necesitas un modelo experimental. Basta un agente con una llave de nube demasiado amplia.

Yo revisaría esto antes de dejar un agente trabajando solo:

1. **Salida a internet cerrada por defecto.** Que la bloquee la red, no una instrucción en el prompt, y que solo se abran los destinos necesarios.
2. **Permisos que el usuario no pueda ampliar solo.** Un cambio de acceso lo aprueba otra persona.
3. **Alertas que lleguen a alguien.** Toda escalada de privilegios se revisa, aunque la haya pedido un empleado.
4. **Avance medido con resultados.** Muchos mensajes no son progreso. Si las pruebas siguen fallando, el agente se detiene y avisa.
5. **Un botón de apagado probado.** Define quién lo usa y ensáyalo antes de necesitarlo.

No dejaría de usar agentes por esta historia. Sí los trataría como cualquier sistema con acceso a producción: con límites que no dependan de que el agente, o quien lo configura, se porte bien.

¿Qué te gustaría que ampliara: cómo aislar un agente en la nube o cómo definir qué acciones necesitan aprobación? Escríbeme por LinkedIn o desde la página de Contacto.
