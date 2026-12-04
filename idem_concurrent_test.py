import json
import logging
import time
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor, as_completed

import requests

IDEM_URL = "https://idem-web-service.capito.ai/api/process_sentences"
PROFICIENCY = "a2"
LOG_FILE = f"idem_test_log_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"

TEXT_1 = (
  "Evaluación de la presente convocatoria, podrá valorar en el caso de "
  "beneficiarios menores de edad, el cumplimiento del requisito de "
  "empadronamiento en los supuestos:"
)

TEXT_2 = (
  "Forma y plazo de presentación de las solicitudes.—Las solicitudes y "
  "declaración de guardador de hecho, se dirigirán a la Concejalía de Familia "
  "y Servicios Sociales y se podrán presentar a través del trámite "
  "personalizado en la Sede electrónica www.sede.lasrozas.es, de manera "
  "presencial en las Oficinas de Atención en Materia de Registro (OAMR) o en "
  "cualquiera de los lugares establecidos en el artículo 16.4 de la Ley "
  "39/2015, de 1 de octubre, del Procedimiento Administrativo Común de las "
  "Administraciones Públicas, y en la forma allí prevista."
)

TEXT_3 = (
  "* No haber sido beneficiario, en los cinco años anteriores al de esta "
  "convocatoria, de ayudas de carácter público para el mismo concepto."
)

TEXTS = [TEXT_1, TEXT_2, TEXT_3]


logger = logging.getLogger("idem_test")
logger.setLevel(logging.INFO)
fmt = logging.Formatter("%(asctime)s | %(levelname)s | %(message)s")

file_handler = logging.FileHandler(LOG_FILE, encoding="utf-8")
file_handler.setFormatter(fmt)
logger.addHandler(file_handler)

console_handler = logging.StreamHandler()
console_handler.setFormatter(fmt)
logger.addHandler(console_handler)


def log_json(label, obj):
  logger.info("%s: %s", label, json.dumps(obj, ensure_ascii=False))


def decode_unicode_escapes(value):
  if not value:
    return value
  if "\\u" not in value and "\\n" not in value:
    return value
  try:
    safe = value.replace("\\", "\\\\").replace('"', '\\"')
    return json.loads(f"\"{safe}\"")
  except Exception:
    return value


def extract_simplified_text(payload):
  if not payload:
    return ""
  if payload.get("simplified_text"):
    return decode_unicode_escapes(payload["simplified_text"])

  simplified_paragraphs = payload.get("simplified_paragraphs") or []
  if simplified_paragraphs:
    ordered = sorted(
      simplified_paragraphs,
      key=lambda p: p.get("paragraph_index", 0),
    )
    parts = [
      decode_unicode_escapes(p.get("simplified_paragraph", "")).strip()
      for p in ordered
      if p.get("simplified_paragraph")
    ]
    if parts:
      return "\n\n".join(parts).strip()

  sentences = payload.get("sentences") or []
  if sentences:
    ordered = sorted(sentences, key=lambda s: s.get("index", 0))
    parts = []
    for s in ordered:
      text = (
        s.get("translated")
        or s.get("simplified")
        or s.get("simplified_sentence")
        or s.get("simplified_text")
        or s.get("original")
        or ""
      )
      if text:
        parts.append(decode_unicode_escapes(text).strip())
    if parts:
      return " ".join(parts).strip()

  if payload.get("resolved_text"):
    return decode_unicode_escapes(payload["resolved_text"])
  return ""


def post_idem(label, text, lang, target_lang, proficiency):
  payload = {
    "text": text,
    "lang": lang,
    "target_lang": target_lang,
    "proficiency": proficiency,
  }
  log_json(f"[{label}] REQUEST", {
    "lang": lang,
    "target_lang": target_lang,
    "proficiency": proficiency,
    "text_len": len(text),
    "text_preview": text[:200],
  })
  start = time.time()
  try:
    resp = requests.post(IDEM_URL, json=payload, timeout=60)
    duration = round(time.time() - start, 2)
    try:
      data = resp.json()
    except Exception:
      data = {"raw": resp.text}
    log_json(f"[{label}] RESPONSE status={resp.status_code} ({duration}s)", data)
    return data
  except Exception as exc:
    duration = round(time.time() - start, 2)
    logger.error("[%s] ERROR after %ss: %s", label, duration, str(exc))
    return None


def run_batch(label_prefix, text, lang, target_lang, count):
  logger.info("=== Batch start: %s (%s -> %s) x%d ===", label_prefix, lang, target_lang, count)
  results = {}
  with ThreadPoolExecutor(max_workers=count) as executor:
    futures = {
      executor.submit(post_idem, f"{label_prefix}_{i+1}", text, lang, target_lang, PROFICIENCY): i + 1
      for i in range(count)
    }
    for future in as_completed(futures):
      idx = futures[future]
      results[idx] = future.result()
  logger.info("=== Batch complete: %s ===", label_prefix)
  return results


def main():
  logger.info("=== iDEM parallel test starting ===")

  logger.info("=== Batch start: idem_es_to_es_texts (es -> es) x3 ===")
  with ThreadPoolExecutor(max_workers=len(TEXTS)) as executor:
    futures = {
      executor.submit(post_idem, f"idem_es_to_es_text_{i+1}", text, "es", "es", PROFICIENCY): i + 1
      for i, text in enumerate(TEXTS)
    }
    for future in as_completed(futures):
      idx = futures[future]
      _ = future.result()
      logger.info("=== Completed text %d ===", idx)
  logger.info("=== Batch complete: idem_es_to_es_texts ===")

  logger.info("=== iDEM parallel test complete ===")


if __name__ == "__main__":
  main()
