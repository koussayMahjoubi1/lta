async function testPricing() {
    const url = 'https://admin.mygo.co/api/hotel/HotelSearch';

    const today = new Date();
    const checkIn = new Date(today);
    checkIn.setMonth(today.getMonth() + 1);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkIn.getDate() + 5);

    const formatDate = (date) => {
        const d = date.getDate().toString().padStart(2, '0');
        const m = (date.getMonth() + 1).toString().padStart(2, '0');
        const y = date.getFullYear();
        return `${y}-${m}-${d}`;
    };

    const payload = {
        "Credential": {
            "Login": "XMLLEADER",
            "Password": "9VV_z0FdWvcrjEYG3XcM"
        },
        "SearchDetails": {
            "BookingDetails": {
                "CheckIn": formatDate(checkIn),
                "CheckOut": formatDate(checkOut),
                "City": 10
            },
            "Rooms": [{ "Adult": 2, "Child": [] }]
        }
    };

    console.log("Requesting HotelSearch for city 10 with dates:", formatDate(checkIn), "to", formatDate(checkOut));

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        if (data.HotelSearch && data.HotelSearch.length > 0) {
            const first = data.HotelSearch[0];
            console.log("Search found", data.HotelSearch.length, "hotels.");
            console.log("First hotel price data:", JSON.stringify({
                Name: first.Hotel?.Name || first.Name,
                Price: first.Price,
                HotelPrice: first.Hotel?.Price
            }, null, 2));
        } else {
            console.log("No results in HotelSearch:", JSON.stringify(data, null, 2).substring(0, 300));
        }
    } catch (error) {
        console.log('Error:', error);
    }
}

testPricing();
