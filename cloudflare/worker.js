const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS, GET",
      "access-control-allow-headers": "content-type, x-turnstile-token",
      "vary": "Origin",
      "cache-control": "no-store"
    }
  });
}

function extractText(response) {
  if (typeof response.output_text === "string" && response.output_text.trim()) return response.output_text.trim();
  const parts = [];
  for (const item of response.output || []) {
    if (item.type === "message" && Array.isArray(item.content)) {
      for (const block of item.content) if (block.type === "output_text" && block.text) parts.push(block.text);
    }
  }
  return parts.join("\n").trim();
}

function extractSources(response) {
  const found = new Map();
  for (const item of response.output || []) {
    if (item.type !== "web_search_call") continue;
    for (const source of item.action?.sources || []) {
      if (source.url) found.set(source.url, { title: source.title || source.url, url: source.url });
    }
  }
  return [...found.values()].slice(0, 20);
}

async function verifyTurnstile(token, secret, ip) {
  if (!secret) throw new Error("На сервере не настроен Turnstile.");
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  if (!response.ok) return false;
  const result = await response.json();
  return result.success === true;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGIN || "https://artifexform.github.io";
    if (origin && origin !== allowed) return json({ error: "Origin is not allowed." }, 403, allowed);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": allowed,
        "access-control-allow-methods": "POST, OPTIONS, GET",
        "access-control-allow-headers": "content-type, x-turnstile-token",
        "access-control-max-age": "86400",
        "vary": "Origin"
      }});
    }
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "LIFE SPACE Qwen bridge", configured: !!env.QWEN_API_KEY && !!env.TURNSTILE_SECRET }, 200, allowed);
    }
    if (request.method !== "POST" || url.pathname !== "/api/goal-plan") return json({ error: "Not found." }, 404, allowed);
    if (!env.QWEN_API_KEY) return json({ error: "На сервере ещё не добавлен ключ Qwen API." }, 503, allowed);
    let payload;
    try {
      const raw = await request.text();
      if (raw.length > 45000) return json({ error: "Слишком большой запрос." }, 413, allowed);
      payload = JSON.parse(raw);
    } catch { return json({ error: "Некорректный JSON." }, 400, allowed); }
    const goal = String(payload.goal || "").trim();
    const answers = Array.isArray(payload.answers) ? payload.answers : [];
    if (!goal || goal.length > 300 || answers.length > 15) return json({ error: "Проверь название цели и ответы интервью." }, 400, allowed);
    const valid = await verifyTurnstile(request.headers.get("x-turnstile-token"), env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"));
    if (!valid) return json({ error: "Не пройдена проверка защиты от автоматических запросов. Обнови проверку и попробуй снова." }, 403, allowed);

    const prompt = [
      "Ты — исследователь и планировщик целей. Сначала исследуй вопрос через веб-поиск, затем сформируй практический план. Не обещай гарантированный успех.",
      "ОБЯЗАТЕЛЬНО используй web_search и web_extractor. Приоритет источников: официальные государственные сайты, первичные документы, регуляторы, университеты, профильные организации и производители. Для важных фактов сверяй несколько независимых источников.",
      "Не выдумывай факты, цены, сроки, законы, доступность услуг или ссылки. Если достоверных данных нет, явно укажи это и добавь пункт проверки. Учитывай страну и регион пользователя только если они указаны в ответах.",
      "Отделяй подтверждённые сведения от рекомендаций и предположений. У каждого важного внешнего факта должна быть ссылка на источник. Указывай дату актуальности там, где это существенно.",
      "Ответь ТОЛЬКО валидным JSON без markdown и без текста до/после. Формат:",
      '{"title":"название цели","summary":"краткий реалистичный итог","assumptions":["что пришлось предположить"],"open_questions":["что ещё важно уточнить, если есть"],"steps":[{"title":"этап","note":"зачем и как","subtasks":[{"title":"конкретное действие","note":"пояснение или критерий готовности"}]}],"sources":[{"title":"название источника","url":"https://...","supports":"какой факт подтверждает"}],"risks":["риск и способ проверки/снижения"],"review_date":"дата проверки YYYY-MM-DD"}',
      "Создавай 3–8 этапов с конкретными действиями, а не общими фразами. Не включай задачи, которые не относятся к этой цели. Сроки и суммы указывай только если они подтверждены источником или ответом пользователя.",
      "ЦЕЛЬ: " + goal,
      "ОТВЕТЫ ПОЛЬЗОВАТЕЛЯ: " + JSON.stringify(answers)
    ].join("\n\n");

    const base = (env.QWEN_BASE_URL || "https://dashscope-intl.aliyuncs.com/compatible-mode/v1").replace(/\/$/, "");
    let upstream;
    try {
      upstream = await fetch(base + "/responses", {
        method: "POST",
        headers: { "authorization": "Bearer " + env.QWEN_API_KEY, "content-type": "application/json" },
        body: JSON.stringify({
          model: env.QWEN_MODEL || "qwen4-max",
          input: prompt,
          tools: [{ type: "web_search" }, { type: "web_extractor" }],
          enable_thinking: true,
          max_output_tokens: 7000
        })
      });
    } catch {
      return json({ error: "Не удалось связаться с Qwen. Проверь подключение сервера." }, 502, allowed);
    }
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return json({ error: data.error?.message || "Qwen API вернул ошибку (" + upstream.status + ")." }, 502, allowed);
    }
    const text = extractText(data);
    if (!text) return json({ error: "Qwen не вернул текстовый план. Попробуй ещё раз." }, 502, allowed);
    let plan;
    try {
      const cleaned = text.replace(/^\uFEFF/, "").replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "");
      plan = JSON.parse(cleaned);
    } catch {
      return json({ error: "Ответ Qwen не удалось разобрать как структурированный план. Повтори запрос." }, 502, allowed);
    }
    if (!Array.isArray(plan.steps) || !plan.steps.length) return json({ error: "В ответе нет конкретных этапов. Попробуй уточнить цель." }, 502, allowed);
    return json({ plan, sources: extractSources(data), usage: data.usage || null }, 200, allowed);
  }
};
