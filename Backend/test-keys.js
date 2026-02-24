async function testInDepth() {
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
        const first = data.ListHotel?.[0];
        if (first) {
            console.log("Keys available in ListHotel item:", Object.keys(first).join(", "));
            console.log("Price value:", first.Price);
            console.log("MinPrice value:", first.MinPrice);
        }
    } catch (error) {
        console.log('Error:', error);
    }
}

testInDepth();
