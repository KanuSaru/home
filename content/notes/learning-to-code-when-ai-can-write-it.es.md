---
title: Aprender a programar cuando la IA puede hacerlo por ti
date: 2026-11-09
tags: programación, aprendizaje, ia
summary: La IA no está reemplazando a los programadores, pero sí cambia cómo conviene aprender. Elige un lenguaje con un motivo, alterna entre sintaxis y proyectos, construye primero sin IA, y úsala como tutor y no como quien te hace la tarea.
description: Cómo aprender a programar ahora que la IA escribe código: elige un lenguaje con un motivo, construye primero sin IA y luego úsala como tutor.
---

La IA no va a reemplazar a los ingenieros de software de un día para otro. Es una herramienta, y muy buena: le quita las partes repetitivas del trabajo, el código de relleno y la limpieza, a gente que ya sabe lo que hace.

Esa última parte es la clave. Pídele a una IA algo en un lenguaje que nunca has tocado, y cuando el código que te entregue esté roto, no vas a saber dónde. Entonces le pegas el error, vuelve a adivinar, y los dos dan vueltas en círculo. Nadie en esa conversación sabe leer el código.

Cuando sabes programar cambian tres cosas:

- sabes qué pedir, así que la IA de verdad te acelera
- te das cuenta cuando lo que te dio no tiene sentido[^trust]
- no te quedas varado cuando se cae, o cuando se te acaban los créditos

Muchas veces el error es tan pequeño que leer el código tú mismo es más rápido que tres rondas con un chatbot. Creaste dos objetos en el orden equivocado, y lo ves en diez segundos. La IA no, porque está concentrada en la tarea y no sabe todo lo que tú sabes sobre cómo quieres que se haga.

Alguien que sabe programar y usa bien la IA le gana tanto a quien se niega a usarla como a quien la usa a ciegas.

## Elige un lenguaje con un motivo

Antes de escoger un lenguaje, decide para qué quieres programar. El campo es enorme, y cada parte usa lenguajes distintos.

No hay lenguajes malos. Hay lenguajes que encajan con un trabajo y lenguajes que no. Para machine learning y ciencia de datos eso significa Python: las librerías están ahí, y es rápido para probar ideas. No escribirías un pipeline de redes neuronales en C, ni un sistema operativo en Python.

No le hagas caso a quien te diga que su lenguaje favorito es el mejor. ¿El mejor para qué?

## El ciclo

Aprender a programar es un ciclo de dos pasos:

1. **Aprende algo de sintaxis.**
2. **Construye algo con eso.**

Y vuelve al paso 1. No hay más secreto.

::loop caption="Todo el método. En cada vuelta del ciclo, los proyectos se ponen un poco más difíciles."

### Aprender sintaxis

La sintaxis son las reglas de un lenguaje: cómo se escribe un ciclo, una función, una clase. Cada lenguaje tiene las suyas, así que incluso quien sabe cinco lenguajes tiene que aprender las reglas del sexto. Lo que tiene es velocidad. Si sabes Python, JavaScript te cuesta menos, porque los dos son lenguajes de scripting. Si ya sabes qué es un puntero por C++, los punteros inteligentes de Rust se entienden antes.

Usa un sitio gratuito con ejercicios, como [W3Schools](https://www.w3schools.com/python/) o [Codecademy](https://www.codecademy.com/), o simplemente juega con el lenguaje en tu editor. Estás listo para seguir cuando puedes declarar funciones, crear objetos, unir cadenas y usar las estructuras de datos básicas sin mirar un tutorial.

Aprender un lenguaje también es aprender:

- **para qué sirve** (TypeScript para aplicaciones web, Rust para motores y sistemas operativos)
- **por qué está hecho así** (uno corre sobre un motor que lo interpreta, el otro se compila a las instrucciones propias de la máquina)
- **qué cuesta eso** (qué es rápido, qué es lento, y cuándo importa)

Si te vas a comprometer con un lenguaje, mira también bajo el capó: cómo usan la pila las llamadas a funciones, por qué las variables globales dan problemas, cómo se entrega y se devuelve la memoria. Es opcional, y te va a hacer mejor sin que lo notes, porque vas a darte cuenta cuando escribes algo que desperdicia recursos. Por eso las carreras de sistemas enseñan teoría antes de construir.

### Construir proyectos

¿No sabes qué construir? Esta es una gran pregunta para una IA:

```
Para Python, dame 3 ideas de proyecto en cada nivel: principiante,
intermedio y avanzado. Para cada una, lista las funciones que debo
construir y los conceptos que voy a aprender.
```

Te va a dar nueve proyectos, cada uno con sus funciones y lo que enseña. El comienzo de la respuesta se ve más o menos así:

::projects caption="La respuesta nombra el proyecto, qué construir y qué vas a aprender con él. Esa última línea es la que lo convierte en un plan de estudio."

Construye los nueve, de principio a fin.

Y aquí va la regla que importa: **constrúyelos sin ayuda de la IA.** Es cierto que la industria ahora se apoya en la IA para escribir código: en la encuesta de Stack Overflow de 2025, el 84 % de los desarrolladores usaba herramientas de IA o pensaba hacerlo.[^so] Justo por eso necesitas primero el hábito de pensar por tu cuenta. Una IA es tan buena como quien la dirige.

Cuando te atasques, estos tienen respuesta para casi todo:

- **[W3Schools](https://www.w3schools.com/)**: sintaxis con ejercicios
- **[GeeksforGeeks](https://www.geeksforgeeks.org/)**: una explicación de casi cualquier concepto
- **[Stack Overflow](https://es.stackoverflow.com/)**: alguien ya hizo tu pregunta, y le respondieron sin anestesia
- **[Codecademy](https://www.codecademy.com/)**: guiado, paso a paso

## Si usas IA mientras aprendes

Doy clases de programación, y siempre veo lo mismo: un estudiante con una IA abierta termina el ejercicio y aun así no puede escribir el siguiente solo. El código quedó hecho; el aprendizaje no. Unas pocas reglas evitan eso.

**Primero intenta, después pregunta.** Un intento roto te muestra exactamente qué no entiendes, y eso vuelve buena tu pregunta.

**Pide explicaciones, no soluciones.** "¿Por qué este ciclo nunca termina?" enseña. "Escríbeme un ciclo que haga X" no. Prueba decirle: "no me des el código, dame una pista."

**Dale veinte minutos al error.** [Lee el mensaje](term:read-the-error) de abajo hacia arriba, [imprime los valores](term:print-everything), [reduce el problema](term:shrink-the-problem). Casi siempre lo vas a encontrar.

**La prueba línea por línea.** Antes de quedarte con cualquier código, [explica cada línea en voz alta](term:rubber-duck). Si hay una línea que no puedes explicar, no has terminado.

## Para tener presente

- **El síndrome del impostor es normal.** Todos lo sentimos. Aprender lo siguiente es lo que lo calma, por un rato.
- **Es tu camino.** No te midas con el de los demás.
- **Haz las preguntas pequeñas.** Una IA es un tutor que está despierto a las 3 a. m. y nunca se cansa de un "¿por qué?".
- **No te deslices al copiar y pegar.** En el momento en que pegas código que no entiendes, dejaste de aprender.
- **Busca gente.** Una comunidad de personas que también están aprendiendo te jala hacia arriba.

## La versión corta

Usa la IA como un tutor mientras aprendes, y como un colega cuando ya puedas revisar su trabajo. Nunca como quien te escribe lo que se supone que debes entender.

[^trust]: La mayoría de desarrolladores ya revisa. En la [encuesta de Stack Overflow de 2025](https://survey.stackoverflow.co/2025/ai), eran más los que desconfiaban de la precisión de las herramientas de IA (46 %) que los que confiaban en ella (33 %). En inglés.
[^so]: Stack Overflow, [2025 Developer Survey: AI](https://survey.stackoverflow.co/2025/ai). En inglés.
