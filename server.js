process.on('uncaughtException', err => {
    console.log('UNCAUGHT EXCEPTION! 💥 Shutting down...');
    console.log(err.name, err.message);
    process.exit(1);
});

const dotenv = require("dotenv")
const mongoose = require("mongoose")
const app = require("./app")

dotenv.config({ path: "./config.env" })

const DB = process.env.DATABASE.replace("<db_password>", process.env.DATABASE_PASSWORD)

const connectDB = async () => {
    await mongoose.connect(DB);
    console.log("DB connection successful!");
};
connectDB();

let server

if (process.env.NODE_ENV !== 'production') {
    const port = process.env.PORT || 5000;
    server = app.listen(port, () => {
        console.log(`App running on port ${port}...`);
    });
}

process.on('unhandledRejection', (err) => {

    console.log('UNHANDLED REJECTION! 💥 Shutting down...');
    console.log(err.name, err.message)

    server.close(() => {
        process.exit(1)
    })
})
//  ma01030370_db_user
// 6OxKaLs3sZbmgcAp


module.exports = app