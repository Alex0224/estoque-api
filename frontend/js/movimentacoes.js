const movementsTableBody = document.querySelector("#movements-table-body");
const movementDialog = document.querySelector("#movement-dialog");
const movementForm = document.querySelector("#movement-form");
const movementProductSelect = document.querySelector("#movement-product");
const movementFormMessage = document.querySelector("#movement-form-message");
const movementsMessage = document.querySelector("#movements-message");
let movements = [];
let products = [];

function showMovementsTableMessage(message, isError = false) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 4;
  cell.className = isError ? "error-message" : "muted";
  cell.textContent = message;
  row.append(cell);
  movementsTableBody.replaceChildren(row);
}

function renderMovements() {
  if (movements.length === 0) {
    showMovementsTableMessage("Nenhuma movimentação registrada.");
    return;
  }
  const productNames = new Map(products.map((product) => [Number(product.id), product.nome]));
  const rows = movements.map((movement) => {
    const row = document.createElement("tr");
    const productCell = document.createElement("td");
    productCell.textContent = productNames.get(Number(movement.produto_id)) ?? `Produto ${movement.produto_id ?? "—"}`;
    const typeCell = document.createElement("td");
    typeCell.textContent = movement.tipo;
    const quantityCell = document.createElement("td");
    quantityCell.textContent = movement.quantidade;
    const dateCell = document.createElement("td");
    dateCell.textContent = formatDate(movement.data);
    row.append(productCell, typeCell, quantityCell, dateCell);
    return row;
  });
  movementsTableBody.replaceChildren(...rows);
}

function fillMovementProducts() {
  movementProductSelect.replaceChildren(new Option("Selecione um produto", ""));
  for (const product of products) movementProductSelect.add(new Option(product.nome, product.id));
}

async function loadMovementData() {
  showMovementsTableMessage("Carregando movimentações…");
  try {
    const [movementData, productData] = await Promise.all([apiGet("/movimentacoes"), apiGet("/produtos")]);
    if (!Array.isArray(movementData) || !Array.isArray(productData)) throw new Error("A API retornou dados em um formato inesperado.");
    movements = movementData;
    products = productData;
    fillMovementProducts();
    renderMovements();
  } catch (error) {
    showMovementsTableMessage(error.message || "Não foi possível carregar o histórico.", true);
  }
}

document.querySelector("#new-movement-button").addEventListener("click", () => {
  movementForm.reset();
  fillMovementProducts();
  showMessage(movementFormMessage, "");
  if (products.length === 0) {
    showMessage(movementFormMessage, "Cadastre um produto antes de registrar uma movimentação.", "error");
  }
  movementDialog.showModal();
});
document.querySelector("#cancel-movement-button").addEventListener("click", () => movementDialog.close());
movementForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const body = {
    produto_id: Number(movementProductSelect.value),
    tipo: document.querySelector("#movement-type").value,
    quantidade: Number(document.querySelector("#movement-quantity").value)
  };
  try {
    const result = await apiPost("/movimentacoes", body);
    movementDialog.close();
    await loadMovementData();
    showMessage(movementsMessage, `${result.mensagem}. Estoque atual de ${result.produto}: ${result.estoqueAtual}.`, "success");
  } catch (error) {
    const message = error.status === 409 ? `Estoque insuficiente: ${error.message}` : error.message;
    showMessage(movementFormMessage, message, "error");
  }
});

loadMovementData();
