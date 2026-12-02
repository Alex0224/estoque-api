const productsTableBody = document.querySelector("#products-table-body");
const productDialog = document.querySelector("#product-dialog");
const productForm = document.querySelector("#product-form");
const productCategorySelect = document.querySelector("#product-category");
const productMessage = document.querySelector("#product-message");
const productsMessage = document.querySelector("#products-message");
const searchInput = document.querySelector("#product-search");
let products = [];
let categories = [];

function showTableMessage(message, isError = false) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 5;
  cell.className = isError ? "error-message" : "muted";
  cell.setAttribute("role", isError ? "alert" : "status");
  cell.textContent = message;
  row.append(cell);
  productsTableBody.replaceChildren(row);
}

function appendCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = value ?? "—";
  row.append(cell);
}

function formatPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) return value ?? "—";
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(price);
}

function renderProducts() {
  const categoryNames = new Map(categories.map((category) => [Number(category.id), category.nome]));
  const term = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  const visibleProducts = products.filter((product) => {
    const category = categoryNames.get(Number(product.categoria_id)) ?? "";
    return [product.nome, product.sku, category].some((value) => String(value ?? "").toLocaleLowerCase("pt-BR").includes(term));
  });

  if (visibleProducts.length === 0) {
    showTableMessage(products.length === 0 ? "Nenhum produto cadastrado." : "Nenhum produto corresponde à busca.");
    return;
  }

  const rows = visibleProducts.map((product) => {
    const row = document.createElement("tr");
    appendCell(row, product.nome);
    appendCell(row, product.sku);
    appendCell(row, formatPrice(product.preco));
    appendCell(row, categoryNames.get(Number(product.categoria_id)) ?? `Categoria ${product.categoria_id ?? "—"}`);
    const actions = document.createElement("td");
    const actionGroup = document.createElement("div");
    actionGroup.className = "row-actions";
    const editButton = document.createElement("button");
    editButton.className = "text-action";
    editButton.type = "button";
    editButton.textContent = "Editar";
    editButton.addEventListener("click", () => openProductDialog(product));
    const deleteButton = document.createElement("button");
    deleteButton.className = "text-action danger";
    deleteButton.type = "button";
    deleteButton.textContent = "Excluir";
    deleteButton.addEventListener("click", () => deleteProduct(product));
    actionGroup.append(editButton, deleteButton);
    actions.append(actionGroup);
    row.append(actions);
    return row;
  });
  productsTableBody.replaceChildren(...rows);
}

async function loadProducts() {
  showTableMessage("Carregando produtos…");
  try {
    const [productData, categoryData] = await Promise.all([apiGet("/produtos"), apiGet("/categorias")]);
    if (!Array.isArray(productData) || !Array.isArray(categoryData)) throw new Error("A API retornou dados em um formato inesperado.");
    products = productData;
    categories = categoryData;
    renderProducts();
  } catch (error) {
    showTableMessage(error.message || "Não foi possível carregar os produtos.", true);
  }
}

function fillCategoryOptions(selectedId = "") {
  productCategorySelect.replaceChildren(new Option("Selecione uma categoria", ""));
  for (const category of categories) productCategorySelect.add(new Option(category.nome, category.id));
  productCategorySelect.value = selectedId === "" ? "" : String(selectedId);
}

function openProductDialog(product = null) {
  productForm.reset();
  document.querySelector("#product-dialog-title").textContent = product ? "Editar produto" : "Novo produto";
  document.querySelector("#product-id").value = product?.id ?? "";
  document.querySelector("#product-name").value = product?.nome ?? "";
  document.querySelector("#product-sku").value = product?.sku ?? "";
  document.querySelector("#product-price").value = product?.preco ?? "";
  fillCategoryOptions(product?.categoria_id ?? "");
  showMessage(productMessage, "");
  productDialog.showModal();
}

async function deleteProduct(product) {
  if (!window.confirm(`Excluir “${product.nome}” e todas as suas movimentações?`)) return;
  try {
    await apiDelete(`/produtos/${product.id}/s`);
    await loadProducts();
    showMessage(productsMessage, "Produto excluído com sucesso.", "success");
  } catch (error) {
    showMessage(productsMessage, error.message, "error");
  }
}

document.querySelector("#new-product-button").addEventListener("click", () => openProductDialog());
document.querySelector("#cancel-product-button").addEventListener("click", () => productDialog.close());
searchInput.addEventListener("input", renderProducts);
productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = document.querySelector("#product-id").value;
  const body = {
    nome: document.querySelector("#product-name").value.trim(),
    sku: document.querySelector("#product-sku").value.trim(),
    preco: Number(document.querySelector("#product-price").value),
    categoria_id: Number(productCategorySelect.value)
  };
  try {
    if (id) await apiPut(`/produtos/${id}`, body);
    else await apiPost("/produtos", body);
    productDialog.close();
    await loadProducts();
    showMessage(productsMessage, id ? "Produto atualizado com sucesso." : "Produto cadastrado com sucesso.", "success");
  } catch (error) {
    showMessage(productMessage, error.message, "error");
  }
});

loadProducts();
