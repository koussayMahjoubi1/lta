async function testHammamet() {
    const url = 'https://admin.mygo.co/api/hotel/ListHotel';
    const payload = {
        "Credential": {
            "Login": "XMLLEADER",
            "Password": "9VV_z0FdWvcrjEYG3XcM"
        },
        "IdCity": 10
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        const hotels = data.ListHotel || [];
        const flora = hotels.find(h => h.Name.includes("Flora"));
        if (flora) {
            console.log("Full Flora Park Object:", JSON.stringify(flora, null, 2));
        } else {
            console.log("Flora Park not found in first page of ListHotel. Found:", hotels.length, "hotels.");
            if (hotels.length > 0) console.log("First hotel:", JSON.stringify(hotels[0], null, 2));
        }
    } catch (error) {
        console.log('Error:', error);
    }
}

testHammamet();
