const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const errorHandler = require("./middlewares/errorHandler");
const routes = require("./routes");
const passport = require("passport");
require("./config/passport"); // Path to the passport configuration file

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use(passport.initialize());

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', version: 'v1.0.1-debug-logs', timestamp: new Date() });
});

app.use(cors({
    origin: (origin, callback) => callback(null, true),
    credentials: true
}));
app.use(express.json());
app.use("/api", routes);
app.use(errorHandler);

module.exports = app;
