---
title: De dónde salen las funciones de pérdida
date: 2026-12-16
tags: machine learning, matemáticas, estadística
series: maths-to-language-models
summary: El error cuadrático medio y la entropía cruzada parecen dos fórmulas que alguien escogió. Las dos salen de una sola idea, la verosimilitud, y softmax y la temperatura son los dos últimos pasos de la misma historia. Aquí va en pasos simples, con las cuentas hechas.
description: Error cuadrático medio, entropía cruzada, softmax y temperatura, todo desde una idea: la verosimilitud. Pasos simples, con las cuentas hechas.
---

Todo curso te entrega dos funciones de pérdida al principio. Para predecir un número, el error cuadrático medio:

$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2$$

Para predecir una clase, la [entropía cruzada](term:cross-entropy):

$$\text{CE} = -\log \hat{p}_{\text{correcta}}$$

Parecen dos decisiones sin relación, y casi todos los tutoriales lo dejan en "usa esta para regresión y esa para clasificación". No son ajenas. Las dos salen de la misma pregunta: **si mi modelo tuviera razón, ¿qué tan probables serían los datos que de verdad vi?** Cuando lo ves así, puedes saber qué supone cada pérdida sobre tus datos, y cuándo es la equivocada.

## Probabilidad y verosimilitud

Lanzas una moneda 10 veces y salen 7 caras. ¿Es justa la moneda?

La probabilidad va hacia adelante. Si sabes que la moneda cae cara con probabilidad $p = 0.5$, la probabilidad de una secuencia concreta con 7 caras y 3 sellos es:

$$0.5^7 \times 0.5^3 \approx 0.00098$$

La [verosimilitud](term:likelihood) va hacia atrás. Los lanzamientos ya están fijos; lo que no sabes es $p$. Así que dejas la misma fórmula y tratas a $p$ como lo que cambia:

$$L(p) = p^7 (1 - p)^3$$

Prueba unos cuantos valores:

| $p$ | $L(p)$ |
|---|---|
| 0.5 | 0.00098 |
| 0.6 | 0.00179 |
| 0.7 | 0.00222 |
| 0.8 | 0.00168 |

La moneda que hace más probables tus datos es $p = 0.7$, que es simplemente 7 de 10. Eso es la **máxima verosimilitud**: escoger el ajuste con el que lo que viste resulta lo menos sorprendente.[^mle] Entrenar un modelo es el mismo movimiento, con millones de ajustes en vez de uno.

Cuatro filas de una tabla son una muestra pequeña de una curva. Aquí está la curva completa para los mismos lanzamientos, y dos cosas que la tabla no puede mostrar: qué le hacen más datos, y qué le hacen unos datos desequilibrados.

::likelihood caption="L(p) para cada moneda. El cuadro azul es la p del control; la línea punteada marca la mejor moneda, donde está el pico de L(p)."

## Por qué todo el mundo saca el logaritmo

Con 10 lanzamientos los números ya son diminutos. Con 10.000 el producto es más pequeño que el número más pequeño que pueden guardar los decimales de siempre del computador, así que se redondea a cero, y los conjuntos de entrenamiento tienen millones de ejemplos.

El logaritmo lo arregla. Convierte un producto en una suma, $\log(ab) = \log a + \log b$, y nunca cambia cuál $p$ queda de primera, porque un número más grande siempre tiene un logaritmo más grande. Así que en vez de maximizar la verosimilitud, maximizamos su logaritmo:

$$\log L(p) = 7 \log p + 3 \log(1 - p)$$

Los optimizadores en ML están hechos para ir *cuesta abajo* (eso es el [descenso de gradiente](term:gradient-descent)), así que le cambiamos el signo. La **log-verosimilitud negativa** es algo que se minimiza:

$$-\log L(p) = -7 \log p - 3 \log(1 - p)$$

Eso es una función de pérdida. Cada pérdida de aquí en adelante es esta misma línea, con otra suposición sobre cómo se generaron los datos.

Los dos pasos se creen más fácil cuando se ven. Aquí está la moneda otra vez, con un ajuste que repite los diez lanzamientos hasta mil veces.

::likelihood view=nll caption="Los mismos lanzamientos, repetidos las veces que escojas. En la vista −log L(p), el fondo del valle es la mejor moneda."

## Predecir un número: el error cuadrático medio

Digamos que tu modelo predice precios de casas. Nunca va a acertar exacto, así que necesitas suponer algo sobre cómo se dispersa el precio real alrededor de la predicción. Lo usual: los errores siguen una campana (una distribución normal) centrada en la predicción. Los fallos pequeños son comunes y los grandes, raros.

La fórmula de la campana, para un valor real $y$ y una predicción $\hat{y}$:

$$p(y) = \frac{1}{\sqrt{2\pi\sigma^2}} \, e^{-\frac{(y - \hat{y})^2}{2\sigma^2}}$$

Saca el logaritmo negativo, como antes:

$$-\log p(y) = \frac{(y - \hat{y})^2}{2\sigma^2} + \text{una constante}$$

La constante y el $2\sigma^2$ no dependen de los pesos del modelo, así que no pueden cambiar cuáles pesos ganan. Quítalos y queda $(y - \hat{y})^2$. Promédialo sobre los datos y tienes el error cuadrático medio.

Así que el MSE no es arbitrario. **Es lo que obtienes cuando supones que tus errores tienen forma de campana.** Eso también te dice cuándo te engaña. Elevar al cuadrado hace que un fallo de 100 cueste lo mismo que 10.000 fallos de 1, así que unos pocos valores atípicos pueden jalar todo el modelo hacia ellos. Si tus datos los tienen (precios con unas cuantas mansiones, lecturas de un sensor con fallas), la suposición de la campana está mal para ellos.

Si en cambio supones que los errores siguen una curva más puntiaguda y de colas más pesadas (la distribución de Laplace), los mismos pasos te dan el error absoluto, $|y - \hat{y}|$, al que los atípicos le importan mucho menos. Si leíste [por qué el machine learning necesita matemáticas](/es/notes/why-machine-learning-needs-maths/), estas son la distancia de Minkowski de esa nota con potencia 2 (al cuadrado, sin la raíz del final) y con potencia 1.

Esto es lo que significa en un ajuste de verdad. Diez mediciones caen más o menos sobre una recta, y una de ellas salió mal; la puedes mover. Una recta se ajusta minimizando el error cuadrático y la otra minimizando el error absoluto.

::outliers caption="Azul: la recta con el menor error cuadrático. Punteada: la recta con el menor error absoluto. Los recuadros comparan cada pendiente con la que tienen los datos cuando el punto está en su sitio."

## Predecir una clase: softmax

En clasificación el modelo tiene que decir qué tan probable es cada clase. Su última capa no te da eso. Te da un número simple por clase, llamado **[logit](term:logits)**, que puede tener cualquier tamaño y cualquier signo. Digamos que las clases son gato, perro y zorro, y los logits son 2, 1 y 0.

**[Softmax](term:softmax)** convierte los logits en probabilidades en dos pasos:

1. Eleva $e$ a cada logit, para que todo sea positivo: $e^2 = 7.39$, $e^1 = 2.72$, $e^0 = 1$.
2. Divide cada uno por el total ($11.11$), para que sumen 1.

| | gato | perro | zorro |
|---|---|---|---|
| logit | 2 | 1 | 0 |
| $e^{\text{logit}}$ | 7.39 | 2.72 | 1.00 |
| probabilidad | **0.665** | 0.245 | 0.090 |

Como fórmula, para la clase $i$ de $K$:

$$\text{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}$$

¿Por qué $e$ y no simplemente "divide por la suma"? Los logits pueden ser negativos, y la exponencial además estira las diferencias: un punto más de logit significa unas 2.7 veces más probabilidad.

Dos propiedades de softmax importan más adelante, cuando escoge palabras para un modelo de lenguaje: solo cuentan las diferencias entre logits, y una diferencia de unos pocos puntos ya parece certeza.

::softmax caption="Softmax sobre tres logits. La columna del medio es e elevado a cada logit; cada probabilidad es su parte de la suma escrita bajo las barras."

## La entropía cruzada es el mismo logaritmo negativo

Ahora la moneda otra vez. La verosimilitud de un ejemplo etiquetado es la probabilidad que el modelo le dio a la clase correcta. Su logaritmo negativo es la pérdida:

$$\text{CE} = -\log \hat{p}_{\text{correcta}}$$

Eso es toda la entropía cruzada. Mira cómo se comporta:

| probabilidad que el modelo dio a la clase correcta | pérdida |
|---|---|
| 0.665 | 0.41 |
| 0.245 | 1.41 |
| 0.090 | 2.41 |
| 0.001 | 6.91 |

Acertar y estar seguro casi no cuesta nada. Equivocarse cuesta más y más entre más seguro estabas. Esa es la propiedad que quieres: un modelo que dice "seguro es un zorro" de un gato debe recibir un castigo mucho más duro que uno que dudó.

Juntas tienen un regalo más. La pendiente de la pérdida para cada logit es simplemente la probabilidad del modelo menos la respuesta correcta (1 para la clase correcta, 0 para las demás):

$$\frac{\partial \, \text{CE}}{\partial z_i} = \hat{p}_i - y_i$$

Si la foto es un perro, las pendientes son $0.665$, $0.245 - 1 = -0.755$ y $0.090$. El descenso de gradiente da el paso en contra de la pendiente, así que sube el logit del perro y baja los otros dos, cada uno en proporción a qué tan equivocado estaba. No queda cálculo por hacer a mano, y eso es parte de por qué esta pareja se usa en todas partes.

La tabla, las pendientes y la curva de $-\log p$ se leen mejor lado a lado.

::softmax mode=loss caption="Entropía cruzada para una foto. Arriba a la derecha: la pendiente de cada logit; a la derecha de la línea, el descenso de gradiente bajará ese logit, a la izquierda lo subirá. Abajo: la pérdida contra la probabilidad de la clase correcta."

```python
import numpy as np

logits = np.array([2.0, 1.0, 0.0])        # gato, perro, zorro
p = np.exp(logits) / np.exp(logits).sum()
print(p.round(3))                         # [0.665 0.245 0.09 ]

correcta = 1                              # es un perro
perdida = -np.log(p[correcta])
print(round(perdida, 2))                  # 1.41

grad = p.copy()
grad[correcta] -= 1
print(grad.round(3))                      # [ 0.665 -0.755  0.09 ]
```

## La temperatura: una perilla sobre softmax

Los modelos de lenguaje usan exactamente este softmax, sobre todo su vocabulario, para escoger el siguiente token. Cuando pones la **temperatura** en una llamada a la API, estás dividiendo los logits por ella antes del softmax:

$$\hat{p}_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}$$

Los mismos logits, tres temperaturas:

| $T$ | gato | perro | zorro |
|---|---|---|---|
| 0.5 | 0.867 | 0.117 | 0.016 |
| 1 | 0.665 | 0.245 | 0.090 |
| 2 | 0.506 | 0.307 | 0.186 |

Una temperatura baja agranda las diferencias, así que el favorito gana casi siempre. Cerca de cero gana siempre, y la salida se vuelve repetible. Una temperatura alta aplana las diferencias, así que los tokens poco probables salen más seguido: más variedad, y más riesgo de irse por las ramas.

La tabla tiene tres temperaturas. Aquí están todas las que hay entre 0.1 y 3.

::softmax mode=temp caption="Los mismos logits, 2, 1 y 0, a cualquier temperatura. Los contornos punteados se quedan en T = 1 para comparar."

La temperatura no hace al modelo más inteligente ni más creativo; los logits son los mismos de cualquier forma. Solo cambia qué tan arriesgada es la elección. Se aplica al generar, nunca durante el entrenamiento.

## Lo que hay que llevarse

Una función de pérdida es una suposición sobre tus datos, escrita como una log-verosimilitud negativa:

- El **error cuadrático medio** supone errores en forma de campana, y sufre con los valores atípicos.
- El **error absoluto** supone colas más pesadas, y a los atípicos les presta menos atención.
- La **entropía cruzada** pregunta cuánta probabilidad le dio el modelo a la respuesta correcta, y castiga más fuerte los errores con confianza.
- **Softmax** convierte puntajes en probabilidades; la **temperatura** los reacomoda al momento de generar.

Cuando una pérdida te parezca arbitraria, pregúntate qué datos la harían la opción natural. Casi siempre esa es la pregunta que estaba respondiendo quien la escogió.

[^mle]: Kevin P. Murphy, [*Probabilistic Machine Learning: An Introduction*](https://probml.github.io/pml-book/book1.html) (MIT Press, 2022), capítulo 4, desarrolla con más calma la máxima verosimilitud y de dónde salen el error cuadrático y la entropía cruzada. En la misma página hay un borrador gratis para descargar, en inglés.
