(() => {
    "use strict";

    const API_BASE_URL = "/api/v1/products";
    const LOW_STOCK_THRESHOLD = 10;
    const DEFAULT_CATEGORIES = [
        "Electronics",
        "Furniture",
        "Accessories",
        "Audio",
        "Storage",
        "Networking",
        "Office Supplies",
        "Software"
    ];
    const page = document.body.dataset.page || "home";

    let currentProducts = [];

    document.addEventListener("DOMContentLoaded", () => {
        if (page === "home") initHomePage();
        if (page === "inventory") initInventoryPage();
        if (page === "reports") initReportsPage();
    });

    // ==================== HOME LANDING PAGE ====================
    async function initHomePage() {
        try {
            const products = await fetchJson(API_BASE_URL);
            currentProducts = products;

            const totalUnits = products.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
            const totalValue = products.reduce((sum, p) => sum + (Number(p.price || 0) * Number(p.quantity || 0)), 0);
            const lowStockItems = products.filter(p => Number(p.quantity) < LOW_STOCK_THRESHOLD);

            document.getElementById("homeTotalProducts").textContent = products.length;
            document.getElementById("homeTotalUnits").textContent = totalUnits;
            document.getElementById("homeInventoryValue").textContent = formatRupees(totalValue);
            document.getElementById("homeLowStock").textContent = lowStockItems.length;

            const categoryCounts = products.reduce((acc, p) => {
                const cat = p.category || "Uncategorized";
                acc[cat] = (acc[cat] || 0) + 1;
                return acc;
            }, {});

            const pillsContainer = document.getElementById("homeCategoryPills");
            const categories = Object.keys(categoryCounts).sort();
            pillsContainer.innerHTML = categories.length === 0
                ? `<span class="text-muted small">No categories found.</span>`
                : categories.map(cat => `
                    <a href="/reports.html?category=${encodeURIComponent(cat)}"
                       class="badge rounded-pill bg-light text-dark border px-3 py-2 text-decoration-none category-pill">
                        ${escapeHtml(cat)} <span class="ms-1 text-primary fw-bold">(${categoryCounts[cat]})</span>
                    </a>`).join("");

            const lowStockTbody = document.getElementById("homeLowStockTable");
            lowStockTbody.innerHTML = lowStockItems.length === 0
                ? `<tr><td colspan="4" class="text-center py-3 text-success fw-semibold">All products have healthy stock levels!</td></tr>`
                : lowStockItems.map(p => `
                    <tr class="low-stock-row">
                        <td class="fw-semibold">${escapeHtml(p.productName)}</td>
                        <td><span class="badge bg-light text-dark border">${escapeHtml(p.category)}</span></td>
                        <td class="text-end font-monospace">${formatRupees(p.price)}</td>
                        <td class="text-center fw-bold text-danger">${p.quantity}</td>
                    </tr>`).join("");
        } catch (error) {
            showAlert(error.message, "danger");
        }
    }

    // ==================== INVENTORY CRUD PAGE ====================
    function initInventoryPage() {
        const productModal = new bootstrap.Modal(document.getElementById("productModal"));
        const productForm = document.getElementById("productForm");
        const searchInput = document.getElementById("inventorySearchInput");
        const categorySelect = document.getElementById("categorySelect");
        const categoryCustom = document.getElementById("categoryCustom");

        categorySelect.addEventListener("change", () => {
            if (categorySelect.value === "__custom__") {
                categoryCustom.classList.remove("d-none");
                categoryCustom.required = true;
                categoryCustom.focus();
            } else {
                categoryCustom.classList.add("d-none");
                categoryCustom.required = false;
                categoryCustom.value = "";
            }
        });

        document.getElementById("btnOpenCreateModal").addEventListener("click", () => openCreateModal(productModal));
        document.getElementById("btnOpenCreateModalSecondary").addEventListener("click", () => openCreateModal(productModal));
        productForm.addEventListener("submit", (e) => handleProductFormSubmit(e, productModal));

        searchInput.addEventListener("input", () => {
            const query = searchInput.value.trim().toLowerCase();
            const filtered = !query
                ? currentProducts
                : currentProducts.filter(p =>
                    p.productName.toLowerCase().includes(query) ||
                    p.category.toLowerCase().includes(query) ||
                    String(p.productId).includes(query));
            renderInventoryTable(filtered);
        });

        window.pmsActions = {
            editProduct: (id) => openEditModal(id, productModal),
            deleteProduct: (id, name) => deleteProduct(id, name)
        };

        loadInventory().then(() => {
            const params = new URLSearchParams(window.location.search);
            if (params.get("action") === "new") {
                openCreateModal(productModal);
            }
        });
    }

    function syncCategoryDropdownOptions(selectEl, includeCustomOption) {
        const merged = new Set(DEFAULT_CATEGORIES);
        currentProducts.forEach(p => {
            if (p.category && p.category.trim()) merged.add(p.category.trim());
        });

        const sorted = Array.from(merged).sort((a, b) => a.localeCompare(b));
        const placeholder = includeCustomOption ? "Select a category..." : "Choose category...";
        let html = `<option value="" selected disabled>${placeholder}</option>`;
        html += sorted.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
        if (includeCustomOption) {
            html += `<option value="__custom__">+ Other (Enter Custom Category)</option>`;
        }
        selectEl.innerHTML = html;
    }

    async function loadInventory() {
        try {
            currentProducts = await fetchJson(API_BASE_URL);
            syncCategoryDropdownOptions(document.getElementById("categorySelect"), true);
            renderInventoryTable(currentProducts);
        } catch (error) {
            showAlert(error.message, "danger");
        }
    }

    function renderInventoryTable(products) {
        const tbody = document.getElementById("productTableBody");
        const badge = document.getElementById("recordCountBadge");
        badge.textContent = `${products.length} record${products.length === 1 ? "" : "s"}`;

        if (!products || products.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No products found.</td></tr>`;
            return;
        }

        tbody.innerHTML = products.map(product => {
            const isLowStock = product.quantity < LOW_STOCK_THRESHOLD;
            const statusBadge = isLowStock
                ? `<span class="badge badge-low-stock"><i class="bi bi-exclamation-triangle-fill me-1"></i>Low Stock</span>`
                : `<span class="badge badge-in-stock">In Stock</span>`;

            return `
                <tr class="${isLowStock ? "low-stock-row" : ""}">
                    <td class="fw-semibold text-muted">#${product.productId}</td>
                    <td class="fw-semibold">${escapeHtml(product.productName)}</td>
                    <td><span class="badge bg-light text-dark border">${escapeHtml(product.category)}</span></td>
                    <td class="text-end font-monospace">${formatRupees(product.price)}</td>
                    <td class="text-center fw-bold ${isLowStock ? "text-danger" : ""}">${product.quantity}</td>
                    <td class="text-center">${statusBadge}</td>
                    <td class="text-end">
                        <button type="button" class="btn btn-outline-primary action-btn me-1"
                                onclick="window.pmsActions.editProduct(${product.productId})">
                            <i class="bi bi-pencil-square"></i> Edit
                        </button>
                        <button type="button" class="btn btn-outline-danger action-btn"
                                onclick="window.pmsActions.deleteProduct(${product.productId}, '${escapeJsString(product.productName)}')">
                            <i class="bi bi-trash"></i> Delete
                        </button>
                    </td>
                </tr>`;
        }).join("");
    }

    function openCreateModal(modal) {
        resetModalValidation();
        document.getElementById("productId").value = "";
        document.getElementById("productForm").reset();
        document.getElementById("categoryCustom").classList.add("d-none");
        document.getElementById("categoryCustom").required = false;
        document.getElementById("productModalLabel").textContent = "Add New Product";
        modal.show();
    }

    async function openEditModal(productId, modal) {
        resetModalValidation();
        try {
            const product = await fetchJson(`${API_BASE_URL}/${productId}`);
            document.getElementById("productId").value = product.productId;
            document.getElementById("productName").value = product.productName;

            const selectEl = document.getElementById("categorySelect");
            const customEl = document.getElementById("categoryCustom");
            const optionExists = Array.from(selectEl.options).some(opt => opt.value === product.category);

            if (optionExists) {
                selectEl.value = product.category;
                customEl.classList.add("d-none");
                customEl.required = false;
                customEl.value = "";
            } else {
                selectEl.value = "__custom__";
                customEl.classList.remove("d-none");
                customEl.required = true;
                customEl.value = product.category;
            }

            document.getElementById("price").value = Number(product.price).toFixed(2);
            document.getElementById("quantity").value = product.quantity;
            document.getElementById("productModalLabel").textContent = `Edit Product #${product.productId}`;
            modal.show();
        } catch (error) {
            showAlert(error.message, "danger");
        }
    }

    function getResolvedCategoryValue() {
        const selectVal = document.getElementById("categorySelect").value;
        if (selectVal === "__custom__") {
            return document.getElementById("categoryCustom").value.trim();
        }
        return selectVal.trim();
    }

    async function handleProductFormSubmit(event, modal) {
        event.preventDefault();
        const modalAlert = document.getElementById("modalAlertContainer");
        modalAlert.innerHTML = "";

        const form = document.getElementById("productForm");
        const isValid = validateProductInputs();
        form.classList.add("was-validated");
        if (!isValid) return;

        const id = document.getElementById("productId").value.trim();
        const isUpdate = id !== "";
        const payload = {
            productName: document.getElementById("productName").value.trim(),
            category: getResolvedCategoryValue(),
            price: parseFloat(document.getElementById("price").value),
            quantity: parseInt(document.getElementById("quantity").value, 10)
        };

        try {
            const response = await fetch(isUpdate ? `${API_BASE_URL}/${id}` : API_BASE_URL, {
                method: isUpdate ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(await extractErrorMessage(response));

            modal.hide();
            showAlert(isUpdate
                ? `Product "${payload.productName}" updated successfully.`
                : `Product "${payload.productName}" added to inventory.`, "success");
            await loadInventory();
        } catch (error) {
            modalAlert.innerHTML = `<div class="alert alert-danger py-2 small" role="alert">${escapeHtml(error.message)}</div>`;
        }
    }

    async function deleteProduct(productId, productName) {
        if (!window.confirm(`Are you sure you want to delete "${productName}" (ID #${productId})?`)) return;
        try {
            const response = await fetch(`${API_BASE_URL}/${productId}`, { method: "DELETE" });
            if (!response.ok) throw new Error(await extractErrorMessage(response));
            showAlert(`Product "${productName}" deleted.`, "success");
            await loadInventory();
        } catch (error) {
            showAlert(error.message, "danger");
        }
    }

    function validateProductInputs() {
        let valid = true;
        const nameEl = document.getElementById("productName");
        const selectEl = document.getElementById("categorySelect");
        const customEl = document.getElementById("categoryCustom");
        const priceEl = document.getElementById("price");
        const qtyEl = document.getElementById("quantity");

        const name = nameEl.value.trim();
        nameEl.setCustomValidity(!name || name.length > 100 ? "Invalid" : "");
        if (!name || name.length > 100) valid = false;

        const resolvedCat = getResolvedCategoryValue();
        if (!selectEl.value) {
            selectEl.setCustomValidity("Invalid");
            valid = false;
        } else {
            selectEl.setCustomValidity("");
        }

        if (selectEl.value === "__custom__") {
            customEl.setCustomValidity(!resolvedCat || resolvedCat.length > 50 ? "Invalid" : "");
            if (!resolvedCat || resolvedCat.length > 50) valid = false;
        } else {
            customEl.setCustomValidity("");
        }

        const price = parseFloat(priceEl.value);
        priceEl.setCustomValidity(isNaN(price) || price <= 0 ? "Invalid" : "");
        if (isNaN(price) || price <= 0) valid = false;

        const qty = Number(qtyEl.value);
        qtyEl.setCustomValidity(qtyEl.value.trim() === "" || !Number.isInteger(qty) || qty < 0 ? "Invalid" : "");
        if (qtyEl.value.trim() === "" || !Number.isInteger(qty) || qty < 0) valid = false;

        return valid;
    }

    function resetModalValidation() {
        document.getElementById("productForm").classList.remove("was-validated");
        document.getElementById("modalAlertContainer").innerHTML = "";
        ["productName", "categorySelect", "categoryCustom", "price", "quantity"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.setCustomValidity("");
        });
    }

    // ==================== REPORTS & ANALYTICS PAGE ====================
    async function initReportsPage() {
        const minPriceForm = document.getElementById("minPriceForm");
        const categoryForm = document.getElementById("categoryForm");
        const topStockForm = document.getElementById("topStockForm");
        const filterCategorySelect = document.getElementById("filterCategory");

        try {
            currentProducts = await fetchJson(API_BASE_URL);
            syncCategoryDropdownOptions(filterCategorySelect, false);
        } catch (error) {
            showAlert(error.message, "danger");
        }

        minPriceForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const val = document.getElementById("filterMinPrice").value.trim();
            if (val === "" || Number(val) < 0) {
                showAlert("Please enter a valid minimum price (₹0.00 or greater).", "warning");
                return;
            }
            await runReport(`${API_BASE_URL}/reports/price?minPrice=${encodeURIComponent(val)}`,
                `Report: Products Priced >= ${formatRupees(val)}`);
        });

        categoryForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const val = filterCategorySelect.value.trim();
            if (!val) {
                showAlert("Please choose a category from the dropdown.", "warning");
                return;
            }
            await runReport(`${API_BASE_URL}/reports/category?category=${encodeURIComponent(val)}`,
                `Report: Category "${val}"`);
        });

        topStockForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const limit = parseInt(document.getElementById("filterTopStock").value, 10);
            if (isNaN(limit) || limit < 1 || limit > 100) {
                showAlert("Please enter a valid limit between 1 and 100.", "warning");
                return;
            }
            await runReport(`${API_BASE_URL}/reports/top-stock?limit=${encodeURIComponent(limit)}`,
                `Report: Top ${limit} Stock Items`);
        });

        document.getElementById("btnResetFilters").addEventListener("click", () => {
            minPriceForm.reset();
            filterCategorySelect.selectedIndex = 0;
            document.getElementById("filterTopStock").value = "5";
            runReport(API_BASE_URL, "Full Catalog Report");
        });

        document.getElementById("btnExportCsv").addEventListener("click", exportCurrentReportCsv);

        const params = new URLSearchParams(window.location.search);
        const preCategory = params.get("category");
        if (preCategory) {
            filterCategorySelect.value = preCategory;
            runReport(`${API_BASE_URL}/reports/category?category=${encodeURIComponent(preCategory)}`,
                `Report: Category "${preCategory}"`);
        } else {
            runReport(API_BASE_URL, "Full Catalog Report");
        }
    }

    async function runReport(url, title) {
        try {
            const products = await fetchJson(url);
            currentProducts = products;
            document.getElementById("tableTitle").textContent = title;
            document.getElementById("recordCountBadge").textContent = `${products.length} record${products.length === 1 ? "" : "s"}`;

            const totalUnits = products.reduce((sum, p) => sum + Number(p.quantity || 0), 0);
            const totalValue = products.reduce((sum, p) => sum + (Number(p.price || 0) * Number(p.quantity || 0)), 0);
            const lowStock = products.filter(p => Number(p.quantity) < LOW_STOCK_THRESHOLD).length;

            document.getElementById("statTotalProducts").textContent = products.length;
            document.getElementById("statTotalUnits").textContent = totalUnits;
            document.getElementById("statTotalValue").textContent = formatRupees(totalValue);
            document.getElementById("statLowStock").textContent = lowStock;

            const tbody = document.getElementById("reportTableBody");
            if (products.length === 0) {
                tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">No products matched this report filter.</td></tr>`;
                return;
            }

            tbody.innerHTML = products.map(p => {
                const isLow = p.quantity < LOW_STOCK_THRESHOLD;
                const lineVal = Number(p.price) * Number(p.quantity);
                const statusBadge = isLow
                    ? `<span class="badge badge-low-stock">Low Stock</span>`
                    : `<span class="badge badge-in-stock">In Stock</span>`;
                return `
                    <tr class="${isLow ? "low-stock-row" : ""}">
                        <td class="fw-semibold text-muted">#${p.productId}</td>
                        <td class="fw-semibold">${escapeHtml(p.productName)}</td>
                        <td><span class="badge bg-light text-dark border">${escapeHtml(p.category)}</span></td>
                        <td class="text-end font-monospace">${formatRupees(p.price)}</td>
                        <td class="text-center fw-bold ${isLow ? "text-danger" : ""}">${p.quantity}</td>
                        <td class="text-end font-monospace fw-semibold">${formatRupees(lineVal)}</td>
                        <td class="text-center">${statusBadge}</td>
                    </tr>`;
            }).join("");
        } catch (error) {
            showAlert(error.message, "danger");
        }
    }

    function exportCurrentReportCsv() {
        if (!currentProducts || currentProducts.length === 0) {
            showAlert("No records available to export.", "warning");
            return;
        }
        const headers = ["ProductID", "ProductName", "Category", "Price_INR", "Quantity", "TotalValue_INR"];
        const rows = currentProducts.map(p => [
            p.productId,
            `"${String(p.productName).replace(/"/g, '""')}"`,
            `"${String(p.category).replace(/"/g, '""')}"`,
            Number(p.price).toFixed(2),
            p.quantity,
            (Number(p.price) * Number(p.quantity)).toFixed(2)
        ].join(","));

        const csvContent = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "product-inventory-report.csv";
        link.click();
    }

    // ==================== SHARED UTILITIES ====================
    async function fetchJson(url) {
        const response = await fetch(url);
        if (!response.ok) throw new Error(await extractErrorMessage(response));
        return response.json();
    }

    async function extractErrorMessage(response) {
        try {
            const data = await response.json();
            return data.message || `Server returned status ${response.status}`;
        } catch {
            return `Request failed with status ${response.status}`;
        }
    }

    function formatRupees(value) {
        return `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    function showAlert(message, type = "info") {
        const container = document.getElementById("alertContainer");
        if (!container) return;
        container.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">
                ${escapeHtml(message)}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>`;
    }

    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = String(value ?? "");
        return div.innerHTML;
    }

    function escapeJsString(value) {
        return String(value ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    }
})();