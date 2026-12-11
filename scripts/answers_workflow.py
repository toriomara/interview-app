import os, glob
base = r"C:\Users\midlv\.gemini\antigravity\scratch\interview-app"
os.makedirs(base + r"\data\answers", exist_ok=True)
batches = sorted(glob.glob(base + r"\data\batches\batch-*.json"))

PROMPT = """Ты опытный frontend-интервьюер. Напиши ответы на вопросы с собеседования по фронтенду.
Входной файл (JSON-массив {{id, question}}): {inp}
Выходной файл (создай его инструментом write_file): {out}

Для КАЖДОГО вопроса из входного файла (все, в том же порядке) напиши ответ на русском языке в строго таком формате (никакого JSON):

=== <id> ===
[SHORT]
Краткий ответ: 1-3 предложения, суть для запоминания перед собеседованием.
[DETAILED]
Подробный ответ в Markdown: объяснение, как это работает, ключевые пункты списком, нюансы/подводные камни, при необходимости пример кода в блоках ```js / ```ts / ```css / ```html и т.п. Объём 120-350 слов. Ответы должны быть технически точными и актуальными.

Правила: id копируй точно. Маркеры === id ===, [SHORT], [DETAILED] должны стоять на отдельных строках. Не пропускай вопросы. Если вопрос - практическая задача (написать функцию), в DETAILED дай решение с кодом и пояснением сложности. Не читай другие файлы и не пиши ничего, кроме выходного файла. После записи верни строкой количество записанных ответов."""

async def run(b):
    n = os.path.basename(b).replace(".json", ".md")
    out = base + "\\data\\answers\\" + n
    if os.path.exists(out):
        return n + " skip"
    try:
        r = await agent(PROMPT.format(inp=b, out=out), {"type": "string"}, role=n, model="flash")
        return n + " " + str(r)
    except Exception as e:
        return n + " FAIL " + str(e)[:100]

res = await parallel(batches, run)
for r in res: print(r)
