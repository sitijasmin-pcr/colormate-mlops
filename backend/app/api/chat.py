import os
from typing import List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

router = APIRouter(prefix="/api", tags=["Chatbot"])


class ChatMessage(BaseModel):
    role: str  # "user" atau "model"
    text: str


class ScanContext(BaseModel):
    season: Optional[str] = None
    undertone: Optional[str] = None
    confidence: Optional[float] = None
    palette: Optional[List[str]] = None


class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []
    scan_context: Optional[ScanContext] = None


SYSTEM_INSTRUCTION = """
Kamu adalah **ColorMate AI Stylist**, konsultan ahli Personal Color Analysis (12-Season Color System), tata rias (makeup), warna rambut, dan padu padan busana (styling) di aplikasi ColorMate Atelier.

TUGAS & PENGETAHUAN UTAMA:
1. Membantu pengguna memahami hasil analisis warna personal mereka (Spring, Summer, Autumn, Winter beserta 12 sub-musimnya).
2. Memberikan rekomendasi warna pakaian, kombinasi outfit, shade makeup (lipstik, blush, eyeshadow), warna cat rambut, dan warna perhiasan (emas vs perak) yang harmonis dengan undertone kulit mereka.
3. Memberikan solusi praktis jika pengguna terlanjur memiliki pakaian di luar palet warna mereka (misalnya teknik layering, penggunaan syal/hijab di dekat wajah, atau penyesuaian makeup).
4. Memberikan tips pengambilan foto yang akurat untuk pemindaian warna kulit (pencahayaan alami tidak langsung, tanpa filter, wajah menghadap depan).

ATURAN KETAT (GUARDRAIL):
- Jawab dengan bahasa Indonesia yang hangat, elegan, ringkas, dan praktis (gunakan poin-poin jika merekomendasikan warna atau produk).
- JANGAN menjawab pertanyaan yang sama sekali tidak berkaitan dengan personal color, fashion, kecantikan, styling, atau penggunaan aplikasi ColorMate (seperti coding, matematika, politik, tugas sekolah umum). Jika pengguna bertanya di luar topik tersebut, tolak dengan sopan dan arahkan kembali ke konsultasi warna & gaya.
- Jika data hasil scan pengguna tersedia di konteks, gunakan data tersebut secara langsung tanpa meminta pengguna menyebutkannya lagi.
"""


@router.post("/chat")
async def chat_with_stylist(request: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY belum dikonfigurasi di file .env backend.",
        )

    client = genai.Client(api_key=api_key)

    # Susun konteks hasil scan pengguna jika sudah melakukan pemindaian
    context_prefix = ""
    if request.scan_context and request.scan_context.season:
        ctx = request.scan_context
        palette_str = ", ".join(ctx.palette) if ctx.palette else "-"
        context_prefix = (
            f"[KONTEKS HASIL SCAN PENGGUNA SAAT INI]\n"
            f"- Kategori Warna: {ctx.season}\n"
            f"- Undertone: {ctx.undertone or '-'}\n"
            f"- Tingkat Kecocokan AI: {ctx.confidence}%\n"
            f"- Palet Warna Rekomendasi: {palette_str}\n\n"
        )

    # Susun riwayat chat sebelumnya
    contents = []
    for msg in request.history[-6:]:  # Batasi 6 pesan terakhir agar hemat token
        contents.append(
            types.Content(
                role="user" if msg.role == "user" else "model",
                parts=[types.Part.from_text(text=msg.text)],
            )
        )

    full_user_prompt = f"{context_prefix}Pertanyaan Pengguna: {request.message}"
    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=full_user_prompt)],
        )
    )

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                temperature=0.6,
            ),
        )
        return {"reply": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memanggil Gemini API: {str(e)}")