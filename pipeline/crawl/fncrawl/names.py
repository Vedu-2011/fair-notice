LANG_NAMES = {"en": "English", "es": "Spanish", "zh": "Chinese", "vi": "Vietnamese", "ko": "Korean", "tl": "Tagalog", "ru": "Russian", "hy": "Armenian",
              "ar": "Arabic", "fa": "Farsi", "ja": "Japanese", "pa": "Punjabi", "th": "Thai", "hi": "Hindi", "ur": "Urdu", "pt": "Portuguese", "so": "Somali",
              "fr": "French", "de": "German", "bn": "Bengali", "ta": "Tamil", "te": "Telugu", "ms": "Malay", "id": "Indonesian", "it": "Italian", "pl": "Polish",
              "uk": "Ukrainian", "tr": "Turkish", "gu": "Gujarati", "mr": "Marathi", "hmn": "Hmong", "km": "Khmer", "lo": "Lao", "mix": "Mixteco"}
NAME_TO_ISO = {v.lower(): k for k, v in LANG_NAMES.items()} | {"mandarin": "zh", "cantonese": "zh", "simplified chinese": "zh", "traditional chinese": "zh", "filipino": "tl", "persian": "fa"}
