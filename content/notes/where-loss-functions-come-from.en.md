---
title: Where loss functions come from
date: 2026-12-16
tags: machine learning, maths, statistics
series: maths-to-language-models
summary: Mean squared error and cross-entropy look like two formulas someone picked. Both come from one idea, likelihood, and softmax and temperature are the last two steps of the same story. Here it is in plain steps, with the arithmetic done.
description: Mean squared error, cross-entropy, softmax and temperature, all from one idea: likelihood. Plain steps, with the arithmetic worked out.
---

Every course hands you two loss functions early on. For predicting a number, mean squared error:

$$\text{MSE} = \frac{1}{n} \sum_{i=1}^{n} (y_i - \hat{y}_i)^2$$

For predicting a class, [cross-entropy](term:cross-entropy):

$$\text{CE} = -\log \hat{p}_{\text{correct}}$$

They look like two unrelated choices, and most tutorials leave it at "use this one for regression and that one for classification". They aren't unrelated. Both fall out of the same question: **if my model were right, how likely is the data I actually saw?** Once you see that, you can tell what each loss assumes about your data, and when it's the wrong one.

## Probability and likelihood

You flip a coin 10 times and get 7 heads. Is the coin fair?

Probability goes forwards. If you know the coin lands heads with chance $p = 0.5$, the chance of one particular sequence with 7 heads and 3 tails is:

$$0.5^7 \times 0.5^3 \approx 0.00098$$

[Likelihood](term:likelihood) goes backwards. The flips are fixed; what you don't know is $p$. So you keep the same formula and treat $p$ as the thing that varies:

$$L(p) = p^7 (1 - p)^3$$

Try a few values:

| $p$ | $L(p)$ |
|---|---|
| 0.5 | 0.00098 |
| 0.6 | 0.00179 |
| 0.7 | 0.00222 |
| 0.8 | 0.00168 |

The coin that makes your data most likely is $p = 0.7$, which is just 7 out of 10. That's **maximum likelihood**: pick the setting under which what you saw is least surprising.[^mle] Training a model is the same move with millions of settings instead of one.

Four rows of a table are a small sample of a curve. Here is the whole curve for the same flips, and two things the table can't show: what more data does to it, and what lopsided data does.

::likelihood caption="L(p) for every coin. The blue square is the p on the slider; the dashed line marks the best coin, where L(p) peaks."

## Why everyone takes the log

With 10 flips the numbers are already tiny. With 10,000 the product is smaller than the smallest number a computer's usual floats can store, so it rounds to zero, and training sets have millions of examples.

The logarithm fixes this. It turns a product into a sum, $\log(ab) = \log a + \log b$, and it never changes which $p$ comes out on top, because a bigger number always has a bigger log. So instead of maximising the likelihood, we maximise its log:

$$\log L(p) = 7 \log p + 3 \log(1 - p)$$

Optimisers in ML are built to go *downhill* (that's [gradient descent](term:gradient-descent)), so we flip the sign. The **negative log-likelihood** is something to minimise:

$$-\log L(p) = -7 \log p - 3 \log(1 - p)$$

That is a loss function. Every loss below is this one line, with a different guess about how the data was generated.

Both steps are easier to believe once you've seen them. Here is the coin again, with a setting that repeats the ten flips up to a thousand times.

::likelihood view=nll caption="The same flips, repeated as many times as you choose. In the −log L(p) view, the bottom of the valley is the best coin."

## Predicting a number: mean squared error

Say your model predicts house prices. It will never be exactly right, so you need an assumption about how the real price scatters around the prediction. The usual one: errors follow a bell curve (a normal distribution) centred on the prediction. Small misses are common, big ones rare.

The bell curve's formula, for a real value $y$ and a prediction $\hat{y}$:

$$p(y) = \frac{1}{\sqrt{2\pi\sigma^2}} \, e^{-\frac{(y - \hat{y})^2}{2\sigma^2}}$$

Take the negative log, as before:

$$-\log p(y) = \frac{(y - \hat{y})^2}{2\sigma^2} + \text{a constant}$$

The constant and the $2\sigma^2$ don't depend on the model's weights, so they can't change which weights win. Drop them and what's left is $(y - \hat{y})^2$. Average it over the data and you have mean squared error.

So MSE isn't arbitrary. **It's what you get when you assume your errors are bell-shaped.** That also tells you when it misleads you. Squaring makes one miss of 100 cost as much as 10,000 misses of 1, so a few outliers can drag the whole model towards them. If your data has those (prices with a few mansions, sensor readings with glitches), the bell-curve assumption is wrong for it.

Assume instead that errors follow a sharper, heavier-tailed curve (the Laplace distribution) and the same steps give you the absolute error, $|y - \hat{y}|$, which shrugs off outliers far more. If you read [why machine learning needs maths](/notes/why-machine-learning-needs-maths/), these are that note's Minkowski distance with a power of 2 (squared, without the final root) and with a power of 1.

Here is what that means for an actual fit. Ten measurements sit roughly on a line, and one of them has gone wrong; you can move it. One line is fitted by minimising squared error, the other by minimising absolute error.

::outliers caption="Blue: the line with the least squared error. Dashed: the line with the least absolute error. The tiles compare each slope with the one the data has when the point sits in line."

## Predicting a class: softmax

For classification the model has to say how likely each class is. Its last layer doesn't give you that. It gives one plain number per class, called a **[logit](term:logits)**, which can be any size and any sign. Say the classes are cat, dog and fox, and the logits are 2, 1 and 0.

**[Softmax](term:softmax)** turns logits into probabilities in two steps:

1. Raise $e$ to each logit, so everything is positive: $e^2 = 7.39$, $e^1 = 2.72$, $e^0 = 1$.
2. Divide each by the total ($11.11$), so they add up to 1.

| | cat | dog | fox |
|---|---|---|---|
| logit | 2 | 1 | 0 |
| $e^{\text{logit}}$ | 7.39 | 2.72 | 1.00 |
| probability | **0.665** | 0.245 | 0.090 |

As a formula, for class $i$ out of $K$:

$$\text{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}$$

Why $e$ and not just "divide by the sum"? Logits can be negative, and the exponential also stretches gaps: one point more in the logit means about 2.7 times more probability.

Two properties of softmax matter later, when it picks words for a language model: only the gaps between logits count, and a gap of a few points already looks like certainty.

::softmax caption="Softmax on three logits. The middle column is e raised to each logit; each probability is its share of the sum written under the bars."

## Cross-entropy is the same negative log

Now the coin again. The likelihood of one labelled example is the probability the model gave to the correct class. Its negative log is the loss:

$$\text{CE} = -\log \hat{p}_{\text{correct}}$$

That is all cross-entropy is. Feel how it behaves:

| model's probability for the right class | loss |
|---|---|
| 0.665 | 0.41 |
| 0.245 | 1.41 |
| 0.090 | 2.41 |
| 0.001 | 6.91 |

Being right and sure costs almost nothing. Being wrong costs more and more the surer you were. That's the property you want: a model that says "certainly a fox" about a cat should be punished much harder than one that hedged.

The two together have one more gift. The slope of the loss for each logit is simply the model's probability minus the right answer (1 for the correct class, 0 for the others):

$$\frac{\partial \, \text{CE}}{\partial z_i} = \hat{p}_i - y_i$$

If the photo is a dog, the slopes are $0.665$, $0.245 - 1 = -0.755$ and $0.090$. Gradient descent steps against the slope, so it raises the dog's logit and lowers the other two, each in proportion to how wrong it was. No calculus left to do by hand, which is part of why this pair is used everywhere.

The table, the slopes and the curve of $-\log p$ itself are easier to read side by side.

::softmax mode=loss caption="Cross-entropy for one photo. Top right: each logit's slope; to the right of the line, gradient descent will lower that logit, to the left it will raise it. Bottom: the loss against the probability of the right class."

```python
import numpy as np

logits = np.array([2.0, 1.0, 0.0])        # cat, dog, fox
p = np.exp(logits) / np.exp(logits).sum()
print(p.round(3))                         # [0.665 0.245 0.09 ]

correct = 1                               # it's a dog
loss = -np.log(p[correct])
print(round(loss, 2))                     # 1.41

grad = p.copy()
grad[correct] -= 1
print(grad.round(3))                      # [ 0.665 -0.755  0.09 ]
```

## Temperature: one knob on softmax

Language models use exactly this softmax, over their whole vocabulary, to pick the next token. When you set **temperature** in an API call, you're dividing the logits by it before the softmax:

$$\hat{p}_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}$$

Same logits, three temperatures:

| $T$ | cat | dog | fox |
|---|---|---|---|
| 0.5 | 0.867 | 0.117 | 0.016 |
| 1 | 0.665 | 0.245 | 0.090 |
| 2 | 0.506 | 0.307 | 0.186 |

A low temperature widens the gaps, so the favourite wins almost every time. Near zero it always wins, and the output becomes repeatable. A high temperature flattens the gaps, so unlikely tokens get picked more often: more varied, and more likely to wander off.

The table has three temperatures. Here are all of them between 0.1 and 3.

::softmax mode=temp caption="The same logits, 2, 1 and 0, at any temperature. The dashed outlines stay at T = 1 for comparison."

Temperature doesn't make the model smarter or more creative; the logits are the same either way. It only changes how adventurous the pick is. It's applied when generating, never during training.

## What to take away

A loss function is an assumption about your data, written as a negative log-likelihood:

- **Mean squared error** assumes bell-shaped errors, and suffers with outliers.
- **Absolute error** assumes heavier tails, and shrugs outliers off.
- **Cross-entropy** asks how much probability the model gave the right answer, and punishes confident mistakes hardest.
- **Softmax** turns scores into probabilities; **temperature** reshapes them at generation time.

When a loss feels arbitrary, ask what data would make it the natural choice. That's usually the question the person who picked it was answering.

[^mle]: Kevin P. Murphy, [*Probabilistic Machine Learning: An Introduction*](https://probml.github.io/pml-book/book1.html) (MIT Press, 2022), chapter 4, works through maximum likelihood, and where squared error and cross-entropy come from, at more length. A draft is free to download from the same page.
