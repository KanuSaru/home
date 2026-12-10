---
title: Qué pasa en una llamada a un LLM
date: 2026-12-30
tags: machine learning, LLMs, transformers
series: maths-to-language-models
summary: Mandas una lista de mensajes y te devuelven texto. En el medio, tus palabras se vuelven tokens, los tokens se vuelven vectores, los vectores pasan por una pila de capas, y sale un token a la vez de un softmax. Conocer el camino explica casi todos los ajustes de la API y casi todas sus sorpresas.
description: De tus mensajes a la respuesta, paso a paso: tokens, embeddings, atención, softmax y muestreo, y qué significa cada paso para cómo llamas la API.
---

Desde afuera, una llamada a un modelo de lenguaje es simple. Mandas algo así:

```json
{
  "model": "some-model",
  "max_tokens": 300,
  "temperature": 0.7,
  "system": "Respondes en un párrafo corto.",
  "messages": [{ "role": "user", "content": "¿Por qué el cielo es azul?" }]
}
```

y vuelve un párrafo. Los cursos de deep learning explican el interior de un transformer, y la documentación de la API explica la petición. Esta nota une las dos cosas, para que los ajustes de la petición dejen de ser palabras mágicas.

Los pasos de abajo son la forma que comparten todos los modelos de texto actuales. Los números exactos dentro de los modelos comerciales no son públicos, así que donde doy tamaños vienen de modelos abiertos como Llama 3, que publican los suyos.

Todo el camino cabe en una imagen. Cada caja es una de las secciones numeradas de abajo, y cada ajuste de la petición actúa en exactamente una de ellas, que es lo más útil que se puede sacar del mapa.

::pipeline caption="Una llamada, de los mensajes a la respuesta. La flecha punteada de abajo es el ciclo: cada token de la respuesta le da una vuelta."

## 1. Tus mensajes se vuelven un solo texto

El modelo no ve "mensajes" ni "roles". Antes que nada, la conversación se aplana en un solo texto con marcas especiales, algo como:

```
<|system|>Respondes en un párrafo corto.<|end|>
<|user|>¿Por qué el cielo es azul?<|end|>
<|assistant|>
```

Las marcas exactas (la **plantilla de chat**[^template]) cambian entre modelos, pero la idea es la misma. De ahí salen dos cosas:

- El **prompt de sistema** no es un canal aparte con poderes especiales. Es texto al principio, al que el modelo fue entrenado para darle mucho peso.
- El modelo **no recuerda nada entre llamadas**. Para seguir un chat, mandas la conversación completa otra vez, cada vez. Por eso un chat largo se vuelve más lento y más caro a medida que avanza.

## 2. El texto se vuelve tokens

El modelo tampoco puede leer letras. Un **tokenizador** corta el texto en pedazos de una lista fija, el vocabulario, que suele tener entre 100.000 y 200.000 entradas. Las palabras comunes son un solo token; las raras se parten en pedazos, como `in` + `creí` + `ble`. Cada pedazo se reemplaza por su número en la lista.

En inglés un token son unos cuatro caracteres en promedio.[^chars] La misma frase en español suele gastar más tokens, porque la mayoría de vocabularios se armaron sobre todo con texto en inglés. Eso importa porque **todo se cuenta en tokens**: el límite de contexto, el precio, y el `max_tokens` de la petición de arriba, que limita el largo de la respuesta en tokens, no en palabras.

También explica algunas fallas raras. Pregúntale a un modelo cuántas erres tiene "ferrocarril" y puede equivocarse, porque nunca vio las letras, solo un par de números de token.

Este tokenizador de juguete corta el texto como los reales, tomando cada vez el pedazo más largo que conoce. Su vocabulario son unos cientos de pedazos escogidos a mano en vez de cien mil aprendidos de los datos, y como los reales conoce mejor el inglés que el español.

::tokens caption="Cada ficha es un token, con su número en el vocabulario de juguete. Un punto es un espacio: casi todos los tokenizadores guardan el espacio al principio de la palabra que le sigue."

## 3. Cada token se vuelve un vector

Luego, cada número de token se usa para buscar una fila en una tabla grande, la tabla de **[embeddings](term:embedding)**. En Llama 3 8B esa tabla tiene una fila por cada uno de sus 128.256 tokens, y cada fila es una lista de 4.096 números.[^llama] Esos números se aprendieron en el entrenamiento, así que los tokens que se usan de forma parecida terminan con vectores parecidos: la misma idea de los [embeddings para búsqueda](/es/learn/#ds-vec), dentro del modelo.

Algo más registra dónde está cada token, porque "el perro muerde al hombre" y "el hombre muerde al perro" usan los mismos tokens. Tu pregunta ahora es una pila de vectores, uno por token.

## 4. Los vectores pasan por las capas

Ahora el transformer como tal: una pila de capas idénticas (32 en Llama 3 8B). Cada capa le hace dos cosas a cada vector:

- La **[atención](term:attention)** deja que cada posición mire hacia las posiciones anteriores y traiga lo que le sirve. En "el animal no cruzó la calle porque estaba muy cansado", la atención es cómo la posición de "cansado" recoge información de "animal", varias palabras atrás. Cada posición solo puede mirar *hacia atrás*, nunca a los tokens que vienen después.
- Un bloque **feed-forward** luego retrabaja cada vector por separado. Parece que ahí se guarda buena parte de lo que el modelo "sabe".

El caso clásico para la atención es una frase donde no está claro de quién se habla.[^transformer] Los pesos de abajo están escritos a mano para mostrar el patrón, no sacados de un modelo real, que tiene docenas de cabezas en cada capa, y cada una busca algo distinto.

::attention caption="Una cabeza de atención, a mano: cuánto usa la palabra escogida de cada palabra anterior. Las palabras que vienen después están ocultas para ella (—)."

Capa tras capa, el vector de cada posición pasa de "este es el token *azul*" a algo más cercano a "este es el punto donde debería empezar la respuesta sobre cómo se dispersa la luz". Eso es lo que muestran en imágenes los videos de 3Blue1Brown sobre transformers;[^3b1b] aquí basta con saber que la salida sigue siendo un vector por posición.

## 5. El último vector se vuelve probabilidades

Para lo que viene después solo importa el vector de la última posición. Se multiplica por una matriz más, que da un puntaje, un **[logit](term:logits)**, para cada token del vocabulario: más de cien mil números.

Luego **[softmax](term:softmax)** convierte esos puntajes en probabilidades que suman 1. Si leíste [de dónde salen las funciones de pérdida](/es/notes/where-loss-functions-come-from/), es el mismo softmax del ejemplo del gato, el perro y el zorro, solo que con una lista de clases larguísima. El entrenamiento fue entropía cruzada sobre exactamente esto: mostrarle al modelo texto real y castigarlo por darle muy poca probabilidad al token que de verdad venía.

## 6. Se escoge un token

Ahora el modelo tiene, digamos, 31 % en "La", 12 % en "El", 9 % en "Porque" y una cola larga de probabilidades diminutas. Algo tiene que escoger:

- La **[temperatura](term:temperature)** reacomoda primero las probabilidades. Baja, las afila hacia el favorito; alta, las aplana.
- **[Top-p](term:top-p)** (donde lo ofrecen) bota la cola larga, y se queda solo con los tokens más probables hasta que sus probabilidades suman $p$.[^topp]
- Luego se saca un token al azar de lo que queda.

Por eso la misma petición puede dar respuestas distintas, y por eso una temperatura cercana a cero las vuelve repetibles (no del todo: la forma en que el servidor agrupa tu petición con las de otras personas puede cambiar las cuentas en los últimos decimales[^nondet]).

Esta es esa elección para la primera palabra de la respuesta. Los números son inventados pero tienen la forma de los de un modelo real: unas pocas aperturas probables, unas docenas plausibles, y más de 128.000 tokens que casi nunca encajan, cada uno por su lado, pero son tantos que juntos pesan.

::sampling caption="Largo de la barra: la probabilidad de cada fila tras la temperatura. En color: lo que top-p deja en juego. La columna ×n cuenta lo que vas sacando; mover un control la borra."

## 7. Repetir hasta que pare

El token escogido se agrega al final del texto, y todo corre otra vez para sacar el siguiente. Una respuesta de 300 tokens son 300 vueltas por los pasos 3 a 6. En código, el ciclo se ve así (`model` y `tokenizer` hacen las veces de los de verdad):

```python
tokens = tokenizer.encode(prompt)
len_prompt = len(tokens)
for _ in range(max_tokens):
    logits = model(tokens)[-1]            # puntajes solo para el siguiente token
    probs = softmax(logits / temperature)
    next_token = sample(probs)
    if next_token == END_OF_TURN:
        break
    tokens.append(next_token)
reply = tokenizer.decode(tokens[len_prompt:])
```

Para por una de dos razones, y la API te dice cuál: el modelo produjo su token de fin de turno (decidió que había terminado), o llegó a `max_tokens` (tú lo cortaste, quizá a mitad de frase). Si las respuestas terminan de golpe, revisa esa razón antes de culpar al prompt.

El ciclo se ve mejor de a una pasada. La respuesta de abajo ya está escrita, así que cada toque hace las veces de una corrida completa de los pasos 3 a 6.

::generate caption="Cada toque es una pasada por el modelo y agrega un token. Los recuadros muestran lo que devuelve la API: tokens cobrados y stop_reason."

## Lo que siempre fueron los ajustes de la petición

De vuelta a la petición del principio. Cada campo tiene ahora su lugar en el camino:

| ajuste | dónde actúa |
|---|---|
| `system`, `messages` | Paso 1: se aplanan en un solo texto, que se manda completo cada vez |
| `max_tokens` | Paso 7: las veces máximas que corre el ciclo |
| `temperature` | Paso 6: reacomoda el softmax antes de escoger |
| `top_p` | Paso 6: corta la cola improbable antes de escoger |
| secuencias de parada | Paso 7: razones extra para terminar el ciclo |
| tokens usados, en la respuesta | Pasos 2 y 7: lo que pagas, de entrada y de salida |

Y unas cuantas cosas que parecen funciones aparte resultan ser texto también. Cuando un modelo "llama una herramienta", escribe texto en un formato acordado, y tu código lo lee, corre la herramienta y le devuelve el resultado como más texto. Ese es el ciclo del [módulo de agentes](/es/learn/#llm-agents).

Correr los pasos 3 a 6 una y otra vez no es gratis, y los costos están desbalanceados de formas que importan para cómo usas los modelos. De eso trata la siguiente nota de esta serie.

[^template]: La guía de Hugging Face sobre [plantillas de chat](https://huggingface.co/docs/transformers/main/en/chat_templating) muestra las marcas reales que usan varios modelos abiertos. En inglés.
[^chars]: La regla práctica de OpenAI, en [Understanding and counting tokens](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them): un token son unos 4 caracteres de texto en inglés.
[^llama]: Meta, [*The Llama 3 Herd of Models*](https://arxiv.org/abs/2407.21783) (2024), tabla 3: 32 capas, vectores de 4.096 números, 8 cabezas de claves y valores y un vocabulario de 128.000 tokens. El tokenizador que publicaron agrega 256 tokens especiales, para 128.256.
[^transformer]: El ejemplo viene del [artículo de Google que presentó el Transformer](https://research.google/blog/transformer-a-novel-neural-network-architecture-for-language-understanding/) (2017), cuyo paper es Vaswani et al., [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762). Ambos en inglés.
[^3b1b]: 3Blue1Brown, [*Neural networks*](https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi), una serie de videos cuyos últimos capítulos tratan los transformers y la atención. Tiene subtítulos en español.
[^topp]: Top-p también se llama muestreo de núcleo (nucleus sampling), por Holtzman et al., [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/abs/1904.09751) (2019).
[^nondet]: Horace He y Thinking Machines, [*Defeating Nondeterminism in LLM Inference*](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) (2025), atribuye las diferencias al tamaño del lote en que cae tu petición, que cambia con la carga del servidor.
