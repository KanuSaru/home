---
title: Por qué correr un modelo cuesta lo que cuesta
date: 2027-01-13
tags: machine learning, LLMs, inferencia
series: maths-to-language-models
summary: La primera palabra de una respuesta se demora y el resto sale de corrido. Los tokens de salida cuestan varias veces más que los de entrada. Los chats largos se comen la memoria, y aun así un modelo de 8 mil millones de parámetros cabe en una consola portátil. Tres ideas lo explican todo: prefill y decode, la caché KV y la cuantización. Aquí van con las cuentas para que las compruebes tú.
description: Prefill vs. decode, la caché KV y la cuantización, con las cuentas: por qué la salida cuesta más, por qué el contexto largo gasta memoria y por qué modelos grandes caben en máquinas pequeñas.
---

Usa modelos de lenguaje un tiempo y aparecen unos patrones:

- La respuesta se demora un momento en empezar, y luego sale a un ritmo constante.
- Casi todas las APIs cobran varias veces más por cada token que escribe el modelo que por cada token que tú mandas.
- La entrada en caché es mucho más barata que la entrada nueva, pero cambia una palabra cerca del principio y el descuento desaparece.
- Una conversación larga necesita muchísima más memoria que una corta.
- Un modelo de 8 mil millones de parámetros, que en el papel necesita 16 GB, corre sin problema en un portátil con 16 GB de memoria en total.

Ninguna de estas cosas es una decisión de negocio disfrazada de física. Salen de cómo corre en hardware real el ciclo de [qué pasa en una llamada a un LLM](/es/notes/what-happens-in-one-call-to-an-llm/). Tres ideas las cubren.

## Prefill y decode

Una llamada tiene dos fases que se comportan muy distinto.

El **[prefill](term:prefill-decode)** es leer tu prompt. Todos sus tokens ya se conocen, así que el modelo puede pasarlos juntos por las capas, como un solo lote grande de multiplicaciones de matrices. Para eso están hechas las GPUs, y en una GPU de centro de datos unos cientos de tokens pasan en más o menos el tiempo que toma leer los pesos una vez. Esa es la pausa antes de la primera palabra.

El **decode** es escribir la respuesta, y está obligado a ir de a un token: el token 2 no se puede calcular hasta que se escoja el token 1. Cada paso es una pasada completa por el modelo para un solo token. Las cuentas para un token son pocas, pero cada peso igual tiene que viajar de la memoria al procesador. Así que el decode no está limitado por qué tan rápido multiplica el chip, sino por qué tan rápido la memoria le entrega los pesos.

Eso da una regla práctica que puedes sacar en papel:

$$\text{tokens por segundo} \lesssim \frac{\text{ancho de banda de memoria}}{\text{tamaño de los pesos}}$$

Un modelo de 8B guardado con 16 bits por peso pesa unos 16 GB. En una máquina cuya memoria mueve 100 GB por segundo, eso da como mucho unos 6 tokens por segundo, sin importar qué tan rápido sea su procesador.

Por eso la salida cuesta más que la entrada. Cada token de entrada es una pequeña parte de una gran pasada en paralelo; cada token de salida necesita una pasada propia. Los proveedores lo suavizan haciendo decode para muchos usuarios a la vez, así un viaje de los pesos por la memoria sirve a todo un lote, pero el desbalance se queda y se ve en el precio.

Esta es una llamada en una línea de tiempo, con los tamaños publicados de un modelo de 8B y las velocidades de una GPU para juegos.[^4090] Las dos fases crecen de forma tan distinta que el bloque azul del prompt a veces casi no se ve.

::phases caption="Tiempos en el mejor caso para Llama 3.1 8B con 16 bits en una GPU del tipo RTX 4090 (más o menos 1 TB/s de memoria y 165 billones de operaciones por segundo). En la práctica es más lento; las proporciones se mantienen."

## La caché KV

El decode tiene una trampa. En el paso de atención, cada token nuevo mira hacia atrás a todos los anteriores. Si recalculas todo sobre los tokens anteriores en cada paso, escribir el token 1.000 significaría rehacer el trabajo de los 999 que vinieron antes.

Así que el modelo guarda lo que la atención necesita de cada token anterior: dos vectores por token y por capa, llamados la **clave** (key) y el **valor** (value). Cada token nuevo agrega los suyos y lee los de todos los demás. Ese almacén es la **[caché KV](term:kv-cache)**, y es la razón por la que el decode solo tiene que procesar el token más nuevo.

No es pequeña. Su tamaño por token es:

$$2 \times \text{capas} \times \text{cabezas KV} \times \text{tamaño de cabeza} \times \text{bytes por número}$$

Para Llama 3.1 8B, cuyos tamaños son públicos:[^llama] $2 \times 32 \times 8 \times 128 \times 2 = 131.072$ bytes, o 128 KB por cada token de la conversación.

| tokens en contexto | caché KV |
|---|---|
| 1.000 | unos 0.13 GB |
| 8.000 | más o menos 1 GB |
| 32.000 | unos 4.2 GB |
| 128.000 | unos 16.8 GB |

Con el contexto completo del modelo, 128.000 tokens, la caché pesa más que los propios pesos de 16 bits. Esa es la memoria que se come un chat largo, y la razón por la que servir contextos largos es caro aunque casi todo el texto sea viejo. (Las "8 cabezas KV" ya son un ahorro: el modelo tiene 32 cabezas de atención, pero comparten 8 juegos de claves y valores, y eso hace la caché cuatro veces más pequeña.[^gqa])

La figura pone la tabla al lado de los pesos y de la memoria de unas cuantas máquinas reales, para que veas dónde deja de caber un contexto dado.

::kvcache caption="Memoria de Llama 3.1 8B: los pesos más la caché KV, con claves y valores guardados en 16 bits. Las líneas punteadas son cuánta memoria tienen algunas máquinas comunes."

**La [caché de prompts](term:prompt-caching) es esta caché guardada entre llamadas.** Si tu siguiente petición empieza exactamente con los mismos tokens, el proveedor puede reusar las claves y valores guardados en vez de rehacer el prefill, así que cobra menos.[^cache] Pero las claves y valores de cada token dependen de todos los tokens anteriores. Cambia una palabra cerca del principio y todo lo que viene después es distinto, y por eso la caché es un *prefijo*: lo estable primero, lo que cambia al final.

En la práctica, eso vuelve el orden de un prompt una decisión de costo. Abajo hay uno típico: instrucciones, herramientas, un documento de referencia, el chat hasta ahora y un mensaje nuevo.

::prefix caption="Un prompt de unos 30.000 tokens. Se supone que la entrada en caché cuesta una décima parte de la entrada nueva, una proporción común; el descuento exacto depende del proveedor."

## Cuantización

La última idea trata de hacer los pesos más pequeños. En el entrenamiento un peso suele guardarse en 16 bits. La **[cuantización](term:quantization)** lo guarda en menos, redondeando cada uno al más cercano de un conjunto de valores más pequeño:

| bits por peso | un modelo de 8B |
|---|---|
| 16 | 16 GB |
| 8 | unos 8.5 GB |
| 4 | unos 4.9 GB |

(Los formatos de 8 y 4 bits quedan en algo más de un byte y de medio byte por peso, porque cada bloquecito de pesos guarda además un número de escala para deshacer el redondeo.)

¿Cuánto daña el redondeo? Para casi todos los usos, 8 bits es difícil de distinguir del original, y 4 bits pierde un poco, normalmente menos que pasarse a un modelo más pequeño.[^4bit] Por debajo de 4 bits la calidad cae rápido. Por eso las descargas por defecto en herramientas como Ollama son de 4 bits.[^ollama]

Este es ese redondeo sobre 32 pesos de un bloque, hecho de la forma más simple: se toma el peso más grande, se parte el rango hasta él en niveles igual de espaciados, y cada peso se mueve al nivel más cercano.

::quantize caption="Arriba: los pesos originales. En el medio: los niveles que puede usar este bloque. Abajo, en azul: dónde cae cada peso. Los formatos reales ponen sus niveles con más astucia, pero parten de esto."

Como el decode está limitado por mover pesos, pesos más pequeños también son más rápidos. El modelo de 4 bits tiene más o menos un tercio de los bytes que leer por token, así que su techo de velocidad es unas tres veces más alto. La cuantización es lo que convierte "no cabe" en "cabe y corre a velocidad de lectura".

Junta las piezas y puedes estimar qué tan rápido correrá un modelo en una máquina antes de descargar nada: la regla práctica de la primera sección, para cada forma de guardar los pesos.[^machines]

::bandwidth caption="Techos, no mediciones: las velocidades reales quedan por debajo. Un modelo cuenta como que cabe si deja 1.5 GB libres para la caché KV y todo lo demás."

## Mídelo tú mismo

Las tres cosas se ven en tu propia máquina. Con [Ollama](https://ollama.com/) instalado:

```bash
ollama run llama3.1:8b --verbose
```

Después de cada respuesta imprime, entre otras cosas, un **prompt eval rate** y un **eval rate** en tokens por segundo. El primero es el prefill y el segundo el decode. Pega un prompt largo y mira cómo el primer número sale muchísimo más alto que el segundo.

Luego saca tu techo. Busca el ancho de banda de memoria de tu máquina, divídelo por el tamaño del modelo en disco (`ollama list` lo muestra) y compáralo con el eval rate que te dio. Vas a quedar por debajo del techo, porque nada corre al pico teórico, pero cerca. Prueba una cuantización más grande del mismo modelo (las etiquetas `q8_0`) y mira cómo el eval rate baja más o menos en proporción al tamaño.

## Lo que hay que llevarse

- **El prefill es rápido y en paralelo; el decode es lento y en serie.** Los prompts largos cuestan poco tiempo; las respuestas largas cuestan mucho. Pide salidas cortas cuando puedas.
- **La velocidad del decode es la velocidad de la memoria.** El ancho de banda dividido por el tamaño del modelo es tu techo.
- **La caché KV crece con cada token del contexto.** El contexto largo es una cuenta de memoria, no solo de tokens.
- **La caché de prompts reusa esa caché para un prefijo fijo.** Pon arriba lo que no cambia.
- **La cuantización encoge los pesos.** 4 bits es el punto dulce habitual para correr modelos en local.

[^4090]: NVIDIA, documento técnico [*Ada GPU Architecture*](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf), apéndice A: la RTX 4090 tiene 24 GB de memoria a 1.008 GB/s y llega a 165.2 billones de operaciones de 16 bits por segundo en sus núcleos tensor (acumulando en 32 bits, sin dispersión).
[^llama]: Meta, [*The Llama 3 Herd of Models*](https://arxiv.org/abs/2407.21783) (2024), tabla 3: 32 capas y 8 cabezas de claves y valores para el modelo de 8B; sus vectores de 4.096 números se parten en 32 cabezas de 128.
[^gqa]: Compartir claves y valores entre cabezas se llama atención de consultas agrupadas (grouped-query attention), de Ainslie et al., [*GQA*](https://arxiv.org/abs/2305.13245) (2023).
[^cache]: La figura de abajo supone la proporción de la [documentación de caché de prompts de Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): leer de la caché cuesta 0.1 veces el precio base de entrada en la mayoría de sus modelos. Otros proveedores descuentan distinto, y algunos cobran extra por escribir en la caché.
[^4bit]: Dettmers y Zettlemoyer, [*The case for 4-bit precision*](https://arxiv.org/abs/2212.09720) (2022), encontraron que 4 bits es casi siempre el mejor balance entre tamaño total y precisión.
[^ollama]: La [descarga por defecto de llama3.1 en Ollama](https://ollama.com/library/llama3.1) es el modelo de 8B en un formato de 4 bits (Q4_K_M), de 4.9 GB.
[^machines]: Velocidades de memoria de la figura: un portátil con dos canales de DDR5-5600 mueve unos 90 GB/s; la [Steam Deck LCD](https://www.steamdeck.com/en/tech/deck) tiene LPDDR5 a 5.500 MT/s en cuatro canales de 32 bits, 88 GB/s (los 6.400 MT/s de la OLED dan unos 102); el [M3 Max](https://support.apple.com/en-us/117736) con CPU de 16 núcleos, 400 GB/s (el de 14 núcleos, 300); la [H100](https://www.nvidia.com/en-us/data-center/h100/) SXM, 80 GB a 3.35 TB/s.
