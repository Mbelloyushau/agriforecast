// ============================================
// AgriForecast - Public Commodities Page
// ============================================

console.log("Public Commodities JS Loaded");

let allCommodities = [];


// ============================================
// Load commodities when page opens
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    loadCommodities();

    setupSearch();

    setupCategoryFilter();

});


// ============================================
// Get commodities from backend
// ============================================

async function loadCommodities() {

    const grid = document.getElementById("commodityGrid");

    if (!grid) {

        console.error("commodityGrid not found.");

        return;

    }

    grid.innerHTML = `
        <p class="loading">
            Loading commodities...
        </p>
    `;

    try {

        const result = await api("/commodities");

        console.log("Commodities API Response:", result);


        if (!result.success) {

            grid.innerHTML = `
                <p class="error">
                    ${result.message || "Unable to load commodities."}
                </p>
            `;

            return;

        }


        allCommodities = result.data || [];

        displayCommodities(allCommodities);


    } catch (error) {

        console.error(
            "Commodity loading error:",
            error
        );

        grid.innerHTML = `
            <p class="error">
                Unable to connect to server.
            </p>
        `;

    }

}


// ============================================
// Display commodities
// ============================================

function displayCommodities(commodities) {

    const grid = document.getElementById("commodityGrid");

    if (!grid) {

        console.error("commodityGrid not found.");

        return;

    }


    grid.innerHTML = "";


    if (commodities.length === 0) {

        grid.innerHTML = `
            <p class="empty">
                No commodities found.
            </p>
        `;

        return;

    }


    commodities.forEach(commodity => {

        const card = document.createElement("div");

        card.className = "commodity-card";


        // ========================================
        // Image
        // ========================================

        let imageHTML = "";

        if (commodity.image) {

            imageHTML = `
                <img
                    src="http://localhost:5000/uploads/${encodeURIComponent(
                        commodity.image
                    )}"
                    alt="${escapeHTML(
                        commodity.commodity_name
                    )}"
                >
            `;

        } else {

            imageHTML = `
                <div class="commodity-placeholder">
                    🌾
                </div>
            `;

        }


        // ========================================
        // Price
        // ========================================

        let priceHTML;

        if (
            commodity.latest_price !== null &&
            commodity.latest_price !== undefined
        ) {

            priceHTML = `
                <h2>
                    ₦${Number(
                        commodity.latest_price
                    ).toLocaleString()}
                </h2>
            `;

        } else {

            priceHTML = `
                <h2>
                    Price unavailable
                </h2>
            `;

        }


        // ========================================
        // Market
        // ========================================

        let marketHTML;

        if (commodity.market_name) {

            marketHTML = `
                <p class="market">

                    <i class="fa-solid fa-location-dot"></i>

                    ${escapeHTML(
                        commodity.market_name
                    )}

                </p>
            `;

        } else {

            marketHTML = `
                <p class="market">
                    Market unavailable
                </p>
            `;

        }


        // ========================================
        // Card
        // ========================================

        card.innerHTML = `

            ${imageHTML}

            <h3>
                ${escapeHTML(
                    commodity.commodity_name
                )}
            </h3>

            ${priceHTML}

            <p class="category">
                ${escapeHTML(
                    commodity.category ||
                    "Agricultural"
                )}
            </p>

            ${marketHTML}

            <p class="unit">
                Unit:
                ${escapeHTML(
                    commodity.unit || "N/A"
                )}
            </p>

            <p class="description">
                ${escapeHTML(
                    commodity.description ||
                    "No description available."
                )}
            </p>

            <button
                class="view-details"
                data-id="${commodity.commodity_id}"
            >
                View Details
            </button>

        `;


        grid.appendChild(card);

    });


    // ========================================
    // View Details
    // ========================================

    document
        .querySelectorAll(".view-details")
        .forEach(button => {

            button.addEventListener("click", () => {

                const id = button.dataset.id;

                if (!id) {
                    return;
                }

                localStorage.setItem(
                    "selectedCommodityId",
                    id
                );

                window.location.href =
                    `commodity-details.html?id=${encodeURIComponent(id)}`;

            });

        });

}


// ============================================
// Search
// ============================================

function setupSearch() {

    const searchInput =
        document.querySelector(".search-box input");

    if (!searchInput) {

        console.warn("Search input not found.");

        return;

    }


    searchInput.addEventListener("input", () => {

        const searchTerm =
            searchInput.value
                .toLowerCase()
                .trim();


        const filtered =
            allCommodities.filter(commodity => {

                const name =
                    (commodity.commodity_name || "")
                    .toLowerCase();

                const category =
                    (commodity.category || "")
                    .toLowerCase();


                return (
                    name.includes(searchTerm) ||
                    category.includes(searchTerm)
                );

            });


        displayCommodities(filtered);

    });

}


// ============================================
// Category Filter
// ============================================

function setupCategoryFilter() {

    const categorySelect =
        document.querySelector(".filter-bar select");

    if (!categorySelect) {

        console.warn(
            "Category filter not found."
        );

        return;

    }


    categorySelect.addEventListener("change", () => {

        const selectedCategory =
            categorySelect.value;


        if (
            selectedCategory ===
            "All Categories"
        ) {

            displayCommodities(
                allCommodities
            );

            return;

        }


        const filtered =
            allCommodities.filter(
                commodity =>
                    commodity.category ===
                    selectedCategory
            );


        displayCommodities(filtered);

    });

}


// ============================================
// Escape HTML
// ============================================

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value ?? "";

    return div.innerHTML;

}