const ENDPOINT = "https://script.google.com/macros/s/AKfycbxFyuZOnfU2KQqFmVdKhBCfS3kI9W1qKti3QFyJ482vhR_KP_PHpNGsJy2OZbaDFMX3dg/exec";

const DIAS  = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const MESES = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

/* ── Relógio em tempo real ── */
function iniciarRelogio() {
  const elHora = document.getElementById("relogio");
  const elData = document.getElementById("data-hoje");
  if (!elHora || !elData) return;

  function tick() {
    const now  = new Date();
    const hh   = String(now.getHours()).padStart(2, "0");
    const mm   = String(now.getMinutes()).padStart(2, "0");
    const ss   = String(now.getSeconds()).padStart(2, "0");
    const dd   = String(now.getDate()).padStart(2, "0");
    const dia  = DIAS[now.getDay()];
    const mes  = MESES[now.getMonth()];
    const ano  = now.getFullYear();

    elHora.textContent = `${hh}:${mm}:${ss}`;
    elData.textContent = `${dia}, ${dd} ${mes} ${ano}`;
  }

  tick();
  setInterval(tick, 1000);
}

/* ── UI helpers ── */
function setLoading(on) {
  const btn = document.getElementById("btn");
  if (!btn) return;
  btn.disabled       = on;
  btn.dataset.loading = on ? "true" : "false";

  const label = btn.querySelector(".btn__text");
  if (label) label.textContent = on ? "Registrando…" : "Registrar Ponto";
}

function setMsg(text, type) {
  const el = document.getElementById("msg");
  if (!el) return;

  if (!text) {
    el.textContent = "";
    el.className   = "msg";
    return;
  }

  el.textContent = text;
  el.className   = `msg show ${type || ""}`.trim();
}

/* ── Envio do ponto ── */
async function registrar() {
  const nomeEl     = document.getElementById("nome");
  const uniformeEl = document.getElementById("uniforme");

  const nome     = (nomeEl?.value     || "").trim();
  const uniforme =  uniformeEl?.value || "";

  setMsg("", "");

  if (!nome) {
    setMsg("Informe seu nome completo.", "erro");
    nomeEl?.focus();
    return;
  }

  if (!uniforme) {
    setMsg("Selecione se está com uniforme.", "erro");
    uniformeEl?.focus();
    return;
  }

  try {
    setLoading(true);

    const res  = await fetch(ENDPOINT, {
      method:   "POST",
      mode:     "cors",
      redirect: "follow",
      headers:  { "Content-Type": "text/plain;charset=utf-8" },
      body:     JSON.stringify({ nome, uniforme })
    });

    const body = await res.text();

    if (!res.ok)              throw new Error(`HTTP ${res.status} — ${body}`);
    if (!body.startsWith("OK")) throw new Error(body || "Resposta inesperada do servidor.");

    setMsg("✓ Ponto registrado com sucesso!", "ok");

    // Limpa os campos após sucesso
    if (nomeEl)     nomeEl.value     = "";
    if (uniformeEl) uniformeEl.value = "";

  } catch (err) {
    setMsg("Falha ao registrar: " + (err.message || err), "erro");
  } finally {
    setLoading(false);
  }
}

/* ── Init ── */
document.addEventListener("DOMContentLoaded", () => {
  iniciarRelogio();

  document.getElementById("btn")
    ?.addEventListener("click", registrar);

  // Permite submeter com Enter nos inputs
  ["nome", "uniforme"].forEach(id => {
    document.getElementById(id)
      ?.addEventListener("keydown", e => {
        if (e.key === "Enter") registrar();
      });
  });
});
