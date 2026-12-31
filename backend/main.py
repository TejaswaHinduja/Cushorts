import logging
import os
import shutil
import subprocess
import tempfile
import time
from functools import lru_cache
from pathlib import Path
from uuid import uuid4

import boto3
from dotenv import load_dotenv
from fastapi import FastAPI, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from faster_whisper import WhisperModel
from google import genai
from pydantic import BaseModel

load_dotenv()
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["POST"],
    allow_headers=["*"],
)


class Clip(BaseModel):
    start_seconds: float
    end_seconds: float
    reason: str


@lru_cache
def whisper():
    return WhisperModel("base", device="cpu", compute_type="int8")


def captions(source):
    audio = source.with_name("audio.wav")
    subprocess.run([
        "ffmpeg", "-nostdin", "-v", "error", "-protocol_whitelist", "file",
        "-i", str(source), "-map", "0:a:0", "-ac", "1", "-ar", "16000", str(audio),
    ], check=True, timeout=300)
    segments, _ = whisper().transcribe(str(audio))
    return [{"start_seconds": s.start, "end_seconds": s.end, "text": s.text.strip()}
            for s in segments]


def highlights(client, source, details):
    video = client.files.upload(file=source)
    try:
        deadline = time.monotonic() + 300
        while video.state.name == "PROCESSING":
            if time.monotonic() > deadline:
                raise TimeoutError("Gemini video processing timed out")
            time.sleep(2)
            video = client.files.get(name=video.name)
        if video.state.name != "ACTIVE":
            raise RuntimeError("Gemini could not process the video")
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-3.5-flash"),
            contents=[video, (
                "Select non-overlapping moments for a short product video in edit order. "
                "Start with a strong visual hook. Give original timestamps in seconds "
                "within the video and explain what is visible in each selection. "
                f"Product brief: {details}"
            )],
            config={"response_mime_type": "application/json", "response_schema": list[Clip]},
        )
        return [clip.model_dump() for clip in response.parsed]
    finally:
        try:
            client.files.delete(name=video.name)
        except Exception:
            logging.exception("Could not remove Gemini file")


@app.post("/api/videos")
def process_video(video: UploadFile, productDetails: str = Form(max_length=2000)):
    if video.size > 100 * 1024 * 1024:
        raise HTTPException(413, "Video exceeds 100 MB.")
    if not productDetails.strip():
        raise HTTPException(400, "Enter product details.")
    stage = "Backend configuration"
    try:
        storage = boto3.client(
            "s3", endpoint_url=os.environ["R2_ENDPOINT"], region_name="auto",
            aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
            aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        )
        bucket = os.environ["R2_BUCKET"]
        with tempfile.TemporaryDirectory() as folder, genai.Client(
            api_key=os.environ["GEMINI_API_KEY"]
        ) as client:
            source = Path(folder) / ("video" + Path(video.filename).suffix.lower())
            with source.open("wb") as output:
                shutil.copyfileobj(video.file, output)
            key = f"videos/{uuid4().hex}/{source.name}"
            stage = "Storage upload"
            storage.upload_file(str(source), bucket, key)
            stage = "Audio transcription"
            transcript = captions(source)
            stage = "Visual analysis"
            clips = highlights(client, source, productDetails)
            return {"key": key, "captions": transcript, "clips": clips}
    except subprocess.CalledProcessError:
        raise HTTPException(422, "Choose a readable video with an audio track.")
    except Exception:
        logging.exception("%s failed", stage)
        raise HTTPException(500, f"{stage} failed. Check the backend logs.")
