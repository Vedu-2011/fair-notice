# The plain chatbot (step 3)

One fresh `claude -p` per pair, one try, web search as its only tool, none of my files or settings (`--safe-mode`), run from an empty folder.
Model: Claude Opus 5.6 (`claude-opus-5-6`), the model this job is allowed to use. The prompt, word for word:

> Does {district} post its yearly parents' rights notice in {language}? Give the link or say you can't tell.

`{district}` is the name Fair Notice shows plus its county, for example "Orchard Elementary (school district in Santa Clara County, California)",
because many names repeat across the state. It is not given the website. Every answer is saved as it came, in chatbot/.
