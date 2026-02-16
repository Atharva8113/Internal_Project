const mongoose = require('mongoose');
const Event = require('./models/Event');
const { connectMongo } = require('./db');
require('dotenv').config();

const seedData = [
    {
        title: "Tech Symposium 2026",
        date: new Date("2026-11-15"),
        description: "Annual Tech Meet for final year students. Includes hackathon and paper presentation.",
        building_id: 1 // Linked to Engineering Block
    },
    {
        title: "Robotics Workshop",
        date: new Date("2026-11-18"),
        description: "Introductory session on Arduino and Raspberry Pi.",
        building_id: 1 // Linked to Engineering Block
    },
    {
        title: "Book Fair & Sale",
        date: new Date("2026-11-20"),
        description: "50% discount on all engineering textbooks.",
        building_id: 2 // Linked to Central Library
    },
    {
        title: "Author Meet-and-Greet",
        date: new Date("2026-11-22"),
        description: "Meet the author of 'Modern GIS Systems'.",
        building_id: 2 // Linked to Central Library
    }
];

const seedDB = async () => {
    await connectMongo();

    // Clear existing data to avoid duplicates
    await Event.deleteMany({});
    console.log("🧹 Cleared old events");

    // Insert new data
    await Event.insertMany(seedData);
    console.log("🌱 Database seeded with fresh events!");

    process.exit();
};

seedDB();
