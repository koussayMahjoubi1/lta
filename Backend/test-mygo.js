async function testMygo() {
    const url = 'https://admin.mygo.co/api/hotel/HotelSearch';
    const payload = {
        "Credential": {
            "Login": "XMLLEADER",
            "Password": "9VV_z0FdWvcrjEYG3XcM"
        },
        "SearchDetails": {
            "BookingDetails": {
                "CheckIn": "2026-06-20",
                "CheckOut": "2026-06-25",
                "City": 34
            },
            "Rooms": [{ "Adult": 2, "Child": [] }]
        }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log(JSON.stringify(data, null, 2));
    } catch (error) {
        console.log('Error:', error);
    }
}

testMygo();
