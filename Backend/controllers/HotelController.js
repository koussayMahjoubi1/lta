const mygoService = require('../services/MygoService');

class HotelController {
    async getCities(req, res) {
        try {
            const result = await mygoService.getCities();
            res.status(200).json({
                success: true,
                data: result.ListCity || []
            });
        } catch (error) {
            console.error('getCities Error:', error);
            res.status(500).json({ success: false, message: error.message, stack: error.stack });
        }
    }

    async searchHotels(req, res) {
        try {
            const { data } = req.body;
            let searchDetails = data?.SearchDetails || data || {};

            // If it's a "featured" search (missing dates/occupancy), inject defaults to get prices
            if (!searchDetails.BookingDetails || !searchDetails.BookingDetails.CheckIn) {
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

                searchDetails = {
                    BookingDetails: {
                        CheckIn: formatDate(checkIn),
                        CheckOut: formatDate(checkOut),
                        City: searchDetails.City || searchDetails.IdCity || 10
                    },
                    Rooms: [{ Adult: 2, Child: [] }]
                };
            }

            // Attempt HotelSearch first as it provides availability/prices
            let result;
            try {
                result = await mygoService.requestMygo('HotelSearch', {
                    SearchDetails: searchDetails
                });

                // If HotelSearch fails or returns no results, fallback to ListHotel for the city
                if (!result.HotelSearch || result.HotelSearch.length === 0) {
                    result = await mygoService.requestMygo('ListHotel', {
                        IdCity: searchDetails?.BookingDetails?.City || searchDetails?.City
                    });
                }
            } catch (e) {
                // Fallback to ListHotel if HotelSearch errors
                result = await mygoService.requestMygo('ListHotel', {
                    IdCity: searchDetails?.BookingDetails?.City || searchDetails?.City
                });
            }

            const rawHotels = result?.HotelSearch || result?.ListHotel || [];
            const hotels = (Array.isArray(rawHotels) ? rawHotels : []).map(item => {
                const h = item.Hotel || item;

                // Set the correct price source
                const p = item.Price || h.Price;
                let basePrice = "0.000";
                if (p) {
                    if (typeof p === 'object') {
                        basePrice = p.BasePrice?.toString() || p.MinPrice?.toString() || p.Price?.toString() || "0.000";
                    } else {
                        basePrice = p.toString();
                    }
                }

                // Currency extraction
                const currency = item.Currency || h.Currency || item.Price?.Currency || h.Price?.Currency || "TND";

                // Robust Category Mapping
                const cat = h.Category || {};
                const categoryTitle = cat.Title || cat.Name || h.CategoryName || "Hotel";
                let categoryStar = cat.Star || h.Star || null;
                if (categoryStar === null && typeof categoryTitle === 'string') {
                    const match = categoryTitle.match(/(\d+)/);
                    if (match) categoryStar = parseInt(match[0]);
                }

                // Robust City Mapping
                const cityName = h.City?.Name || h.CityName || "Unknown";
                const cityId = h.City?.Id || h.IdCity;
                const countryName = h.City?.Country?.Name || h.Country?.Name || "Tunisie";

                return {
                    Hotel: {
                        Id: h.Id,
                        Name: h.Name,
                        Category: {
                            Id: cat.Id || h.IdCategory?.toString() || "0",
                            Title: categoryTitle,
                            Star: categoryStar
                        },
                        City: {
                            Id: cityId,
                            Name: cityName,
                            Country: {
                                Name: countryName
                            }
                        },
                        Adress: h.Adress || h.Address || "",
                        Image: h.Image || h.Photo || (h.Album?.[0]?.Url) || "/placeholder.svg",
                        Theme: h.Themes || h.Theme || [],
                        Note: h.Note || ""
                    },
                    Token: item.Token || "",
                    Price: {
                        BasePrice: basePrice,
                        Boarding: item.Boardings || h.Boardings || []
                    },
                    Source: "MyGo",
                    Currency: currency,
                    Recommended: item.Recommended || h.Recommended || 0
                };
            });

            res.status(200).json({
                success: true,
                HotelSearch: hotels,
                ListHotel: hotels
            });
        } catch (error) {
            console.error('searchHotels Error:', error);
            // const errorLog = `[${new Date().toISOString()}] searchHotels Error: ${error.stack}\n`;
            // try { require('fs').appendFileSync('error.log', errorLog); } catch (e) { }
            res.status(500).json({ success: false, message: error.message, stack: error.stack });
        }
    }

    async getHotelDetail(req, res) {
        try {
            const { data } = req.body;
            const hotelId = data?.Hotel || data?.Id;

            if (!hotelId) {
                return res.status(400).json({ success: false, message: "Hotel ID is required" });
            }

            // Attempt HotelSearch with specific ID filter first (gets everything + prices)
            let result;
            try {
                result = await mygoService.requestMygo('HotelSearch', {
                    SearchDetails: {
                        BookingDetails: {
                            Hotel: [hotelId],
                            // Inject default dates to ensure response
                            CheckIn: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                            CheckOut: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                        },
                        Rooms: [{ Adult: 2, Child: [] }]
                    }
                });
            } catch (e) {
                console.warn(`HotelSearch failed for hotel ${hotelId}, trying HotelDetail/ListHotel fallback`);
            }

            let hotel = result?.HotelSearch?.[0] || result?.HotelDetail || result?.Data?.[0] || result?.ListHotel?.[0];

            if (!hotel) {
                // Secondary fallback: try ListHotel for basic details if HotelSearch failed
                try {
                    result = await mygoService.requestMygo('ListHotel', { IdHotel: hotelId });
                    hotel = result?.HotelDetail || result?.ListHotel?.[0] || result?.Data?.[0] || result;
                } catch (e) {
                    return res.status(404).json({ success: false, message: "Hotel details not found" });
                }
            }

            // Normalize the hotel object (Search nests it under .Hotel, List doesn't)
            const h = hotel.Hotel || hotel;

            const mappedDetail = {
                Id: h.Id || hotel.Id,
                Name: h.Name || hotel.Name,
                Category: {
                    Title: h.Category?.Title || h.CategoryName || "Hotel",
                    Star: h.Category?.Star || h.Star || 0
                },
                City: {
                    Id: h.City?.Id || h.IdCity,
                    Name: h.City?.Name || h.CityName || "Unknown",
                    Country: h.City?.Country?.Name || h.Country?.Name || "Tunisie"
                },
                Email: h.Email || "",
                Phone: h.Phone || "",
                LongDescription: h.Description || h.LongDescription || h.Note || "",
                Adress: h.Adress || h.Address || h.City?.Name || "",
                Image: (h.Image || h.Photo || (h.Album?.[0]?.Url) || "").replace(/^(?!\w+:\/\/)/, 'https://'),
                Album: (h.Album || []).map(img => ({
                    Url: (img.Url || img).replace(/^(?!\w+:\/\/)/, 'https://'),
                    Alt: img.Alt || h.Name
                })),
                Option: (h.Options || h.Option || []).map(opt => ({
                    Id: opt.Id,
                    Title: opt.Title
                })),
                Tag: (h.Tags || h.Tag || []).map(tag => ({
                    Id: tag.Id,
                    Title: tag.Title,
                    Image: (tag.Image || "").replace(/^(?!\w+:\/\/)/, 'https://')
                })),
                Boarding: (h.Boarding || h.Boardings || hotel.Price?.Boarding || []).map(b => ({
                    Id: b.Id,
                    Code: b.Code,
                    Name: b.Name,
                    Description: b.Description || null
                })),
                CheckIn: h.CheckIn || "14:00",
                Theme: h.Themes || h.Theme || [],
                Note: h.Note || ""
            };

            res.status(200).json({
                success: true,
                HotelDetail: mappedDetail
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = new HotelController();
