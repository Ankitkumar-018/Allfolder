# In-class Quiz: 49.47.4 — Categorize Generative AI systems based on modality (text, image, audio, video, code)

### Question 1
Which of the following correctly categorizes each system by its primary output modality?

A) DALL-E -- Text; GPT-4 -- Image; Codex -- Audio; Sora -- Video
B) GPT-4 -- Text; Stable Diffusion -- Image; MusicLM -- Audio; Sora -- Video
C) Stable Diffusion -- Video; MusicLM -- Text; GPT-4 -- Code; DALL-E -- Audio
D) Sora -- Image; Codex -- Audio; MusicLM -- Video; GPT-4 -- Text

**Answer:** B
**Explanation:** GPT-4 is a large language model whose primary output modality is text. Stable Diffusion is a latent diffusion model that generates images from text prompts. MusicLM (by Google) generates audio/music from text descriptions. Sora (by OpenAI) generates video from text prompts. Each system is designed around the specific challenges of its output modality -- text requires autoregressive token prediction, images require spatial coherence, audio requires temporal waveform modeling, and video requires both spatial and temporal consistency across frames.

### Question 2
A company needs to build a pipeline that takes a natural language description of a software feature and produces working Python code. Which generative AI modality and system type is most directly applicable?

A) An image generation model like Midjourney, since code can be represented as visual syntax diagrams
B) A code generation model like Codex or Code Llama, which is an LLM fine-tuned on programming language data to produce syntactically valid, executable code
C) A video generation model, since code execution can be viewed as a sequence of screen recordings
D) A general-purpose text model with no code-specific training, since all text generation models handle code equally well

**Answer:** B
**Explanation:** Code generation is a distinct modality within generative AI that requires models trained or fine-tuned on programming language data. Systems like OpenAI Codex, Code Llama, and StarCoder are LLMs specifically trained on large corpora of source code, enabling them to understand programming syntax, semantics, APIs, and common patterns. While general-purpose text LLMs can produce some code, dedicated code models significantly outperform them because they have learned the specific probability distribution of valid programs -- including correct syntax, type usage, and idiomatic patterns for each programming language.

### Question 3
What is the key technical challenge that distinguishes video generation (e.g., Sora) from image generation (e.g., DALL-E 3), and how does this affect model complexity?

A) Video generation is simply image generation applied frame-by-frame with no additional complexity
B) Video generation must maintain temporal coherence across frames -- ensuring consistent objects, motion, and physics over time -- which requires modeling an additional time dimension and dramatically increases computational cost
C) Video models are smaller than image models because video frames contain less information than high-resolution images
D) The only difference is output file format; the underlying generative process is identical for images and video

**Answer:** B
**Explanation:** Video generation must solve all the challenges of image generation (spatial coherence, realistic textures, object structure) plus temporal coherence -- objects must persist across frames, motion must be physically plausible, lighting must evolve consistently, and there should be no flickering or morphing artifacts between frames. This requires modeling a 3D tensor (height x width x time) rather than a 2D tensor, which dramatically increases the parameter count, training data requirements, and computational cost. This is why video generation models like Sora arrived years after image generation models matured, and why they require substantially more compute for both training and inference.
