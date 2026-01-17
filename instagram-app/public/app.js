// Configuration - YOU MUST UPDATE THESE VALUES
const config = {
    clientId: 'YOUR_INSTAGRAM_APP_ID', // Replace with your Instagram App ID
    redirectUri: 'https://your-domain.com/redirect.html', // Must match Facebook App settings
    scope: 'user_profile,user_media' // Permissions we're requesting
};

// DOM Elements
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const mediaContainer = document.getElementById('mediaContainer');
const userInfo = document.getElementById('userInfo');
const mediaGrid = document.getElementById('mediaGrid');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');

// Check for access token in URL (after redirect)
function checkForAccessToken() {
    const urlParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = urlParams.get('access_token');
    
    if (accessToken) {
        localStorage.setItem('instagram_access_token', accessToken);
        // Remove token from URL
        window.history.replaceState({}, document.title, window.location.pathname);
        loadUserData();
    } else {
        // Check if we already have a token
        const storedToken = localStorage.getItem('instagram_access_token');
        if (storedToken) {
            loadUserData();
        }
    }
}

// Instagram Login
function instagramLogin() {
    const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${config.clientId}&redirect_uri=${config.redirectUri}&scope=${config.scope}&response_type=token`;
    window.location.href = authUrl;
}

// Load user data and media
async function loadUserData() {
    const token = localStorage.getItem('instagram_access_token');
    if (!token) return;
    
    showLoading();
    hideError();
    
    try {
        // Get user profile
        const userResponse = await fetch(`https://graph.instagram.com/me?fields=id,username,account_type,media_count&access_token=${token}`);
        const userData = await userResponse.json();
        
        if (userData.error) {
            throw new Error(userData.error.message);
        }
        
        // Display user info
        displayUserInfo(userData);
        
        // Get user media
        const mediaResponse = await fetch(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&access_token=${token}&limit=12`);
        const mediaData = await mediaResponse.json();
        
        if (mediaData.error) {
            throw new Error(mediaData.error.message);
        }
        
        // Display media
        displayMedia(mediaData.data);
        
        // Show media container
        mediaContainer.style.display = 'block';
        loginBtn.style.display = 'none';
        
    } catch (error) {
        showError(`Error loading data: ${error.message}`);
        logout();
    } finally {
        hideLoading();
    }
}

// Display user information
function displayUserInfo(user) {
    userInfo.innerHTML = `
        <img src="https://via.placeholder.com/150/667eea/ffffff?text=${user.username.charAt(0).toUpperCase()}" alt="${user.username}">
        <div class="user-details">
            <h3>@${user.username}</h3>
            <p>Account Type: ${user.account_type}</p>
            <p>Media Count: ${user.media_count}</p>
        </div>
        <div style="clear: both;"></div>
    `;
}

// Display media items
function displayMedia(mediaItems) {
    mediaGrid.innerHTML = '';
    
    mediaItems.forEach(item => {
        const mediaElement = document.createElement('div');
        mediaElement.className = 'media-item';
        
        let mediaContent = '';
        
        if (item.media_type === 'VIDEO') {
            mediaContent = `
                <video controls>
                    <source src="${item.media_url}" type="video/mp4">
                    Your browser does not support the video tag.
                </video>
            `;
        } else if (item.media_type === 'IMAGE') {
            mediaContent = `<img src="${item.media_url}" alt="${item.caption || 'Instagram image'}">`;
        } else if (item.media_type === 'CAROUSEL_ALBUM') {
            mediaContent = `<img src="${item.media_url || item.thumbnail_url}" alt="Carousel album">`;
        }
        
        mediaElement.innerHTML = `
            ${mediaContent}
            <div style="padding: 10px;">
                <p style="font-size: 0.8em; color: #666; margin-bottom: 8px;">${item.media_type}</p>
                <button class="download-btn" onclick="downloadMedia('${item.media_url}', '${item.id}')">
                    Download
                </button>
            </div>
        `;
        
        mediaGrid.appendChild(mediaElement);
    });
}

// Download media function (only works for user's own content)
function downloadMedia(url, filename) {
    // Create a temporary link
    const link = document.createElement('a');
    link.href = url;
    link.download = `instagram_${filename}.${url.includes('.mp4') ? 'mp4' : 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Logout function
function logout() {
    localStorage.removeItem('instagram_access_token');
    mediaContainer.style.display = 'none';
    loginBtn.style.display = 'block';
    userInfo.innerHTML = '';
    mediaGrid.innerHTML = '';
}

// UI Helper functions
function showLoading() {
    loading.style.display = 'block';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function hideError() {
    errorDiv.style.display = 'none';
}

// Event Listeners
loginBtn.addEventListener('click', instagramLogin);
logoutBtn.addEventListener('click', logout);

// Initialize app
checkForAccessToken();