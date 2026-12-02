const API_BASE_URL = "";

async function apiRequest(path, options = {}) {
  const requestOptions = { method: options.method ?? "GET", headers: { Accept: "application/json" } };
  if (options.body !== undefined) {
    requestOptions.headers["Content-Type"] = "application/json";
    requestOptions.body = JSON.stringify(options.body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, requestOptions);
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique se ele está iniciado.");
  }

  let payload = null;
  if (response.status !== 204) {
    const responseText = await response.text();
    if (responseText) {
      try {
        payload = JSON.parse(responseText);
      } catch {
        payload = { mensagem: responseText };
      }
    }
  }

  if (!response.ok) {
    const error = new Error(payload?.erro ?? payload?.mensagem ?? `A API respondeu com erro HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }

  return payload;
}

function apiGet(path) { return apiRequest(path); }
function apiPost(path, body) { return apiRequest(path, { method: "POST", body }); }
function apiPut(path, body) { return apiRequest(path, { method: "PUT", body }); }
function apiDelete(path) { return apiRequest(path, { method: "DELETE" }); }
