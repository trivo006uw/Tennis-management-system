const express = require("express") //importing express
const cors = require("cors")
const playerRoutes = require("./routes/playerRoute")
const userRoutes = require("./routes/userRoute")
const tournamentRoutes = require("./routes/tournamentRoute");


const app = express() //using the express function

// Middleware
// Allow the React dev server (Vite, port 5173) to call this API from the browser
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"
}));
app.use(express.json()); //parse json file
app.use("/players", playerRoutes)
app.use("/users", userRoutes)
app.use("/tournaments", tournamentRoutes);

// Temporary route
app.get("/", (req, res) => {
  res.send("Tennis Tournament Management API is running...");
});


module.exports = app;
