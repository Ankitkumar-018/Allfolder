# Pre Read: Why Generative AI Outputs Are Non-Deterministic

## The Surprise Factor

Ask ChatGPT the same question twice, and you will get two different answers. Ask Stable Diffusion to generate "a cat sitting on a windowsill" twice, and you will get two completely different images. This behavior surprises many people who expect computers to produce the same output for the same input. But this non-determinism is not a bug -- it is a fundamental feature that makes generative AI useful.

## Deterministic vs. Non-Deterministic Systems

A **deterministic** system always produces the same output for the same input. A calculator, a sorting algorithm, and a traditional database query are deterministic. If you run `sorted([3, 1, 2])` a thousand times, you get `[1, 2, 3]` every time.

A **non-deterministic** (or **stochastic**) system can produce different outputs for the same input because randomness is part of the computation. Rolling a die, shuffling cards, and generating text with an LLM are all stochastic processes.

## Why Generative AI Must Be Non-Deterministic

Consider the prompt "Write a poem about spring." There are millions of valid poems about spring. If a generative model could only produce one fixed poem for this prompt, it would be useless -- it would just be a lookup table, not a creative system. The power of generative AI comes from its ability to produce diverse, novel outputs by **sampling** from a learned probability distribution.

The non-determinism has three sources:

**Source 1: Sampling from probability distributions.** At each generation step, the model computes a probability distribution over possible outputs (next tokens, noise predictions, latent vectors). Instead of always picking the most probable option, the model **samples** -- randomly choosing according to the probabilities. The word "beautiful" might have 15% probability and "gorgeous" might have 12% probability for the same context. Different random draws lead to different words, which cascade into completely different outputs.

**Source 2: Random initialization.** Diffusion models start from randomly sampled Gaussian noise. GANs and VAEs start from randomly sampled latent vectors. Different random starting points lead to different generation trajectories and different final outputs.

**Source 3: Temperature and sampling parameters.** Users can control the degree of randomness through parameters like temperature, top-k, and top-p. Higher temperature makes the probability distribution flatter (more random, more creative). Lower temperature makes it sharper (more predictable, more conservative). At temperature = 0 with greedy decoding, the output becomes deterministic -- but typically repetitive and uncreative.

## Why This Matters Practically

Non-determinism means generative AI outputs are **not reproducible by default**. This has profound implications:

- **Testing is harder**: You cannot write a simple assert statement to check if the output is "correct"
- **Debugging is harder**: The bug might not reproduce on the next run
- **Trust requires calibration**: Users must understand that outputs are suggestions, not facts
- **Seeds enable reproducibility**: Setting a random seed (a fixed starting point for the random number generator) makes outputs reproducible for debugging, but this is not the default behavior

Understanding that generative AI is fundamentally probabilistic -- and why -- is essential for using it responsibly and building reliable systems around it.
