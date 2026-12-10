---
title: What happens in one call to an LLM
date: 2026-12-30
tags: machine learning, LLMs, transformers
series: maths-to-language-models
summary: You send a list of messages and get text back. In between, your words become tokens, the tokens become vectors, the vectors pass through a stack of layers, and one token at a time comes out of a softmax. Knowing the path explains most of the API's settings and most of its surprises.
description: From your messages to the reply, step by step: tokens, embeddings, attention, softmax and sampling, and what each step means for how you call the API.
---

From the outside, a call to a language model is simple. You send something like this:

```json
{
  "model": "some-model",
  "max_tokens": 300,
  "temperature": 0.7,
  "system": "You answer in one short paragraph.",
  "messages": [{ "role": "user", "content": "Why is the sky blue?" }]
}
```

and a paragraph comes back. The deep learning courses explain the inside of a transformer, and the API docs explain the request. This note joins the two, so that the settings in the request stop being magic words.

The steps below are the shape every current text model shares. The exact numbers inside commercial models aren't public, so where I give sizes they're from open models such as Llama 3, which publish theirs.

The whole path fits in one picture. Each box is one of the numbered sections below, and each setting of the request acts at exactly one of them, which is the most useful thing to take from the map.

::pipeline caption="One call, from messages to the reply. The dashed arrow along the bottom is the loop: each token of the reply goes around it once."

## 1. Your messages become one text

The model doesn't see "messages" or "roles". Before anything else, the conversation is flattened into a single piece of text with special markers in it, something like:

```
<|system|>You answer in one short paragraph.<|end|>
<|user|>Why is the sky blue?<|end|>
<|assistant|>
```

The exact markers (the **chat template**[^template]) differ between models, but the idea is the same. Two things follow from it:

- The **system prompt** isn't a separate channel with special powers. It's text at the top, which the model was trained to weigh heavily.
- The model **remembers nothing between calls**. To continue a chat, you send the whole conversation again, every time. That's why a long chat gets slower and more expensive as it goes.

## 2. The text becomes tokens

The model can't read letters either. A **tokenizer** cuts the text into pieces from a fixed list, the vocabulary, usually somewhere between 100,000 and 200,000 entries. Common words are one token; rare words are split into pieces, like `un` + `believ` + `able`. Each piece is replaced by its number in the list.

In English a token is about four characters on average.[^chars] The same sentence in Spanish usually takes more tokens, because most vocabularies were built mostly from English text. That matters because **everything is counted in tokens**: the context limit, the price, and the `max_tokens` in the request above, which caps the reply's length in tokens, not words.

It also explains some odd failures. Ask a model how many r's are in "strawberry" and it may get it wrong, because it never saw the letters, only a couple of token numbers.

This toy tokenizer cuts text the way the real ones do, taking the longest piece it knows each time. Its vocabulary is a few hundred pieces picked by hand instead of a hundred thousand learned from data, and like the real ones it knows English better than Spanish.

::tokens caption="Each chip is one token, with its number in the toy vocabulary. A dot is a space: most tokenizers keep the space at the start of the word that follows it."

## 3. Each token becomes a vector

Next, each token number is used to look up a row in a big table, the **[embedding](term:embedding)** table. In Llama 3 8B that table has one row for each of its 128,256 tokens, and each row is a list of 4,096 numbers.[^llama] Those numbers were learned in training, so tokens used in similar ways end up with similar vectors: the same idea as [embeddings for search](/learn/#ds-vec), inside the model.

Something also records where each token sits, since "dog bites man" and "man bites dog" use the same tokens. Your question is now a stack of vectors, one per token.

## 4. The vectors pass through the layers

Now the transformer proper: a stack of identical layers (32 of them in Llama 3 8B). Each layer does two things to every vector:

- **[Attention](term:attention)** lets each position look back at the earlier positions and pull in what's relevant. In "the animal didn't cross the street because it was too tired", attention is how the position of "tired" pulls in information from "animal", several words back. Each position can only look *backwards*, never at tokens that come after it.
- A **feed-forward** block then reworks each vector on its own. This is where much of what the model "knows" seems to be stored.

The classic case for attention is a sentence where “it” could mean two things.[^transformer] The weights below are written by hand to show the pattern, not read out of a real model, which has dozens of heads in every layer, each looking for something different.

::attention caption="One attention head, by hand: how much of each earlier word the chosen one draws on. Words after it are hidden from it (—)."

Layer after layer, the vector at each position changes from "this is the token *blue*" into something closer to "this is the spot where the answer about scattering light should start". That's what 3Blue1Brown's videos on transformers show in pictures;[^3b1b] here it's enough to know the output is still one vector per position.

## 5. The last vector becomes probabilities

Only the vector at the very last position matters for what comes next. It's multiplied by one more matrix, which gives one score, a **[logit](term:logits)**, for every token in the vocabulary: over a hundred thousand numbers.

Then **[softmax](term:softmax)** turns those scores into probabilities that add up to 1. If you've read [where loss functions come from](/notes/where-loss-functions-come-from/), it's the same softmax as in the cat, dog and fox example, just with a very long list of classes. Training was cross-entropy on exactly this: show the model real text and punish it for giving the real next token too little probability.

## 6. One token is picked

Now the model has, say, 31% on "The", 12% on "Sun", 9% on "Light" and a long tail of tiny chances. Something has to choose:

- **[Temperature](term:temperature)** reshapes the probabilities first. Low sharpens them towards the favourite, high flattens them.
- **[Top-p](term:top-p)** (where offered) throws away the long tail, keeping only the most likely tokens until their chances add up to $p$.[^topp]
- Then one token is drawn at random from what's left.

This is why the same request can give different answers, and why temperature near zero makes them repeatable (not perfectly: how the server groups your request with other people's can change the arithmetic in the last digits[^nondet]).

Here is that choice for the first word of the reply. The numbers are made up but shaped like a real model's: a few likely openings, a few dozen plausible ones, and over 128,000 tokens that almost never fit, each on its own, but are so many that together they count.

::sampling caption="Bar length: each row's chance after temperature. Coloured: what top-p leaves in play. The ×n column counts your draws; moving a slider clears it."

## 7. Repeat until it stops

The picked token is added to the end of the text, and the whole thing runs again to get the next one. A 300-token answer is 300 trips through steps 3 to 6. In code, the loop looks like this (`model` and `tokenizer` stand in for the real thing):

```python
tokens = tokenizer.encode(prompt)
len_prompt = len(tokens)
for _ in range(max_tokens):
    logits = model(tokens)[-1]            # scores for the next token only
    probs = softmax(logits / temperature)
    next_token = sample(probs)
    if next_token == END_OF_TURN:
        break
    tokens.append(next_token)
reply = tokenizer.decode(tokens[len_prompt:])
```

It stops for one of two reasons, and the API tells you which: the model produced its end-of-turn token (it decided it was done), or it hit `max_tokens` (you cut it off, possibly mid-sentence). If replies end abruptly, check that reason before blaming the prompt.

The loop is easiest to see one pass at a time. The reply below is already written, so each press stands in for one full run of steps 3 to 6.

::generate caption="Each press is one pass through the model and adds one token. The tiles show what the API reports back: tokens billed and stop_reason."

## What the request's settings were all along

Back to the request at the top. Each field now has a place in the path:

| setting | where it acts |
|---|---|
| `system`, `messages` | Step 1: flattened into one text, sent in full every time |
| `max_tokens` | Step 7: the most times the loop runs |
| `temperature` | Step 6: reshapes the softmax before the pick |
| `top_p` | Step 6: cuts off the unlikely tail before the pick |
| stop sequences | Step 7: extra reasons to end the loop |
| tokens used, in the reply | Steps 2 and 7: what you pay for, input and output |

And a few things that look like separate features turn out to be text too. When a model "calls a tool", it writes text in an agreed format, and your code reads it, runs the tool and sends the result back as more text. That's the loop in the [agents module](/learn/#llm-agents).

Running steps 3 to 6 over and over isn't free, and the costs are lopsided in ways that matter for how you use models. That's the subject of the next note in this series.

[^template]: Hugging Face's guide to [chat templates](https://huggingface.co/docs/transformers/main/en/chat_templating) shows the real markers several open models use.
[^chars]: OpenAI's rule of thumb, from [Understanding and counting tokens](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them): one token is about 4 characters of English text.
[^llama]: Meta, [*The Llama 3 Herd of Models*](https://arxiv.org/abs/2407.21783) (2024), table 3: 32 layers, vectors of 4,096 numbers, 8 key/value heads and a vocabulary of 128,000 tokens. The tokenizer they released adds 256 special tokens, for 128,256.
[^transformer]: The example comes from Google's [post introducing the Transformer](https://research.google/blog/transformer-a-novel-neural-network-architecture-for-language-understanding/) (2017), whose paper is Vaswani et al., [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762).
[^3b1b]: 3Blue1Brown, [*Neural networks*](https://www.youtube.com/playlist?list=PLZHQObOWTQDNU6R1_67000Dx_ZCJB-3pi), a video series whose later chapters cover transformers and attention.
[^topp]: Top-p is also called nucleus sampling, from Holtzman et al., [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/abs/1904.09751) (2019).
[^nondet]: Horace He and Thinking Machines, [*Defeating Nondeterminism in LLM Inference*](https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/) (2025), traces the differences to the size of the batch your request lands in, which changes with the server's load.
