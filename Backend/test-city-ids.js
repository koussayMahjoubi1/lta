async function getCityIds() {
    const url = 'https://admin.mygo.co/api/hotel/ListCity';
    const payload = {
        "Credential": {
            "Login": "XMLLEADER",
            "Password": "9VV_z0FdWvcrjEYG3XcM"
        }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        const cities = data.ListCity || [];
        const targets = ["Hammamet", "Sousse", "Djerba"];
        const results = cities.filter(c => targets.some(t => c.Name.includes(t)));
        console.log("Found cities:", JSON.stringify(results, null, 2));
    } catch (error) {
        console.log('Error:', error);
    }
}

getCityIds();
