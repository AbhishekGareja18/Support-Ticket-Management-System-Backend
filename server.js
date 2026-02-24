const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { connectDB } = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

// connect to mongo
connectDB();

console.log("Setting up the routes...");

const auth = require('./routes/authRoutes');
const users = require('./routes/userRoutes');
const tickets = require('./routes/ticketRoutes');
const comments = require('./routes/commentRoutes');

// mounting everything here
app.use('/auth', auth);
app.use('/users', users);
app.use('/tickets', tickets);
app.use('/comments', comments);

console.log("Routes are ready.");

const swaggerUi = require('swagger-ui-express');
const swaggerDoc = require('./swagger.json');
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.get('/', (req, res) => {
    res.send("Helpdesk MongoDB API is Running. Go to /docs for testing.");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Server is up on port " + PORT);
});
