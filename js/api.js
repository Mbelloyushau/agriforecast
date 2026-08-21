async function api(endpoint, method = "GET", data = null) {

    try {

        const token = localStorage.getItem("token");

        const options = {
            method: method,
            headers: {
                "Content-Type": "application/json"
            }
        };


        // Add JWT token if available
        if (token) {

            options.headers.Authorization =
                `Bearer ${token}`;

        }


        // Add request body
        if (data) {

            options.body =
                JSON.stringify(data);

        }


        console.log(
            "API Request:",
            method,
            API_URL + endpoint
        );


        const response = await fetch(
            API_URL + endpoint,
            options
        );


        if (!response.ok) {

            const errorText =
                await response.text();

            console.error(
                "API Error:",
                response.status,
                errorText
            );

            return {
                success: false,
                message:
                    `Server returned ${response.status}`
            };

        }


        const result =
            await response.json();


        console.log(
            "API Response:",
            result
        );


        return result;


    } catch (error) {

        console.error(
            "API Error:",
            error
        );

        return {
            success: false,
            message:
                error.message ||
                "Unable to connect to server."
        };

    }

}