async function testMinimalSearch() {
    const url = 'https://admin.mygo.co/api/hotel/HotelSearch';
    const payload = {
        "Credential": {
            "Login": "XMLLEADER",
            "Password": "9VV_z0FdWvcrjEYG3XcM"
        },
        "SearchDetails": {
            "BookingDetails": {
                "City": 34
            }
        }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log("HotelSearch Result with minimal input:", JSON.stringify(data, null, 2).substring(0, 500));
    } catch (error) {
        console.log('Error:', error);
    }
}

testMinimalSearch();
