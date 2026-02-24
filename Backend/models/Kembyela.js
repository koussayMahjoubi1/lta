const mongoose = require("mongoose");

const KembyelSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true
    },
    note: {
        type: String,
        required: false,
        default: ""
    },
    payments: {
        type: [{
            amount: { 
                type: Number, 
                required: true,
                min: 0
            },
            paymentDate: { 
                type: Date, 
                required: true 
            },
            status: { 
                type: String, 
                required: true, 
                enum: ["paid", "unpaid"], 
                default: "unpaid" 
            }
        }],
        default: []
    },
    type: { 
        type: String, 
        required: true, 
        enum: ["physique", "bank"]
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Kembyel", KembyelSchema);