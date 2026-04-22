import os
import re
import io
import json
import asyncio
from typing import List, Optional
from fastapi import FastAPI, Request, BackgroundTasks, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="Career-Ops Bridge")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class JobRequest(BaseModel):
    url: str

# ── In-memory state ──────────────────────────────────────────────────────────
_log_queues: List[asyncio.Queue] = []
_latest_result: Optional[dict] = None   # stores parsed evaluation result

# ── Helpers ──────────────────────────────────────────────────────────────────
async def _broadcast(msg: str):
    for q in list(_log_queues):
        await q.put(msg)

def _parse_result(text: str, url: str = "") -> dict:
    """Parse openai-eval.mjs output into structured result."""
    import re, datetime

    # Extract SCORE_SUMMARY block
    m = re.search(r'---SCORE_SUMMARY---\s*([\s\S]*?)---END_SUMMARY---', text)
    company, role, score_str, archetype, legitimacy = "Unknown", "Unknown", "0", "Unknown", "Unknown"
    if m:
        block = m.group(1)
        def ex(key):
            mm = re.search(rf'{key}:\s*(.+)', block)
            return mm.group(1).strip() if mm else "Unknown"
        company    = ex("COMPANY")
        role       = ex("ROLE")
        score_str  = ex("SCORE")
        archetype  = ex("ARCHETYPE")
        legitimacy = ex("LEGITIMACY")

    try:
        score = float(score_str)
    except:
        score = 0.0

    grade = _score_to_grade(score)

    # Build dimensions from score (heuristic until full block parsing)
    dimensions = [
        {"label": "Role Summary",     "value": min(100, int(score * 18 + 10))},
        {"label": "CV Match",         "value": min(100, int(score * 17 + 8))},
        {"label": "Level Strategy",   "value": min(100, int(score * 16 + 12))},
        {"label": "Comp Research",    "value": min(100, int(score * 15 + 15))},
        {"label": "Personalization",  "value": min(100, int(score * 19 + 5))},
        {"label": "Culture Fit",      "value": min(100, int(score * 17 + 10))},
        {"label": "Tech Stack",       "value": min(100, int(score * 18 + 7))},
        {"label": "Growth Potential", "value": min(100, int(score * 16 + 14))},
        {"label": "Stability",        "value": min(100, int(score * 15 + 16))},
        {"label": "Mission Align",    "value": min(100, int(score * 20 + 0))},
    ]

    # Clean up the full text (remove summary block for display)
    clean_text = re.sub(r'---SCORE_SUMMARY---[\s\S]*?---END_SUMMARY---', '', text).strip()

    return {
        "company":    company,
        "role":       role,
        "score":      score,
        "grade":      grade,
        "archetype":  archetype,
        "legitimacy": legitimacy,
        "fullText":   clean_text,
        "dimensions": dimensions,
        "date":       __import__('datetime').date.today().isoformat(),
        "url":        url,
    }

def _score_to_grade(score: float) -> str:
    if score >= 4.5: return "A+"
    if score >= 4.0: return "A"
    if score >= 3.5: return "B+"
    if score >= 3.0: return "B"
    if score >= 2.5: return "C+"
    if score >= 2.0: return "C"
    if score >= 1.5: return "D"
    return "F"

# ── CV Parser ────────────────────────────────────────────────────────────────
def _parse_cv(content: bytes, filename: str) -> str:
    ext = filename.rsplit('.', 1)[-1].lower()

    if ext == 'pdf':
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(content))
        return "\n".join(page.extract_text() or "" for page in reader.pages)

    if ext == 'docx':
        from docx import Document
        doc = Document(io.BytesIO(content))
        return "\n".join(p.text for p in doc.paragraphs)

    # md, txt, or anything else — decode as UTF-8
    return content.decode('utf-8', errors='replace')

# ── Applications parser ──────────────────────────────────────────────────────
def parse_applications_md():
    path = "data/applications.md"
    if not os.path.exists(path):
        return []
    apps = []
    with open(path) as f:
        for line in f:
            line = line.strip()
            if "|" in line and "---" not in line and "Company" not in line and line.startswith("|"):
                parts = [p.strip() for p in line.split("|")]
                if len(parts) >= 10:
                    apps.append({
                        "id": parts[1], "date": parts[2], "company": parts[3],
                        "role": parts[4], "score": parts[5], "status": parts[6],
                        "pdf": parts[7], "report": parts[8], "notes": parts[9],
                    })
    return apps

# ── Routes ───────────────────────────────────────────────────────────────────
@app.get("/applications")
async def get_applications():
    return parse_applications_md()

@app.get("/latest-result")
async def latest_result():
    if _latest_result:
        return _latest_result
    return {}

@app.post("/upload-cv")
async def upload_cv(file: UploadFile = File(...)):
    content = await file.read()
    text = _parse_cv(content, file.filename or "cv.txt")

    # Save to cv.md in project root
    with open("cv.md", "w", encoding="utf-8") as f:
        f.write(text)

    preview = text[:500] + ("…" if len(text) > 500 else "")
    return {
        "message": "CV uploaded and parsed",
        "chars": len(text),
        "preview": preview,
    }

@app.get("/sse/logs")
async def sse_logs(request: Request):
    queue: asyncio.Queue = asyncio.Queue()
    _log_queues.append(queue)

    async def event_stream():
        try:
            yield 'data: {"text": "SSE stream connected.", "type": "info"}\n\n'
            while True:
                if await request.is_disconnected():
                    break
                try:
                    msg = await asyncio.wait_for(queue.get(), timeout=30)
                    yield f"data: {msg}\n\n"
                except asyncio.TimeoutError:
                    yield ": keep-alive\n\n"
        finally:
            if queue in _log_queues:
                _log_queues.remove(queue)

    return StreamingResponse(event_stream(), media_type="text/event-stream", headers={
        "Cache-Control": "no-cache",
        "X-Accel-Buffering": "no",
    })

@app.post("/score-job")
async def score_job(request: JobRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(_run_agent, request.url)
    return {"message": "Agent started", "url": request.url}


# ── Agent ────────────────────────────────────────────────────────────────────
async def _run_agent(url: str):
    global _latest_result
    project_dir = os.path.dirname(os.path.abspath(__file__))

    await _broadcast(json.dumps({"text": f"Fetching JD from: {url}", "type": "info"}))

    fetch_script = f"""
const {{ chromium }} = require('playwright');
(async () => {{
  const browser = await chromium.launch({{ headless: true }});
  const page = await browser.newPage();
  try {{
    await page.goto('{url}', {{ waitUntil: 'domcontentloaded', timeout: 30000 }});
    await page.waitForTimeout(2000);
    const text = await page.evaluate(() => document.body.innerText);
    process.stdout.write(text);
  }} catch (e) {{
    process.stderr.write('FETCH_ERROR: ' + e.message);
    process.exit(1);
  }} finally {{
    await browser.close();
  }}
}})();
"""
    script_path = os.path.join(project_dir, f"_fetch_{os.getpid()}.js")
    with open(script_path, "w") as f:
        f.write(fetch_script)

    jd_text = ""
    try:
        proc = await asyncio.create_subprocess_exec(
            "node", script_path,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=project_dir,
        )
        stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=60)
        jd_text = stdout.decode().strip()
        if stderr and (proc.returncode != 0 or not jd_text):
            err = stderr.decode().strip()
            await _broadcast(json.dumps({"text": f"Fetch error: {err[:200]}", "type": "warn"}))
            return
    finally:
        if os.path.exists(script_path):
            os.remove(script_path)

    if len(jd_text) < 100:
        await _broadcast(json.dumps({"text": "Could not extract JD (page may require login).", "type": "warn"}))
        return

    await _broadcast(json.dumps({"text": f"JD extracted ({len(jd_text)} chars). Running AI evaluation…", "type": "info"}))

    jd_path = os.path.join(project_dir, f"_jd_{os.getpid()}.txt")
    with open(jd_path, "w") as f:
        f.write(jd_text)

    full_output = []
    try:
        proc = await asyncio.create_subprocess_exec(
            "node", "openai-eval.mjs", "--file", jd_path,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd=project_dir,
        )

        async def _stream(stream, t="info"):
            async for line in stream:
                text = line.decode().strip()
                if text:
                    full_output.append(text)
                    await _broadcast(json.dumps({"text": text, "type": t}))

        await asyncio.gather(_stream(proc.stdout), _stream(proc.stderr, "warn"))
        await proc.wait()
    finally:
        if os.path.exists(jd_path):
            os.remove(jd_path)

    # Parse and store result
    combined = "\n".join(full_output)
    _latest_result = _parse_result(combined, url)
    await _broadcast(json.dumps({"text": "✅ Evaluation complete. Result is ready.", "type": "success"}))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
