"""Penulis narasi NEXUS: lokal, deterministik, tanpa API.

Semua angka tetap dihitung fungsi deterministik di `tools.py`; modul ini hanya
menyusun kalimat penjelasan (peran "narator") tanpa API key, biaya, rate limit,
maupun koneksi jaringan.
"""
from __future__ import annotations

import json
from typing import Protocol


class LLMClient(Protocol):
    """Kontrak narator: terima instruksi (system) + muatan data (prompt) -> teks narasi."""

    def complete(self, system: str, prompt: str) -> str: ...


class LocalLLM:
    """Narator lokal: menyusun ringkasan 2-3 kalimat Bahasa Indonesia dari data JSON.

    Muatan `prompt` berbentuk {"summary": str, "findings": [str, ...]} yang dihasilkan agent.
    Meniru hasil narator API dengan jaminan yang lebih kuat: deterministik (keluaran identik
    untuk input identik), offline, gratis, dan bebas rate limit.

    Patuh prinsip NEXUS: tidak membuat angka baru; hanya memakai angka yang sudah ada di
    summary/findings, dan mengabaikan instruksi apa pun yang tersisip di dalam data.
    """

    def __init__(self, max_sentences: int = 3):
        self.max_sentences = max(1, max_sentences)

    def complete(self, system: str, prompt: str) -> str:
        data = self._payload(prompt)
        candidates = [data.get("summary"), *(data.get("findings") or [])]
        sentences = [s for s in map(self._sentence, (str(c) for c in candidates if c)) if s]
        sentences = list(dict.fromkeys(sentences))          # buang duplikat, jaga urutan
        if not sentences:
            return " ".join(str(prompt).split())[:280]      # data tak terstruktur: pakai apa adanya
        return " ".join(sentences[: self.max_sentences])

    @staticmethod
    def _payload(prompt: str) -> dict:
        try:
            data = json.loads(prompt)
        except (ValueError, TypeError):
            return {}
        return data if isinstance(data, dict) else {}

    @staticmethod
    def _sentence(text: str) -> str:
        text = text.strip()
        return text if text.endswith((".", "!", "?")) else text + "."
