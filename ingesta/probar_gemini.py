import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai

load_dotenv(Path(__file__).parent / ".env")

k = os.getenv("GEMINI_API_KEY") or ""
print("longitud:", len(k), "| empieza por:", k[:4], "| espacios:", k != k.strip())
print("modelo:", os.getenv("GEMINI_MODEL"))

client = genai.Client(api_key=k)

respuesta = client.models.generate_content(
    model=os.getenv("GEMINI_MODEL"),
    contents="Responde solo con la palabra: funciona",
)
print(respuesta.text)