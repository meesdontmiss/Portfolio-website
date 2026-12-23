// Films load whole, two at a time, on their own connection. Browsers otherwise share one
// connection between the page and every film, and if it dies everything behind it waits.
const SILENCE = 3000;
const SLOW = 6000;
const ready = new Map();
const waiting = [];
let active = 0;

async function download(url) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const control = new AbortController();
    const started = performance.now();
    let timer;
    const alive = () => {
      clearTimeout(timer);
      timer = setTimeout(() => control.abort(), SILENCE);
    };
    try {
      alive();
      // Requests without credentials get a separate connection, so a retry can leave a dead one.
      const response = await fetch(url, {
        credentials: attempt % 2 ? "same-origin" : "omit",
        signal: control.signal,
      });
      if (!response.ok) throw new Error(response.status);
      const total = Number(response.headers.get("content-length"));
      const reader = response.body.getReader();
      const parts = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        alive();
        parts.push(value);
        size += value.length;
        // On a slow line, stream it instead of waiting for the whole file.
        if (performance.now() - started > SLOW && size < total * 0.7) {
          control.abort();
          return url;
        }
      }
      if (total && size < total) throw new Error("incomplete");
      return URL.createObjectURL(new Blob(parts, { type: "video/mp4" }));
    } catch {
      control.abort();
    } finally {
      clearTimeout(timer);
    }
  }
  return url;
}

function next() {
  while (active < 2 && waiting.length) {
    const job = waiting.shift();
    active++;
    download(job.url).then((src) => {
      active--;
      job.resolve(src);
      next();
    });
  }
}

export function loadFilm(url, urgent) {
  const queued = waiting.findIndex((job) => job.url === url);
  if (queued > 0 && urgent) waiting.unshift(...waiting.splice(queued, 1));
  if (!ready.has(url)) {
    ready.set(
      url,
      new Promise((resolve) => {
        waiting[urgent ? "unshift" : "push"]({ url, resolve });
        next();
      }),
    );
  }
  return ready.get(url);
}
