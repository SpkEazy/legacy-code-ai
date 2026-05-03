import os
import json
from datetime import datetime
import requests
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# ---------- CONFIG (read from environment) ----------
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
RESEND_FROM    = os.environ.get("RESEND_FROM", "Legacy Code.AI <onboarding@resend.dev>")
RECIPIENT      = os.environ.get("RECIPIENT_EMAIL", "legacycodes@outlook.com")

SUBMISSIONS_FILE = "submissions.json"


def save_submission_locally(data: dict):
    """Fallback local storage when delivery is not configured or fails."""
    data["received_at"] = datetime.utcnow().isoformat() + "Z"
    try:
        if os.path.exists(SUBMISSIONS_FILE):
            with open(SUBMISSIONS_FILE, "r", encoding="utf-8") as f:
                store = json.load(f)
        else:
            store = []
    except Exception:
        store = []

    store.append(data)
    with open(SUBMISSIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(store, f, indent=2, ensure_ascii=False)


def send_via_resend(data: dict) -> bool:
    """Send form submission via Resend API. Returns True on success."""
    if not RESEND_API_KEY or not RECIPIENT:
        print("[RESEND] Missing RESEND_API_KEY or RECIPIENT_EMAIL — skipping send.")
        return False

    subject = f"New Lead — {data.get('name', 'Unknown')} @ {data.get('company', '—')}"
    text_body = f"""New submission from Legacy Code.AI website

Name:     {data.get('name')}
Company:  {data.get('company')}
Email:    {data.get('email')}
Phone:    {data.get('phone')}
Need:     {data.get('need')}

Message:
{data.get('message')}

Received: {datetime.utcnow().isoformat()}Z
"""

    html_body = f"""
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a;">
      <h2 style="margin:0 0 12px;">New Lead — Legacy Code.AI</h2>
      <table cellpadding="6" style="border-collapse:collapse;font-size:14px;">
        <tr><td><strong>Name</strong></td><td>{data.get('name','')}</td></tr>
        <tr><td><strong>Company</strong></td><td>{data.get('company','')}</td></tr>
        <tr><td><strong>Email</strong></td><td>{data.get('email','')}</td></tr>
        <tr><td><strong>Phone</strong></td><td>{data.get('phone','')}</td></tr>
        <tr><td><strong>Need</strong></td><td>{data.get('need','')}</td></tr>
      </table>
      <h3 style="margin:18px 0 6px;">Message</h3>
      <p style="white-space:pre-wrap;">{data.get('message','')}</p>
      <hr/>
      <p style="font-size:12px;color:#666;">Received: {datetime.utcnow().isoformat()}Z</p>
    </div>
    """

    payload = {
        "from": RESEND_FROM,
        "to": [RECIPIENT],
        "subject": subject,
        "text": text_body,
        "html": html_body,
    }
    if data.get("email"):
        payload["reply_to"] = data.get("email")

    try:
        res = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {RESEND_API_KEY}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=15,
        )
        if res.status_code in (200, 201, 202):
            return True
        print(f"[RESEND ERROR] {res.status_code} {res.text}")
        return False
    except Exception as e:
        print(f"[RESEND ERROR] {e}")
        return False


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/contact", methods=["POST"])
def contact():
    data = {
        "name":    request.form.get("name", "").strip(),
        "company": request.form.get("company", "").strip(),
        "email":   request.form.get("email", "").strip(),
        "phone":   request.form.get("phone", "").strip(),
        "need":    request.form.get("need", "").strip(),
        "message": request.form.get("message", "").strip(),
    }

    if not data["name"] or not data["email"]:
        return jsonify({"ok": False, "error": "Name and email are required."}), 400

    sent = send_via_resend(data)
    if not sent:
        save_submission_locally(data)

    return jsonify({
        "ok": True,
        "delivered": sent,
        "message": "Thanks. We'll be in touch within 24 hours."
    })


# Cache headers for static assets (helps performance)
@app.after_request
def add_cache_headers(response):
    if request.path.startswith('/static/'):
        response.headers['Cache-Control'] = 'public, max-age=31536000'
    return response


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
