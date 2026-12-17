import csv
import os
import re
from collections import defaultdict

CSV_FILE = "Copy of DS I capstone project submission - Sheet1 (1).csv"
OUTPUT_DIR = "submissions"
REPORT_FILE = "missing_files_report.csv"

def clean_name(name):
    name = name.strip()
    name = re.sub(r'[^\w\s-]', '', name)
    name = re.sub(r'\s+', '_', name)
    return name

def is_colab_link(url):
    return 'colab.research.google.com' in url

def is_docs_link(url):
    return 'docs.google.com/document' in url

def extract_drive_file_id(url):
    match = re.search(r'/drive/([a-zA-Z0-9_-]+)', url)
    return match.group(1) if match else None

def extract_docs_id(url):
    match = re.search(r'/document/d/([a-zA-Z0-9_-]+)', url)
    return match.group(1) if match else None

base = os.path.dirname(__file__)
csv_path = os.path.join(base, CSV_FILE)
output_dir = os.path.join(base, OUTPUT_DIR)

students = defaultdict(list)
with open(csv_path, newline='', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        user_code = row['User Code'].strip()
        if user_code:
            students[user_code].append(row)

rows_out = []

for user_code, rows in students.items():
    colab_link = None
    docs_link  = None
    project_name = None
    email = rows[0]['Email'].strip() if rows else ''

    for row in rows:
        answer_type = row['Answer Type'].strip()
        answer = row['Answer'].strip()
        if answer_type == 'mcscAnswer':
            project_name = answer or None
        elif answer_type == 'subjectiveAnswer' and answer:
            if is_colab_link(answer):
                colab_link = answer
            elif is_docs_link(answer):
                docs_link = answer

    clean_project = clean_name(project_name) if project_name else 'Unknown_Project'
    folder_name = f"{user_code}_{clean_project}"
    folder_path = os.path.join(output_dir, folder_name)

    notebook_path = os.path.join(folder_path, 'notebook.ipynb')
    doc_path      = os.path.join(folder_path, 'document.pdf')

    notebook_exists = os.path.exists(notebook_path)
    doc_exists      = os.path.exists(doc_path)

    # Determine colab status
    if not colab_link:
        colab_status = 'No link submitted'
    elif not extract_drive_file_id(colab_link):
        colab_status = 'Invalid/unparseable link'
    elif notebook_exists:
        colab_status = 'Downloaded'
    else:
        colab_status = 'Download failed (private/deleted)'

    # Determine docs status
    if not docs_link:
        docs_status = 'No link submitted'
    elif not extract_docs_id(docs_link):
        docs_status = 'Invalid/unparseable link'
    elif doc_exists:
        docs_status = 'Downloaded'
    else:
        docs_status = 'Download failed (private/deleted)'

    # Only include students with at least one missing file
    if colab_status != 'Downloaded' or docs_status != 'Downloaded':
        rows_out.append({
            'User Code':     user_code,
            'Email':         email,
            'Project Name':  project_name or '',
            'Colab Link':    colab_link or '',
            'Colab Status':  colab_status,
            'Docs Link':     docs_link or '',
            'Docs Status':   docs_status,
        })

report_path = os.path.join(base, REPORT_FILE)
fieldnames = ['User Code', 'Email', 'Project Name', 'Colab Link', 'Colab Status', 'Docs Link', 'Docs Status']

with open(report_path, 'w', newline='', encoding='utf-8') as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows_out)

print(f"Total students with missing files: {len(rows_out)}")
print(f"Report saved to: {report_path}")
