
const mongoose = require('mongoose');

const energyReadingSchema = new mongoose.Schema({
    building: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },

    meterNumber: {
        type: String,
        required: true,
        trim: true,
        maxlength: 50
    },

    previousReading: {
        type: Number,
        required: true,
        min: 0
    },

    currentReading: {
        type: Number,
        required: true,
        min: 0,
        validate: {
            validator: function (value) {
                return value > this.previousReading;
            },
            message: 'Current reading must be greater than previous reading!'
        }
    },

    recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }

}, { timestamps: true });

// Calculate consumed units
energyReadingSchema.virtual('unitsConsumed').get(function () {
    return this.currentReading - this.previousReading;
});

module.exports = mongoose.model('EnergyReading', energyReadingSchema);
