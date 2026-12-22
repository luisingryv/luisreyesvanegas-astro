---
titulo: 'HCP Terraform vuelve tras 133 horas suspendido por un acceso no autorizado: qué revisar antes de usarlo'
resumen: 'HashiCorp restableció su servicio de Terraform en la nube tras un incidente de seguridad. Qué encontró su investigación y qué haría yo antes de desplegar.'
fecha: 2026-12-15
idioma: es
estado: publicada
fuente:
  nombre: 'HashiCorp'
  url: 'https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-15-2026/78844'
etiquetas: ['Seguridad', 'Terraform', 'HashiCorp', 'Credenciales']
relacionada: escalarInfraestructura
imagen: ../../assets/noticias/2026-12-15-hcp-terraform-suspendido.jpg
imagenAlt: 'Edificios en construcción con dos grúas, en dos tonos rojo, con el texto: HCP Terraform. 133 horas suspendido por seguridad, del 9 al 15 de diciembre.'
imagenCredito: 'Foto editada de kallerna (CC BY-SA 4.0), vía Wikimedia Commons; esta portada se comparte con la misma licencia'
imagenCreditoUrl: 'https://commons.wikimedia.org/wiki/File:Apartment_building_construction_site_Vuosaari_3.jpg'
---

HCP Terraform, el servicio en la nube con el que muchas empresas crean y cambian su infraestructura, volvió a funcionar el 15 de diciembre. HashiCorp avisó el 9 que había encontrado un acceso no autorizado en ese entorno y que lo suspendía para contenerlo. Entre ese aviso y el de regreso pasaron unas 133 horas, según las horas publicadas en [su boletín](https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-15-2026/78844).

El 17 de diciembre dio por terminada la investigación sobre el acceso a datos de clientes. Dice que no encontró evidencia de que alguien llegara a ellos vulnerando la plataforma. Lo que sí vio fue un posible uso malicioso de tokens de API de un grupo pequeño de clientes, dentro de los permisos que esos tokens ya tenían. Ya les avisó, pero no ha dicho cuántos son. Describe ese caso y el incidente del 5 de diciembre en sus sistemas de integración continua como dos rutas de ataque que coincidieron en el tiempo. Las versiones que instalas en tus propios servidores no están afectadas, y HashiCorp no encontró evidencia de que sus programas publicados fueran alterados.

## Qué significa para empresas que construyen en la nube

Una herramienta que despliega tu infraestructura suele tener permiso para crear, cambiar y borrar casi todo. Por eso yo la trataría como uno de los sistemas más sensibles de la empresa, aunque la administre un tercero.

HashiCorp cambió sus propias credenciales, pero su boletín no les pide a los clientes cambiar las suyas. Los investigadores de Aikido sí lo aconsejan, según [Sulat](https://news.sulat.com/2026/12/15/hcp-terraform-recovery/). Yo lo haría aunque no hubiera recibido aviso, y en este orden:

1. Exportar los registros de auditoría. En los planes Standard y Premium hay datos desde el 26 de noviembre, pero esa retención ampliada termina el 28 de diciembre.
2. Buscar actividad extraña en esos registros y en los de tu nube, con los indicadores que publicó HashiCorp.
3. Cambiar los tokens de API de HCP Terraform y las claves guardadas en variables y en los archivos de estado, empezando por las que pueden modificar producción.
4. Pasar a credenciales temporales y con permisos mínimos donde todavía haya claves fijas.
5. Revisar un plan completo, sin aplicarlo, para ver si algo cambió sin que lo supieras.
6. Reactivar la aplicación automática al final. HashiCorp la dejó apagada en todos los espacios de trabajo, y esa pausa te conviene.

Queda otra lección: ¿podrías hacer un cambio urgente si tu herramienta de despliegue no está disponible durante cinco días? Yo tendría una copia reciente y cifrada del estado, y un procedimiento de emergencia ya ensayado.

¿Qué te gustaría que ampliara: cómo pasar a credenciales temporales o cómo preparar ese plan de emergencia? Escríbeme por LinkedIn o desde la página de Contacto.
