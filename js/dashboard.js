// ==========================================
// AgriForecast Admin Dashboard
// ==========================================

console.log("Dashboard JS Loaded");


// ==========================================
// Protect Dashboard
// ==========================================

if (typeof protectPage === "function") {

    protectPage();

}


// ==========================================
// Chart Variables
// ==========================================

let priceChart = null;
let distributionChart = null;


// ==========================================
// Load Dashboard
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    loadDashboard
);


// ==========================================
// Load Dashboard Data
// ==========================================

async function loadDashboard() {

    try {

        console.log(
            "Loading dashboard data..."
        );


        const result =
            await api("/dashboard");


        console.log(
            "Dashboard API Response:",
            result
        );


        if (!result || !result.success) {

            console.error(
                result?.message ||
                "Unable to load dashboard."
            );

            return;

        }


        const dashboard =
            result.dashboard;


        // ==========================================
        // Dashboard Cards
        // ==========================================

        setElement(
            "totalCommodities",
            dashboard.total_commodities
        );


        setElement(
            "totalMarkets",
            dashboard.total_markets
        );


        setElement(
            "totalPrices",
            dashboard.total_price_records
        );


        setElement(
            "totalForecasts",
            dashboard.total_forecasts
        );


        setElement(
            "totalUsers",
            dashboard.total_users
        );


        // ==========================================
        // Recent Prices
        // ==========================================

        loadRecentPrices(
            dashboard.recent_prices || []
        );


        // ==========================================
        // Charts
        // ==========================================

        createPriceTrendChart(
            dashboard.historical_prices || []
        );


        createCommodityDistributionChart(
            dashboard.historical_prices || []
        );


    } catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );

    }

}


// ==========================================
// Set Element Safely
// ==========================================

function setElement(id, value) {

    const element =
        document.getElementById(id);


    if (element) {

        element.textContent =
            value ?? 0;

    }

}


// ==========================================
// Recent Prices
// ==========================================

function loadRecentPrices(prices) {

    const tbody =
        document.getElementById(
            "recentPrices"
        );


    if (!tbody) {

        console.error(
            "recentPrices element not found."
        );

        return;

    }


    tbody.innerHTML = "";


    if (!prices || prices.length === 0) {

        tbody.innerHTML = `

            <tr>

                <td colspan="4"
                    style="text-align:center;">

                    No price records available.

                </td>

            </tr>

        `;

        return;

    }


    // Show latest 10 records

    prices
        .slice(0, 10)
        .forEach(price => {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>
                    ${escapeHTML(
                        price.commodity_name
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        price.market_name
                    )}
                </td>

                <td>
                    ₦${Number(
                        price.price
                    ).toLocaleString()}
                </td>

                <td>

                    <span class="up">
                        Updated
                    </span>

                </td>

            `;


            tbody.appendChild(row);

        });

}


// ==========================================
// Price Trend Chart
// ==========================================

function createPriceTrendChart(prices) {

    const canvas =
        document.getElementById(
            "lineChart"
        );


    if (!canvas) {

        console.error(
            "lineChart canvas not found."
        );

        return;

    }


    if (priceChart) {

        priceChart.destroy();

    }


    // ==========================================
    // No Data
    // ==========================================

    if (!prices || prices.length === 0) {

        priceChart =
            new Chart(canvas, {

                type: "line",

                data: {

                    labels: [],

                    datasets: []

                }

            });

        return;

    }


    // ==========================================
    // Group Prices By Commodity
    // ==========================================

    const commodityGroups = {};


    prices.forEach(price => {

        const name =
            price.commodity_name ||
            "Unknown";


        if (!commodityGroups[name]) {

            commodityGroups[name] = [];

        }


        commodityGroups[name].push(price);

    });


    // ==========================================
    // Create Labels
    // ==========================================

    const allDates =
        [
            ...new Set(
                prices.map(
                    price =>
                        price.price_date
                )
            )
        ]
        .sort(
            (a, b) =>
                new Date(a) -
                new Date(b)
        );


    const labels =
        allDates.map(
            formatDate
        );


    // ==========================================
    // Chart Colors
    // ==========================================

    const colors = [

        "#176b3b",
        "#2E7D32",
        "#43A047",
        "#66BB6A",
        "#8BC34A",
        "#009688",
        "#1565C0",
        "#6A1B9A"

    ];


    // ==========================================
    // Create Dataset For Each Commodity
    // ==========================================

    const datasets =
        Object.keys(
            commodityGroups
        ).map(
            (commodity, index) => {

                const color =
                    colors[
                        index %
                        colors.length
                    ];


                const data =
                    allDates.map(
                        date => {

                            const record =
                                commodityGroups[
                                    commodity
                                ].find(
                                    item =>
                                        String(
                                            item.price_date
                                        ) ===
                                        String(date)
                                );


                            return record
                                ? Number(
                                    record.price
                                )
                                : null;

                        }
                    );


                return {

                    label: commodity,

                    data: data,

                    borderColor: color,

                    backgroundColor:
                        "transparent",

                    tension: 0.4,

                    borderWidth: 2,

                    pointRadius: 4,

                    pointHoverRadius: 6,

                    spanGaps: true

                };

            }
        );


    // ==========================================
    // Create Chart
    // ==========================================

    priceChart =
        new Chart(
            canvas,
            {

                type: "line",

                data: {

                    labels: labels,

                    datasets: datasets

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    interaction: {

                        mode: "index",

                        intersect: false

                    },

                    plugins: {

                        legend: {

                            display: true,

                            position: "top"

                        }

                    },

                    scales: {

                        y: {

                            beginAtZero: false,

                            ticks: {

                                callback:
                                    function(value) {

                                        return "₦" +
                                            Number(
                                                value
                                            )
                                            .toLocaleString();

                                    }

                            }

                        }

                    }

                }

            }
        );

}


// ==========================================
// Commodity Distribution Chart
// ==========================================

function createCommodityDistributionChart(
    prices
) {

    const canvas =
        document.getElementById(
            "pieChart"
        );


    if (!canvas) {

        console.error(
            "pieChart canvas not found."
        );

        return;

    }


    if (distributionChart) {

        distributionChart.destroy();

    }


    // ==========================================
    // Count Price Records Per Commodity
    // ==========================================

    const commodityCounts = {};


    prices.forEach(price => {

        const name =
            price.commodity_name ||
            "Unknown";


        if (!commodityCounts[name]) {

            commodityCounts[name] = 0;

        }


        commodityCounts[name]++;

    });


    const labels =
        Object.keys(
            commodityCounts
        );


    const values =
        Object.values(
            commodityCounts
        );


    // ==========================================
    // No Data
    // ==========================================

    if (labels.length === 0) {

        distributionChart =
            new Chart(
                canvas,
                {

                    type: "doughnut",

                    data: {

                        labels: [
                            "No Data"
                        ],

                        datasets: [

                            {

                                data: [1],

                                backgroundColor: [
                                    "#dddddd"
                                ]

                            }

                        ]

                    }

                }
            );

        return;

    }


    // ==========================================
    // Create Doughnut Chart
    // ==========================================

    distributionChart =
        new Chart(
            canvas,
            {

                type: "doughnut",

                data: {

                    labels: labels,

                    datasets: [

                        {

                            data: values,

                            backgroundColor: [

                                "#176b3b",
                                "#2E7D32",
                                "#43A047",
                                "#66BB6A",
                                "#8BC34A",
                                "#009688",
                                "#1565C0",
                                "#6A1B9A"

                            ]

                        }

                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            position: "bottom"

                        }

                    }

                }

            }
        );

}


// ==========================================
// Format Date
// ==========================================

function formatDate(dateString) {

    const date =
        new Date(dateString);


    if (isNaN(date)) {

        return dateString;

    }


    return date.toLocaleDateString(
        "en-NG",
        {

            day: "2-digit",

            month: "short"

        }
    );

}


// ==========================================
// Escape HTML
// ==========================================

function escapeHTML(value) {

    const div =
        document.createElement("div");


    div.textContent =
        value ?? "";


    return div.innerHTML;

}