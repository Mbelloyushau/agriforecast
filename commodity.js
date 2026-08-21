// ============================================
// AgriForecast - Commodity Management
// ============================================

console.log("Commodity JS Loaded");


// ============================================
// DOM Loaded
// ============================================

document.addEventListener("DOMContentLoaded", () => {

    loadCommodities();

    setupCommodityForm();

});


// ============================================
// Load All Commodities
// ============================================

async function loadCommodities() {

    const tableBody =
        document.getElementById("commodityTableBody");

    if (!tableBody) {

        console.error(
            "commodityTableBody not found."
        );

        return;
    }


    tableBody.innerHTML = `
        <tr>
            <td colspan="8">
                Loading commodities...
            </td>
        </tr>
    `;


    try {

        const result =
            await api("/commodities");


        console.log(
            "Commodity API Response:",
            result
        );


        if (!result.success) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="8">
                        ${escapeHTML(
                            result.message ||
                            "Unable to load commodities."
                        )}
                    </td>
                </tr>
            `;

            return;
        }


        const commodities =
            result.data || [];


        displayCommodities(
            commodities
        );


    } catch (error) {

        console.error(
            "Load Commodities Error:",
            error
        );


        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    Unable to connect to server.
                </td>
            </tr>
        `;

    }

}


// ============================================
// Display Commodities
// ============================================

function displayCommodities(
    commodities
) {

    const tableBody =
        document.getElementById(
            "commodityTableBody"
        );


    if (!tableBody) {
        return;
    }


    tableBody.innerHTML = "";


    if (commodities.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    No commodities found.
                </td>
            </tr>
        `;

        return;
    }


    commodities.forEach(
        commodity => {

            const row =
                document.createElement("tr");


            // =================================
            // Image
            // =================================

            let imageHTML;


            if (commodity.image) {

                imageHTML = `
                    <img
                        src="http://localhost:5000/uploads/${encodeURIComponent(
                            commodity.image
                        )}"
                        class="table-img"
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


            // =================================
            // Price
            // =================================

            let priceHTML;


            if (
                commodity.latest_price !== null &&
                commodity.latest_price !== undefined
            ) {

                priceHTML =
                    `₦${Number(
                        commodity.latest_price
                    ).toLocaleString()}`;

            } else {

                priceHTML =
                    "No price";

            }


            // =================================
            // Market
            // =================================

            const market =
                commodity.market_name ||
                "No market";


            // =================================
            // Row
            // =================================

            row.innerHTML = `

                <td>
                    ${imageHTML}
                </td>


                <td>
                    ${escapeHTML(
                        commodity.commodity_code ||
                        "N/A"
                    )}
                </td>


                <td>
                    ${escapeHTML(
                        commodity.commodity_name
                    )}
                </td>


                <td>
                    ${escapeHTML(
                        commodity.category ||
                        "N/A"
                    )}
                </td>


                <td>
                    ${escapeHTML(
                        commodity.unit ||
                        "N/A"
                    )}
                </td>


                <td>
                    ${priceHTML}
                </td>


                <td>
                    ${escapeHTML(
                        market
                    )}
                </td>


                <td>

                    <button
                        class="edit"
                        onclick="editCommodity(${commodity.commodity_id})">

                        Edit

                    </button>


                    <button
                        class="delete"
                        onclick="deleteCommodity(${commodity.commodity_id})">

                        Delete

                    </button>

                </td>

            `;


            tableBody.appendChild(row);

        }
    );

}


// ============================================
// Add Commodity
// ============================================

function setupCommodityForm() {

    const form =
        document.getElementById(
            "commodityForm"
        );


    if (!form) {

        console.error(
            "commodityForm not found."
        );

        return;
    }


    form.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const formData =
                new FormData(form);


            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                const response =
                    await fetch(
                        "http://localhost:5000/api/commodities",
                        {

                            method: "POST",

                            headers: {

                                Authorization:
                                    `Bearer ${token}`

                            },

                            body: formData

                        }
                    );


                const result =
                    await response.json();


                console.log(
                    "Create Commodity Response:",
                    result
                );


                if (!response.ok) {

                    alert(
                        result.message ||
                        "Failed to create commodity."
                    );

                    return;
                }


                alert(
                    result.message ||
                    "Commodity created successfully."
                );


                form.reset();


                // Reload table

                loadCommodities();


            } catch (error) {

                console.error(
                    "Create Commodity Error:",
                    error
                );


                alert(
                    "Unable to connect to server."
                );

            }

        }
    );

}


// ============================================
// Delete Commodity
// ============================================

async function deleteCommodity(id) {

    if (!id) {
        return;
    }


    const confirmDelete =
        confirm(
            "Are you sure you want to delete this commodity?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        const token =
            localStorage.getItem(
                "token"
            );


        const response =
            await fetch(
                `http://localhost:5000/api/commodities/${id}`,
                {

                    method: "DELETE",

                    headers: {

                        Authorization:
                            `Bearer ${token}`

                    }

                }
            );


        const result =
            await response.json();


        if (!response.ok) {

            alert(
                result.message ||
                "Failed to delete commodity."
            );

            return;
        }


        alert(
            result.message ||
            "Commodity deleted successfully."
        );


        loadCommodities();


    } catch (error) {

        console.error(
            "Delete Commodity Error:",
            error
        );


        alert(
            "Unable to connect to server."
        );

    }

}


// ============================================
// Edit Commodity
// ============================================

async function editCommodity(id) {

    if (!id) {
        return;
    }


    try {

        const result =
            await api(
                `/commodities/${id}`
            );


        if (!result.success) {

            alert(
                result.message ||
                "Unable to load commodity."
            );

            return;
        }


        const commodity =
            result.data;


        document.getElementById(
            "commodity_code"
        ).value =
            commodity.commodity_code || "";


        document.getElementById(
            "commodity_name"
        ).value =
            commodity.commodity_name || "";


        document.getElementById(
            "category"
        ).value =
            commodity.category || "";


        document.getElementById(
            "unit"
        ).value =
            commodity.unit || "";


        document.getElementById(
            "description"
        ).value =
            commodity.description || "";


        // Store ID for update

        document
            .getElementById("commodityForm")
            .dataset.editingId = id;


        document.querySelector(
            ".save-btn"
        ).textContent =
            "Update Commodity";


        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });


        setupUpdateMode();


    } catch (error) {

        console.error(
            "Edit Commodity Error:",
            error
        );

    }

}


// ============================================
// Update Commodity
// ============================================

function setupUpdateMode() {

    const form =
        document.getElementById(
            "commodityForm"
        );


    if (!form) {
        return;
    }


    if (
        form.dataset.updateListener ===
        "true"
    ) {

        return;

    }


    form.dataset.updateListener =
        "true";


    form.addEventListener(
        "submit",
        async function (event) {

            const id =
                form.dataset.editingId;


            if (!id) {
                return;
            }


            event.preventDefault();


            const formData =
                new FormData(form);


            try {

                const token =
                    localStorage.getItem(
                        "token"
                    );


                const response =
                    await fetch(
                        `http://localhost:5000/api/commodities/${id}`,
                        {

                            method: "PUT",

                            headers: {

                                Authorization:
                                    `Bearer ${token}`

                            },

                            body: formData

                        }
                    );


                const result =
                    await response.json();


                if (!response.ok) {

                    alert(
                        result.message ||
                        "Failed to update commodity."
                    );

                    return;
                }


                alert(
                    result.message ||
                    "Commodity updated successfully."
                );


                form.reset();


                delete form.dataset.editingId;


                document.querySelector(
                    ".save-btn"
                ).textContent =
                    "Save Commodity";


                loadCommodities();


            } catch (error) {

                console.error(
                    "Update Commodity Error:",
                    error
                );


                alert(
                    "Unable to connect to server."
                );

            }

        }
    );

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