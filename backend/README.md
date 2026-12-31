# Video backend

Use Python 3.13 with FFmpeg on PATH. From backend, create .env from .env.example if needed. Set CLOUDINARY_URL to the backend API environment variable from Cloudinary and GEMINI_API_KEY to your Gemini key. The Cloudinary key needs permission to create video assets in the multia folder. GEMINI_MODEL is optional and defaults to gemini-3.8-flash.

    python -m venv .venv
    .venv/Scripts/python -m pip install -r requirements.txt
    .venv/Scripts/python -m uvicorn main:app --reload

Run npm run dev in frontend separately. The form uses localhost port 8000 by default.

POST /api/videos takes multipart video (up to 50 MiB with audio) and productDetails. The request stays open during processing. Whisper downloads base weights on first use.

Cloudinary retains the authenticated original even if later steps fail. Local working files are temporary. Gemini receives the video, brief and timestamped transcript. The server requests deletion of the Gemini file after analysis. Keep this unauthenticated development endpoint local.

The response includes the Cloudinary public ID in key, duration_seconds, source captions, clips to keep in playback order and cuts to remove in chronological order. All times are seconds on the original timeline. No rendered edit is produced.
