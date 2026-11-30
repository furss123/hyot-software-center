const timetableApi = "https://hyot-today-class-api.reliableplover2.chatgpt.site/";
// Short network drops (sleep/wake, Wi-Fi reconnects, dropped keep-alive sockets) usually clear within seconds.
const RETRY_DELAYS = [800, 2_500];

export async function requestNeis(service, params, { signal, page = 1 } = {}) {
  // The public NEIS endpoint returns up to five sample rows and ignores pagination without a key.
  const useProxy = service !== "mealServiceDietInfo";
  const url = new URL(service, useProxy ? timetableApi : "https://open.neis.go.kr/hub/");
  url.searchParams.set("pIndex", String(page));
  if (!useProxy) {
    url.searchParams.set("Type", "json");
    url.searchParams.set("pSize", "5");
  }
  for (const [name, value] of Object.entries(params)) {
    if (value) url.searchParams.set(name, value);
  }

  for (let attempt = 0; ; attempt += 1) {
    try {
      return await requestOnce(url, service, useProxy, signal);
    } catch (error) {
      if (signal?.aborted || !error.retryable || attempt >= RETRY_DELAYS.length) throw error;
      await wait(RETRY_DELAYS[attempt], signal);
    }
  }
}

async function requestOnce(url, service, useProxy, signal) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  else signal?.addEventListener("abort", cancel, { once: true });
  const timeout = setTimeout(cancel, 12_000);
  let data;
  try {
    const response = await fetchData(url, controller.signal, useProxy);
    if (controller.signal.aborted) throw new DOMException("Aborted", "AbortError");
    const status = Number(response?.status) || 0;
    if (status < 200 || status >= 300) {
      throw failure(status ? "나이스 서버가 응답하지 않습니다." : "인터넷 연결을 확인해 주세요.",
        status === 0 || status === 408 || status === 429 || status >= 500);
    }
    data = response.data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted) throw failure("응답이 지연되고 있습니다. 다시 시도해 주세요.", true);
    if (typeof error?.retryable === "boolean") throw error;
    if (error instanceof SyntaxError) throw failure("나이스 응답을 읽을 수 없습니다.", true);
    // fetch reports network failures as TypeError; the widget bridge and Capacitor reject with other errors.
    throw failure("인터넷 연결을 확인해 주세요.", true);
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", cancel);
  }
  return unpack(data, service);
}

function failure(message, retryable) {
  const error = new Error(message);
  error.retryable = retryable;
  return error;
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      if (signal?.aborted) reject(new DOMException("Aborted", "AbortError"));
      else resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener("abort", done, { once: true });
  });
}

async function fetchData(url, signal, useProxy) {
  if (useProxy && window.widget) return window.widget.getSchoolData(url.href);
  const nativeHttp = window.Capacitor?.Plugins?.CapacitorHttp;
  if (useProxy && nativeHttp && window.Capacitor.isNativePlatform()) {
    return nativeHttp.get({ url: url.href, connectTimeout: 12_000, readTimeout: 12_000, responseType: "json" });
  }
  const response = await fetch(url, { signal });
  return { status: response.status, data: response.ok ? await response.json() : null };
}

function unpack(json, service) {
  const block = json?.[service];
  const header = block?.[0]?.head || [];
  const result = json?.RESULT || header.find((item) => item.RESULT)?.RESULT;
  if (result?.CODE === "INFO-200") return { rows: [], total: 0 };
  if (result && result.CODE !== "INFO-000") {
    const message = result.MESSAGE || "";
    throw new Error(/인증|KEY|키/.test(message) ? "잠시 후 다시 시도해 주세요." : message || "정보를 불러올 수 없습니다.");
  }
  if (!Array.isArray(block) || !Array.isArray(block[1]?.row)) {
    throw new Error("나이스 응답을 읽을 수 없습니다.");
  }
  const rows = block[1].row;
  const total = header.find((item) => item.list_total_count != null)?.list_total_count;
  return { rows, total: Number(total) || rows.length };
}
