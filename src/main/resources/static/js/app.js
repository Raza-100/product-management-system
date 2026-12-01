(() => {
    "use strict";
    const API_BASE_URL = "/api/v1/products";
    const LOW_STOCK_THRESHOLD = 10;

    const alertContainer = document.getElementById("alertContainer");
    const modalAlertContainer = document.getElementById("modalAlertContainer");
    const productTableBody = document.getElementById("productTableBody");
    const tableTitle = document.getElementById("tableTitle");
    const recordCountBadge = document.getElementById("recordCountBadge");
    const statTotalProducts = document.getElementById("statTotalProducts");
    const statTotalUnits = document.getElementById("statTotalUnits");
    const statLowStock = document.getElementById("statLowStock");

    const productModal = new bootstrap.Modal(document.getElementById("productModal"));
    const productModalLabel = document.getElementById("productModalLabel");
    const productForm = document.getElementById("productForm");
    const productIdInput = document.getElementById("productId");
    const productNameInput = document.getElementById("productName");
    const categoryInput = document.getElementById("category");
    const priceInput = document.getElementById("price");
    const quantityInput = document.getElementById("quantity");

    const minPriceForm = document.getElementById("minPriceForm");
    const categoryForm = document.getElementById("categoryForm");
    const topStockForm = document.getElementById("topStockForm");
    const btnResetFilters = document.getElementById("btnResetFilters");
    const btnOpenCreateModal = document.getElementById("btnOpenCreateModal");

    document.addEventListener("DOMContentLoaded", () => { loadAllProducts(); bindEvents(); });

    function bindEvents() {
        btnOpenCreateModal.addEventListener("click", openCreateModal);
        productForm.addEventListener("submit", handleProductFormSubmit);

        minPriceForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const minPriceVal = document.getElementById("filterMinPrice").value.trim();
            if (minPriceVal === "" || Number(minPriceVal) < 0) {
                showAlert("Please enter a valid minimum price (0.00 or greater).", "warning");
                return;
            }
            await fetchAndRender(`${API_BASE_URL}/reports/price?minPrice=${encodeURIComponent(minPriceVal)}`,
                `Report: Products Priced >= $${Number(minPriceVal).toFixed(2)}`);
        });

        categoryForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const categoryVal = document.getElementById("filterCategory").value.trim();
            if (!categoryVal) { showAlert("Please enter a category name to filter.", "warning"); return; }
            await fetchAndRender(`${API_BASE_URL}/reports/category?category=${encodeURIComponent(categoryVal)}`,
                `Report: Category "${categoryVal}"`);
        });

        topStockForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const limitVal = parseInt(document.getElementById("filterTopStock").value, 10);
            if (isNaN(limitVal) || limitVal < 1 || limitVal > 100) {
                showAlert("Please enter a valid limit between 1 and 100.", "warning");
                return;
            }
            await fetchAndRender(`${API_BASE_URL}/reports/top-stock?limit=${encodeURIComponent(limitVal)}`,
                `Report: Top ${limitVal} Stock Items`);
        });

        btnResetFilters.addEventListener("click", () => {
            minPriceForm.reset(); categoryForm.reset();
            document.getElementById("filterTopStock").value = "5";
            loadAllProducts();
        });
    }

    async function loadAllProducts() { await fetchAndRender(API_BASE_URL, "All Products"); }

    async function fetchAndRender(url, title) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(await extractErrorMessage(response));
            const products = await response.json();
            tableTitle.textContent = title;
            renderTable(products);
            updateDashboardMetrics(products);
        } catch (error) { showAlert(error.message, "danger"); }
    }

    function renderTable(products) {
        recordCountBadge.textContent = `${products.length} record${products.length === 1 ? "" : "s"}`;
        if (!products || products.length === 0) {
            productTableBody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No products matched your criteria.</td></tr>`;
            return;
        }
        productTableBody.innerHTML = products.map(product => {
            const isLowStock = product.quantity < LOW_STOCK_THRESHOLD;
            const statusBadge = isLowStock
                ? `<span class="badge badge-low-stock"><i class="bi bi-exclamation-triangle-fill me-1"></i>Low Stock</span>`
                : `<span class="badge badge-in-stock">In Stock</span>`;
            return `
                <tr class="${isLowStock ? "low-stock-row" : ""}">
                    <td class="fw-semibold text-muted">#${product.productId}</td>
                    <td class="fw-semibold">${escapeHtml(product.productName)}</td>
                    <td><span class="badge bg-light text-dark border">${escapeHtml(product.category)}</span></td>
                    <td class="text-end font-monospace">$${Number(product.price).toFixed(2)}</td>
                    <td class="text-center fw-bold ${isLowStock ? "text-danger" : ""}">${product.quantity}</td>
                    <td class="text-center">${statusBadge}</td>
                    <td class="text-end">
                        <button type="button" class="btn btn-outline-primary action-btn me-1" onclick="window.pmsActions.editProduct(${product.productId})"><i class="bi bi-pencil-square"></i> Edit</button>
                        <button type="button" class="btn btn-outline-danger action-btn" onclick="window.pmsActions.deleteProduct(${product.productId}, '${escapeJsString(product.productName)}')"><i class="bi bi-trash"></i> Delete</button>
                    </td>
                </tr>`;
        }).join("");
    }

    function updateDashboardMetrics(products) {
        statTotalProducts.textContent = products.length;
        statTotalUnits.textContent = products.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
        statLowStock.textContent = products.filter(p => Number(p.quantity) < LOW_STOCK_THRESHOLD).length;
    }

    function openCreateModal() {
        resetModalValidation(); productIdInput.value = ""; productForm.reset();
        productModalLabel.textContent = "Add New Product"; productModal.show();
    }

    async function editProduct(productId) {
        resetModalValidation();
        try {
            const response = await fetch(`${API_BASE_URL}/${productId}`);
            if (!response.ok) throw new Error(await extractErrorMessage(response));
            const product = await response.json();
            productIdInput.value = product.productId;
            productNameInput.value = product.productName;
            categoryInput.value = product.category;
            priceInput.value = Number(product.price).toFixed(2);
            quantityInput.value = product.quantity;
            productModalLabel.textContent = `Edit Product #${product.productId}`;
            productModal.show();
        } catch (error) { showAlert(error.message, "danger"); }
    }

    async function handleProductFormSubmit(event) {
        event.preventDefault(); modalAlertContainer.innerHTML = "";
        const isValid = validateProductInputs();
        productForm.classList.add("was-validated");
        if (!isValid) return;

        const id = productIdInput.value.trim();
        const isUpdate = id !== "";
        const payload = {
            productName: productNameInput.value.trim(),
            category: categoryInput.value.trim(),
            price: parseFloat(priceInput.value),
            quantity: parseInt(quantityInput.value, 10)
        };

        try {
            const response = await fetch(isUpdate ? `${API_BASE_URL}/${id}` : API_BASE_URL, {
                method: isUpdate ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(await extractErrorMessage(response));
            productModal.hide();
            showAlert(isUpdate ? `Product "${payload.productName}" updated.` : `Product "${payload.productName}" created.`, "success");
            await loadAllProducts();
        } catch (error) { showModalAlert(error.message); }
    }

    async function deleteProduct(productId, productName) {
        if (!window.confirm(`Are you sure you want to delete "${productName}" (ID #${productId})?`)) return;
        try {
            const response = await fetch(`${API_BASE_URL}/${productId}`, { method: "DELETE" });
            if (!response.ok) throw new Error(await extractErrorMessage(response));
            showAlert(`Product "${productName}" deleted.`, "success");
            await loadAllProducts();
        } catch (error) { showAlert(error.message, "danger"); }
    }

    function validateProductInputs() {
        let valid = true;
        const name = productNameInput.value.trim();
        productNameInput.setCustomValidity(!name || name.length > 100 ? "Invalid" : "");
        if (!name || name.length > 100) valid = false;

        const cat = categoryInput.value.trim();
        categoryInput.setCustomValidity(!cat || cat.length > 50 ? "Invalid" : "");
        if (!cat || cat.length > 50) valid = false;

        const price = parseFloat(priceInput.value);
        priceInput.setCustomValidity(isNaN(price) || price <= 0 ? "Invalid" : "");
        if (isNaN(price) || price <= 0) valid = false;

        const qty = Number(quantityInput.value);
        quantityInput.setCustomValidity(quantityInput.value.trim() === "" || !Number.isInteger(qty) || qty < 0 ? "Invalid" : "");
        if (quantityInput.value.trim() === "" || !Number.isInteger(qty) || qty < 0) valid = false;

        return valid;
    }

    function resetModalValidation() {
        productForm.classList.remove("was-validated");
        modalAlertContainer.innerHTML = "";
        [productNameInput, categoryInput, priceInput, quantityInput].forEach(el => el.setCustomValidity(""));
    }

    async function extractErrorMessage(response) {
        try { const data = await response.json(); return data.message || `Status ${response.status}`; }
        catch { return `Request failed with status ${response.status}`; }
    }

    function showAlert(message, type = "info") {
        alertContainer.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert"></button></div>`;
    }

    function showModalAlert(message) {
        modalAlertContainer.innerHTML = `<div class="alert alert-danger py-2 small" role="alert">${escapeHtml(message)}</div>`;
    }

    function escapeHtml(value) { const div = document.createElement("div"); div.textContent = String(value ?? ""); return div.innerHTML; }
    function escapeJsString(value) { return String(value ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"); }

    window.pmsActions = { editProduct, deleteProduct };
})();
