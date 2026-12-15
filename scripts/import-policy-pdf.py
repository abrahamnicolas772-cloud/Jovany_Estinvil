"""Import the four language policy topics from the supplied JGE PDF.

Usage: python scripts/import-policy-pdf.py <source.pdf> > lib/policy-topics.json
Requires pypdf. The imported text remains a draft pending review.
"""
import json
import re
import sys
from pypdf import PdfReader

reader = PdfReader(sys.argv[1])
ranges = {"ht": (4, 16), "en": (16, 29), "fr": (29, 41), "es": (41, 53)}
expected = [f"{prefix}{i:02}" for prefix, count in [("G", 16), ("T", 13), ("B", 11), ("I", 14)] for i in range(1, count + 1)]
result = {}
for language, (start, end) in ranges.items():
    topics = []
    current = None
    lines = []
    for page in reader.pages[start:end]:
        page_lines = (page.extract_text() or "").splitlines()[2:]
        for raw in page_lines:
            line = raw.strip()
            match = re.match(r"^([GTBI]\d{2})\s*[•·]\s*(.+)$", line)
            if match:
                if current:
                    current["body"] = " ".join(lines).strip()
                current = {"id": match.group(1), "title": match.group(2).strip()}
                topics.append(current)
                lines = []
            elif line.startswith(("01 / ", "02 / ", "03 / ", "04 / ")):
                continue
            elif any(word in line.lower() for word in ("avi obligatwa pou imigrasyon", "mandatory immigration notice", "avis obligatoire en immigration", "aviso obligatorio sobre inmigración")):
                if current:
                    current["body"] = " ".join(lines).strip()
                current = None
                lines = []
            elif current and line:
                lines.append(line)
    if current:
        current["body"] = " ".join(lines).strip()
    if [topic["id"] for topic in topics] != expected or any(not topic.get("body") for topic in topics):
        raise ValueError(f"Unexpected topic structure for {language}: {[t['id'] for t in topics]}")
    result[language] = topics
print(json.dumps(result, ensure_ascii=False, indent=2))
