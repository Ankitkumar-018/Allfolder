import csv
import os
import re
import requests
from collections import defaultdict

CSV_FILE = "Copy of DS I capstone project submission - Sheet1 (1).csv"
OUTPUT_DIR = "submissions"


def clean_name(name):
    name = name.strip()
    # Remove characters that aren't word chars, spaces, or hyphens
    name = re.sub(r'[^\w\s-]', '', name)
    # Collapse whitespace to underscores
    name = re.sub(r'\s+', '_', name)
    return name


def extract_drive_file_id(url):
    """Extract file ID from a Google Drive or Colab URL."""
    match = re.search(r'/drive/([a-zA-Z0-9_-]+)', url)
    return match.group(1) if match else None


def extract_docs_id(url):
    """Extract document ID from a Google Docs URL."""
    match = re.search(r'/document/d/([a-zA-Z0-9_-]+)', url)
    return match.group(1) if match else None


def download_drive_file(file_id, dest_path):
    """Download a file from Google Drive, handling large-file confirmation."""
    session = requests.Session()
    url = "https://drive.google.com/uc"
    params = {"export": "download", "id": file_id}

    response = session.get(url, params=params, stream=True, timeout=60)
    response.raise_for_status()

    # Large files trigger a virus-scan warning — grab the confirm token
    confirm_token = None
    for key, value in response.cookies.items():
        if key.startswith("download_warning"):
            confirm_token = value
            break

    # Also check for confirmation form in response body (newer Drive behaviour)
    if not confirm_token and b"confirm=" in response.content:
        match = re.search(rb'confirm=([0-9A-Za-z_-]+)', response.content)
        if match:
            confirm_token = match.group(1).decode()

    if confirm_token:
        params["confirm"] = confirm_token
        response = session.get(url, params=params, stream=True, timeout=60)
        response.raise_for_status()

    content_type = response.headers.get("Content-Type", "")
    # If Google returned an HTML page it's an auth/permission error
    if "text/html" in content_type and not dest_path.endswith(".html"):
        return False, "Access denied or login required"

    with open(dest_path, "wb") as f:
        for chunk in response.iter_content(chunk_size=8192):
            f.write(chunk)
    return True, None


def download_docs_as_pdf(doc_id, dest_path):
    """Export a Google Doc as PDF."""
    url = f"https://docs.google.com/document/d/{doc_id}/export"
    params = {"format": "pdf"}
    response = requests.get(url, params=params, stream=True, timeout=60)
    response.raise_for_status()

    content_type = response.headers.get("Content-Type", "")
    if "text/html" in content_type:
        return False, "Access denied or login required"

    with open(dest_path, "wb") as f:
        for chunk in response.iter_content(chunk_size=8192):
            f.write(chunk)
    return True, None


def is_colab_link(url):
    return "colab.research.google.com" in url


def is_docs_link(url):
    return "docs.google.com/document" in url


# ── Read & group CSV ──────────────────────────────────────────────────────────

students = defaultdict(list)
csv_path = os.path.join(os.path.dirname(__file__), CSV_FILE)

with open(csv_path, newline="", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        user_code = row["User Code"].strip()
        if user_code:
            students[user_code].append(row)

output_dir = os.path.join(os.path.dirname(__file__), OUTPUT_DIR)
os.makedirs(output_dir, exist_ok=True)

# ── Process each student ──────────────────────────────────────────────────────

for user_code, rows in students.items():
    colab_link = None
    docs_link = None
    project_name = None

    for row in rows:
        answer_type = row["Answer Type"].strip()
        answer = row["Answer"].strip()

        if answer_type == "mcscAnswer":
            project_name = answer or None
        elif answer_type == "subjectiveAnswer" and answer:
            if is_colab_link(answer):
                colab_link = answer
            elif is_docs_link(answer):
                docs_link = answer

    clean_project = clean_name(project_name) if project_name else "Unknown_Project"
    folder_name = f"{user_code}_{clean_project}"
    folder_path = os.path.join(output_dir, folder_name)
    os.makedirs(folder_path, exist_ok=True)

    print(f"\nProcessing: {folder_name}")

    any_link = False

    # ── Colab notebook ────────────────────────────────────────────────────────
    if colab_link:
        any_link = True
        file_id = extract_drive_file_id(colab_link)
        dest = os.path.join(folder_path, "notebook.ipynb")

        if os.path.exists(dest):
            print("  Colab: already downloaded, skipping")
        elif not file_id:
            print(f"  Colab: could not parse file ID from {colab_link}")
        else:
            try:
                ok, err = download_drive_file(file_id, dest)
                if ok:
                    print("  Downloaded Colab")
                else:
                    print(f"  Colab download failed: {err}")
                    os.remove(dest) if os.path.exists(dest) else None
            except Exception as exc:
                print(f"  Colab error: {exc}")
                if os.path.exists(dest):
                    os.remove(dest)

    # ── Google Docs PDF ───────────────────────────────────────────────────────
    if docs_link:
        any_link = True
        doc_id = extract_docs_id(docs_link)
        dest = os.path.join(folder_path, "document.pdf")

        if os.path.exists(dest):
            print("  Docs: already downloaded, skipping")
        elif not doc_id:
            print(f"  Docs: could not parse document ID from {docs_link}")
        else:
            try:
                ok, err = download_docs_as_pdf(doc_id, dest)
                if ok:
                    print("  Downloaded Docs")
                else:
                    print(f"  Docs download failed: {err}")
                    os.remove(dest) if os.path.exists(dest) else None
            except Exception as exc:
                print(f"  Docs error: {exc}")
                if os.path.exists(dest):
                    os.remove(dest)

    if not any_link:
        print("  Skipped (missing links)")

print("\n✓ Done. Output directory:", output_dir)
