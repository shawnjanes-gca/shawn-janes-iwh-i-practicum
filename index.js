const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// * Please DO NOT INCLUDE the private app access token in your repo. Don't do this practicum in your normal account.
// The token is read from the environment, so it never appears in this file.
const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;

if (!PRIVATE_APP_ACCESS) {
    console.error('Set the PRIVATE_APP_ACCESS environment variable before starting the app.');
    process.exit(1);
}

// Books custom object in the developer test account
const BOOKS_URL = 'https://api.hubapi.com/crm/v3/objects/2-75000941';
const headers = {
    Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
    'Content-Type': 'application/json'
};

// ROUTE 1 - Homepage: list every book in a table.
app.get('/', async (req, res) => {
    const params = { properties: 'name,author,genre', limit: 100 };
    try {
        const resp = await axios.get(BOOKS_URL, { headers, params });
        res.render('homepage', { title: 'Books | Integrating With HubSpot I Practicum', books: resp.data.results });
    } catch (error) {
        console.error(error.response?.data?.message || error.message);
        res.status(500).send('Could not load the books from HubSpot.');
    }
});

// ROUTE 2 - Form for adding a book.
app.get('/update-cobj', (req, res) => {
    res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum' });
});

// ROUTE 3 - Create the book, then go back to the homepage.
app.post('/update-cobj', async (req, res) => {
    const { name, author, genre } = req.body;
    try {
        await axios.post(BOOKS_URL, { properties: { name, author, genre } }, { headers });
        res.redirect('/');
    } catch (error) {
        console.error(error.response?.data?.message || error.message);
        res.status(500).send('Could not save the book to HubSpot.');
    }
});



// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));
