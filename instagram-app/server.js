const express = require('express');
const axios = require('axios');
const app = express();
require('dotenv').config();

app.use(express.static('public'));

// Instagram OAuth endpoints
app.get('/auth/instagram', (req, res) => {
    const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${process.env.INSTAGRAM_APP_ID}&redirect_uri=${process.env.REDIRECT_URI}&scope=user_profile,user_media&response_type=code`;
    res.redirect(authUrl);
});

app.get('/auth/instagram/callback', async (req, res) => {
    const { code } = req.query;
    
    try {
        // Exchange code for access token
        const response = await axios.post('https://api.instagram.com/oauth/access_token', null, {
            params: {
                client_id: process.env.INSTAGRAM_APP_ID,
                client_secret: process.env.INSTAGRAM_APP_SECRET,
                grant_type: 'authorization_code',
                redirect_uri: process.env.REDIRECT_URI,
                code: code
            }
        });
        
        const { access_token, user_id } = response.data;
        
        // Redirect to frontend with token
        res.redirect(`/index.html?token=${access_token}`);
        
    } catch (error) {
        res.status(400).send('Authentication failed');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});