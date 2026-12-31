# Video backend

Run from backend with Python 3.13 and FFmpeg on PATH.

1. Create a private Cloudflare R2 Standard bucket. Create a bucket-scoped Object Read & Write API token and copy its S3 credentials and endpoint.
2. Copy .env.example to .env and fill in the bucket settings and Gemini API key. Set GEMINI_MODEL to a video-capable model available to your account.
3. Run the following in PowerShell. Skip the first two commands if the environment is already installed.

    python -m venv .venv
    .venv/Scripts/python -m pip install -r requirements.txt
    .venv/Scripts/python -m uvicorn main:app --reload

Run npm run dev in frontend separately. The form uses localhost port 8000 by default.

POST /api/videos accepts multipart video (up to 100 MiB, with audio) and productDetails. The request stays open through processing. Whisper downloads base weights on first use. The response contains the R2 key, timed captions and suggested clips in original seconds.

R2 keeps originals even if processing fails. Configure a lifecycle rule if you want expiry. Local working files are temporary. Gemini receives the video and brief and the server requests file deletion after analysis. Keep this unauthenticated development endpoint local.
