import "server-only";

export function sanitasiTeksTanpaSupplier(teks, namaUsahaSupplier = "") {
  let hasil = String(teks ?? "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\bwww\.\S+/gi, "")
    .replace(/(\+?62|0)[\d\s-]{7,15}\d/g, "[kontak dihapus]")
    .replace(/\s{2,}/g, " ")
    .trim();

  const namaUsaha = String(namaUsahaSupplier ?? "").trim();
  if (namaUsaha.length >= 3) {
    const escaped = namaUsaha.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    hasil = hasil.replace(new RegExp(escaped, "gi"), "Kulakno");
  }

  return hasil;
}

export async function panggilGemini({ systemInstruction, prompt, timeoutMs = 15000 }) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;

  if (!apiKey || !model) {
    return {
      ok: false,
      error: "Layanan AI belum dikonfigurasi di server (GEMINI_API_KEY / GEMINI_MODEL).",
      text: null,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const body = {
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 320,
      },
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        ok: false,
        error: "Layanan AI sedang sibuk atau gagal merespons. Silakan coba beberapa saat lagi.",
        text: null,
      };
    }

    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text ?? "")
      .join(" ")
      .trim();

    if (!text) {
      return {
        ok: false,
        error: "AI tidak menghasilkan jawaban. Silakan coba lagi.",
        text: null,
      };
    }

    return { ok: true, error: null, text };
  } catch (err) {
    if (err?.name === "AbortError") {
      return {
        ok: false,
        error: "Permintaan ke AI melebihi batas waktu (timeout). Silakan coba lagi.",
        text: null,
      };
    }
    return {
      ok: false,
      error: "Gagal menghubungi layanan AI. Periksa koneksi server dan coba lagi.",
      text: null,
    };
  } finally {
    clearTimeout(timer);
  }
}
