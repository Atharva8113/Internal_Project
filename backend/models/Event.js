const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    building_id: { type: Number, required: true } // Creates the link to Oracle ID
});

module.exports = mongoose.model('Event', EventSchema);
