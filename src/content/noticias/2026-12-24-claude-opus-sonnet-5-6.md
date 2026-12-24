---
titulo: 'Claude Opus 5.6 y Sonnet 5.6: mismo precio por token, pero apagar el razonamiento ahora da error'
resumen: 'Anthropic mantuvo los precios de sus dos modelos nuevos. Lo que cambia está en el código, el consumo y los bloqueos: esto revisaría antes de migrar.'
fecha: 2026-12-24
idioma: es
estado: publicada
fuente:
  nombre: 'Anthropic'
  url: 'https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6'
etiquetas: ['Claude', 'Anthropic', 'IA', 'Costos', 'Modelos']
relacionada: adopcionIa
imagen: ../../assets/noticias/2026-12-24-claude-opus-sonnet-5-6.jpg
imagenAlt: 'Consola de un órgano de iglesia, en dos tonos naranja, con el texto: Claude Sonnet 5.6. ≈10 % más de costo por defecto en Claude Code, con el mismo precio por token.'
imagenCredito: 'Foto editada de Adrian Tync (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Katowice_John_and_Paul_church_organ_console.jpg'
---

Anthropic lanzó el 21 de diciembre Claude Opus 5.6 y Claude Sonnet 5.6, disponibles también en AWS, Google Cloud y Microsoft Foundry. El precio por millón de tokens no cambia: Opus cuesta 4 dólares de entrada y 20 de salida; Sonnet, 2 y 10.

Según las pruebas que publicó la propia Anthropic, los dos superan a sus versiones anteriores en programación. También hay una polémica: Opus 5.6 bloquea la investigación sobre preentrenamiento, la primera etapa para construir un modelo de lenguaje. La empresa [lo explica por seguridad](https://www.anthropic.com/news/expanding-safeguards-ai-research). Según [Yahoo Finance](https://finance.yahoo.com/technology/article/anthropic-launches-claude-opus-56-and-sonnet-56-on-the-same-day-openai-debuts-new-model-214847850.html), sus críticos temen que eso concentre poder en los grandes laboratorios.

## Qué significa para empresas que usan Claude en la nube

Para la mayoría, el bloqueo no será el problema. Anthropic calcula que toca menos del 0,1 % de las sesiones. Yo miraría primero tres cambios menos comentados:

- **El razonamiento ya no se apaga.** Si tu código pide desactivarlo, la solicitud devuelve un error. Cambiar solo el nombre del modelo puede romper una integración.
- **Igual precio no es igual factura.** Con la configuración por defecto, Sonnet 5.6 cuesta cerca de 10 % más en Claude Code, porque carga más herramientas en su contexto.
- **Algunas solicitudes pasan a un modelo anterior.** Puede ocurrir en temas de biología, ciberseguridad y criptografía, y a veces afecta trabajo legítimo. En las aplicaciones de Claude es automático; en la API, lo tienes que activar tú.

Esto es lo que haría antes de migrar:

1. **Buscar en el código** dónde se apaga el razonamiento. Para Sonnet, Anthropic sugiere usar el esfuerzo bajo y subir `max_tokens`.
2. **Probar con tareas propias** y medir el costo por tarea terminada, no por token.
3. **Comparar niveles de esfuerzo.** En una prueba de programación de Anthropic, Sonnet 5.6 en nivel bajo superó a Sonnet 5.5, aunque costó más por tarea: 0,48 dólares frente a 0,37.
4. **Revisar la retención de datos.** Si usas Opus 5.6 con una cuenta de autoservicio, Anthropic o tu proveedor de nube guarda los datos 30 días. Las empresas pueden usarlo con retención cero.

Si hoy Sonnet 5.5 te funciona bien, no correría a cambiarlo en plenas fiestas. Probaría en enero, con un grupo pequeño y un tope de gasto.

¿Qué te gustaría que ampliara: cómo medir el costo por tarea o cómo probar un modelo nuevo sin afectar producción? Escríbeme por LinkedIn o desde la página de Contacto.
