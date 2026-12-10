---
title: Why running a model costs what it does
date: 2027-01-13
tags: machine learning, LLMs, inference
series: maths-to-language-models
summary: The first word of a reply takes a moment and the rest streams out. Output tokens cost several times more than input. Long chats eat memory, and an 8-billion-parameter model still fits on a handheld. Three ideas explain all of it: prefill and decode, the KV cache, and quantization. Here they are with the arithmetic to check them yourself.
description: Prefill vs decode, the KV cache and quantization, with the arithmetic: why output costs more, why long context eats memory, and why big models fit on small machines.
---

Use language models for a while and some patterns show up:

- The reply takes a moment to start, then streams out at a steady pace.
- Most APIs charge several times more for each token the model writes than for each token you send.
- Cached input is much cheaper than fresh input, but change one word near the top and the discount is gone.
- A long conversation needs far more memory than a short one.
- A model with 8 billion parameters, which on paper needs 16 GB, runs comfortably on a laptop with 16 GB of memory in total.

None of these are business decisions dressed up as physics. They follow from how the loop in [what happens in one call to an LLM](/notes/what-happens-in-one-call-to-an-llm/) runs on real hardware. Three ideas cover them.

## Prefill and decode

A call has two phases that behave very differently.

**[Prefill](term:prefill-decode)** is reading your prompt. All of its tokens are already known, so the model can push them through the layers together, as one big batch of matrix multiplications. That's exactly what GPUs are built for, and on a datacenter GPU a few hundred tokens go through in about the time it takes to read the weights once. This is the pause before the first word.

**Decode** is writing the reply, and it's stuck going one token at a time: token 2 can't be computed until token 1 has been picked. Each step is a full pass through the model for a single token. The arithmetic for one token is small, but every weight still has to travel from memory to the processor. So decode isn't limited by how fast the chip can multiply; it's limited by how fast memory can deliver the weights.

That gives a rule of thumb you can work out on paper:

$$\text{tokens per second} \lesssim \frac{\text{memory bandwidth}}{\text{size of the weights}}$$

An 8B model stored with 16 bits per weight is about 16 GB. On a machine whose memory moves 100 GB a second, that's at most about 6 tokens a second, however fast its processor is.

This is why output costs more than input. Each input token is a small share of one big parallel pass; each output token needs a pass of its own. Providers soften it by decoding for many users at once, so one trip of the weights through memory serves a whole batch, but the imbalance stays and shows up in the price.

Here is one call on a timeline, with the published sizes of an 8B model and the speeds of a gaming GPU.[^4090] The two phases scale so differently that the prompt's blue block can be hard to see at all.

::phases caption="Best-case timings for Llama 3.1 8B at 16 bits on an RTX 4090-class GPU (about 1 TB/s of memory and 165 trillion operations a second). Real runs are slower; the proportions hold."

## The KV cache

There's a catch in decode. In the attention step, every new token looks back at all the earlier ones. Recompute everything about the earlier tokens at every step, and writing token 1,000 would mean redoing the work for the 999 before it.

So the model keeps what attention needs from each earlier token: two vectors per token per layer, called the **key** and the **value**. Every new token adds its own and reads everyone else's. That store is the **[KV cache](term:kv-cache)**, and it's why decode only has to process the newest token.

It isn't small. Its size per token is:

$$2 \times \text{layers} \times \text{KV heads} \times \text{head size} \times \text{bytes per number}$$

For Llama 3.1 8B, whose sizes are public:[^llama] $2 \times 32 \times 8 \times 128 \times 2 = 131{,}072$ bytes, or 128 KB for every token in the conversation.

| tokens in context | KV cache |
|---|---|
| 1,000 | about 0.13 GB |
| 8,000 | about 1 GB |
| 32,000 | about 4.2 GB |
| 128,000 | about 16.8 GB |

At the model's full 128,000-token context the cache weighs more than the 16-bit weights themselves. That's the memory a long chat eats, and why serving long contexts is expensive even when most of the text is old. (The "8 KV heads" is already a saving: the model has 32 attention heads, but they share 8 sets of keys and values, which makes the cache four times smaller.[^gqa])

The figure puts the table next to the weights and to the memory of a few real machines, so you can see where a given context stops fitting.

::kvcache caption="Memory for Llama 3.1 8B: the weights plus the KV cache, with keys and values stored at 16 bits. The dashed lines are how much memory some common machines have."

**[Prompt caching](term:prompt-caching) is this cache kept between calls.** If your next request starts with exactly the same tokens, the provider can reuse the stored keys and values instead of redoing the prefill, so it charges less.[^cache] But each token's keys and values depend on every token before it. Change one word near the top and everything after it is different, which is why the cache is a *prefix*: stable content first, changing content last.

In practice, that makes the order of a prompt a cost decision. Below is a typical one: instructions, tools, a reference document, the chat so far and a new message.

::prefix caption="A prompt of about 30,000 tokens. Cached input is assumed to cost a tenth of fresh input, a common ratio; the exact discount depends on the provider."

## Quantization

The last idea is about making the weights smaller. A weight in training is usually stored in 16 bits. **[Quantization](term:quantization)** stores it in fewer, rounding each one to the nearest of a smaller set of values:

| bits per weight | an 8B model |
|---|---|
| 16 | 16 GB |
| 8 | about 8.5 GB |
| 4 | about 4.9 GB |

(The 8- and 4-bit formats come out a little over one byte and half a byte per weight, because each small block of weights also keeps a scale number to undo the rounding.)

How much does the rounding hurt? For most uses, 8 bits is hard to tell apart from the original, and 4 bits loses a little, usually less than switching to a smaller model would.[^4bit] Below 4 bits quality drops quickly. That's why the default downloads in tools like Ollama are 4-bit.[^ollama]

Here is that rounding on 32 weights from one block, done the simplest way: take the largest weight, split the range up to it into evenly spaced levels, and move each weight to the nearest one.

::quantize caption="Top: the original weights. Middle: the levels this block can use. Bottom, in blue: where each weight lands. Real formats place their levels more cleverly, but they start from this."

Because decode is limited by moving weights, smaller weights are also faster. The 4-bit model has about a third of the bytes to read per token, so its speed ceiling is about three times higher. Quantization is what turns "doesn't fit" into "fits and runs at reading speed".

Put the pieces together and you can estimate how fast a model will run on a machine before downloading anything: the rule of thumb from the first section, for each way of storing the weights.[^machines]

::bandwidth caption="Ceilings, not measurements: real speeds land below them. A model counts as fitting if it leaves 1.5 GB free for the KV cache and everything else."

## Measure it yourself

All three show up on your own machine. With [Ollama](https://ollama.com/) installed:

```bash
ollama run llama3.1:8b --verbose
```

After each reply it prints, among other things, a **prompt eval rate** and an **eval rate** in tokens per second. The first is prefill and the second is decode. Paste in a long prompt and watch the first number come out far higher than the second.

Then work out your ceiling. Look up your machine's memory bandwidth, divide it by the model's size on disk (`ollama list` shows it), and compare with the eval rate you got. You'll land below the ceiling, since nothing runs at the theoretical peak, but in the right neighbourhood. Try a bigger quantization of the same model (the `q8_0` tags) and watch the eval rate drop roughly in line with the size.

## What to take away

- **Prefill is fast and parallel, decode is slow and serial.** Long prompts cost little time; long answers cost a lot. Ask for short outputs when you can.
- **Decode speed is memory speed.** Bandwidth divided by model size is your ceiling.
- **The KV cache grows with every token in the context.** Long context is a memory bill, not just a token bill.
- **Prompt caching reuses that cache for a fixed prefix.** Put what doesn't change at the top.
- **Quantization shrinks the weights.** 4-bit is the usual sweet spot for running models locally.

[^4090]: NVIDIA, [*Ada GPU Architecture*](https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf) whitepaper, appendix A: the RTX 4090 has 24 GB of memory at 1,008 GB/s and peaks at 165.2 trillion 16-bit operations a second on its tensor cores (with 32-bit accumulation, without sparsity).
[^llama]: Meta, [*The Llama 3 Herd of Models*](https://arxiv.org/abs/2407.21783) (2024), table 3: 32 layers and 8 key/value heads for the 8B model; its 4,096-number vectors split into 32 heads of 128.
[^gqa]: Sharing keys and values between heads is grouped-query attention, from Ainslie et al., [*GQA*](https://arxiv.org/abs/2305.13245) (2023).
[^cache]: The figure below assumes the ratio in Anthropic's [prompt caching docs](https://platform.claude.com/docs/en/build-with-claude/prompt-caching): reading from the cache costs 0.1 times the base input price on most of its models. Other providers discount differently, and some charge extra to write to the cache.
[^4bit]: Dettmers and Zettlemoyer, [*The case for 4-bit precision*](https://arxiv.org/abs/2212.09720) (2022), found 4 bits almost always the best trade between total size and accuracy.
[^ollama]: The default [llama3.1 download in Ollama](https://ollama.com/library/llama3.1) is the 8B model in a 4-bit format (Q4_K_M), at 4.9 GB.
[^machines]: Memory speeds in the figure: a laptop with two channels of DDR5-5600 moves about 90 GB/s; the [Steam Deck LCD](https://www.steamdeck.com/en/tech/deck) has LPDDR5 at 5,500 MT/s on four 32-bit channels, 88 GB/s (the OLED's 6,400 MT/s gives about 102); the [M3 Max](https://support.apple.com/en-us/117736) with a 16-core CPU, 400 GB/s (the 14-core one, 300); the [H100](https://www.nvidia.com/en-us/data-center/h100/) SXM, 80 GB at 3.35 TB/s.
