const categoriesTableBody = document.querySelector("#categories-table-body");
const categoryDialog = document.querySelector("#category-dialog");
const categoryForm = document.querySelector("#category-form");
const categoriesMessage = document.querySelector("#categories-message");
const categoryFormMessage = document.querySelector("#category-form-message");
let categories = [];

function showCategoriesTableMessage(message, isError = false) {
  const row = document.createElement("tr");
  const cell = document.createElement("td");
  cell.colSpan = 2;
  cell.className = isError ? "error-message" : "muted";
  cell.textContent = message;
  row.append(cell);
  categoriesTableBody.replaceChildren(row);
}

function renderCategories() {
  if (categories.length === 0) {
    showCategoriesTableMessage("Nenhuma categoria cadastrada.");
    return;
  }
  const rows = categories.map((category) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    nameCell.textContent = category.nome;
    const actionCell = document.createElement("td");
    const removeButton = document.createElement("button");
    removeButton.className = "text-action danger";
    removeButton.type = "button";
    removeButton.textContent = "Excluir";
    removeButton.addEventListener("click", () => deleteCategory(category));
    actionCell.append(removeButton);
    row.append(nameCell, actionCell);
    return row;
  });
  categoriesTableBody.replaceChildren(...rows);
}

async function loadCategories() {
  showCategoriesTableMessage("Carregando categorias…");
  try {
    const data = await apiGet("/categorias");
    if (!Array.isArray(data)) throw new Error("A API retornou categorias em um formato inesperado.");
    categories = data;
    renderCategories();
  } catch (error) {
    showCategoriesTableMessage(error.message || "Não foi possível carregar as categorias.", true);
  }
}

async function deleteCategory(category) {
  if (!window.confirm(`Excluir a categoria “${category.nome}”?`)) return;
  try {
    await apiDelete(`/categorias/${category.id}`);
    await loadCategories();
    showMessage(categoriesMessage, "Categoria excluída com sucesso.", "success");
  } catch (error) {
    const message = error.status === 409
      ? "Não é possível excluir esta categoria porque existem produtos vinculados a ela."
      : error.message;
    showMessage(categoriesMessage, message, "error");
  }
}

document.querySelector("#new-category-button").addEventListener("click", () => {
  categoryForm.reset();
  showMessage(categoryFormMessage, "");
  categoryDialog.showModal();
});
document.querySelector("#cancel-category-button").addEventListener("click", () => categoryDialog.close());
categoryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    await apiPost("/categorias", { nome: document.querySelector("#category-name").value.trim() });
    categoryDialog.close();
    await loadCategories();
    showMessage(categoriesMessage, "Categoria cadastrada com sucesso.", "success");
  } catch (error) {
    showMessage(categoryFormMessage, error.message, "error");
  }
});

loadCategories();
