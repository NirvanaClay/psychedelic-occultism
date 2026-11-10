const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const bcrypt = require('bcryptjs');

// Initialize Express app
const app = express();
const port = 3001;

// Connect to the database
connectDB();

// Middleware
app.use(cors());
app.use(express.json()); // Parse incoming JSON requests

// Routes
const authRoutes = require('./controllers/userController')
const spiritualityRoutes = require('./controllers/spiritualityController');
const techniqueRoutes = require('./controllers/techniqueController')
const experienceRoutes = require('./controllers/experienceController');
const sourceRoutes = require('./controllers/sourceController')
const personRoutes = require('./controllers/personController')
const treeRoutes = require('./controllers/treeController');
const webRoutes = require('./controllers/webController')
const quoteRoutes = require('./controllers/quoteController')
const associationRoutes = require('./controllers/associationController')
const conceptRoutes = require('./controllers/conceptController');
const entitySearchRoutes = require('./controllers/entitySearchController');
const writingRoutes = require('./controllers/writingController');
const definitionController = require('./controllers/definitionController');
const selectionController = require('./controllers/selectionController');
const interpretationController = require('./controllers/interpretationController');
const reportController = require('./controllers/reportController');
const experienceController = require('./controllers/experienceController');
const substanceController = require('./controllers/substanceController');

// // Use routes

app.use('/api/auth', authRoutes)

app.use('/api/tree', treeRoutes);

app.use('/api/spirituality', spiritualityRoutes);

app.use('/api/techniques', techniqueRoutes)

app.use('/api/experiences', experienceRoutes);

app.use('/api/sources', sourceRoutes)

app.use('/api/people', personRoutes)

app.use('/api/webs', webRoutes)

app.use('/api/quotes', quoteRoutes)

app.use('/api/associations', associationRoutes)

app.use('/api/concepts', conceptRoutes);

app.use('/api/writings', writingRoutes);

app.use('/api/definitions', definitionController);

app.use('/api/selections', selectionController);

app.use('/api/entity-search', entitySearchRoutes);

app.use('/api/interpretations', interpretationController);

app.use('/api/reports', reportController);

app.use('/api/experiences', experienceController);

app.use('/api/substances', substanceController);


// Root route
app.get('/', (req, res) => {
  res.send("Hello world.");
});

// Start server
app.listen(port, () => {
  console.log(`Psychedelic occultism listening on port ${port}.`);
});
