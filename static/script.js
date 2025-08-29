document.addEventListener('DOMContentLoaded', function() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value;
            const password = document.getElementById('loginPassword').value;
            const msg = document.getElementById('loginMessage');
            // First, check attack type of password
            const attackRes = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload: password })
            });
            const attackData = await attackRes.json();
            if (attackRes.ok && attackData.attack_type !== 'norm') {
                msg.textContent = 'Password detected as: ' + attackData.attack_type + '. Please use a normal password.';
                msg.style.color = 'red';
                return;
            }
            // If password is normal, proceed with login
            const res = await fetch('/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (res.ok) {
                msg.textContent = data.message;
                msg.style.color = 'lightgreen';
                const predictionSection = document.getElementById('predictionSection');
                if (predictionSection) predictionSection.style.display = 'block';
            } else {
                msg.textContent = data.error;
                msg.style.color = 'red';
                const predictionSection = document.getElementById('predictionSection');
                if (predictionSection) predictionSection.style.display = 'none';
            }
        });
    }
    // Password attack type check in login form
    const checkPasswordAttackBtn = document.getElementById('checkPasswordAttackBtn');
    if (checkPasswordAttackBtn) {
        checkPasswordAttackBtn.addEventListener('click', async function() {
            const password = document.getElementById('loginPassword').value;
            const resultDiv = document.getElementById('passwordAttackResult');
            if (!password) {
                resultDiv.textContent = 'Please enter a password to check.';
                resultDiv.style.color = 'red';
                return;
            }
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload: password })
            });
            const data = await res.json();
            if (res.ok) {
                resultDiv.textContent = 'Predicted Attack: ' + data.attack_type;
                resultDiv.style.color = 'lightgreen';
            } else {
                resultDiv.textContent = data.error || 'Prediction failed.';
                resultDiv.style.color = 'red';
            }
        });
    }
    // Signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const username = document.getElementById('signupUsername').value;
            const password = document.getElementById('signupPassword').value;
            const res = await fetch('/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            const msg = document.getElementById('signupMessage');
            if (res.ok) {
                msg.textContent = data.message;
                msg.style.color = 'lightgreen';
            } else {
                msg.textContent = data.error;
                msg.style.color = 'red';
            }
        });
    }
    // Prediction form
    const predictForm = document.getElementById('predictForm');
    if (predictForm) {
        predictForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const payload = document.getElementById('payloadInput').value;
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload })
            });
            const data = await res.json();
            const resultDiv = document.getElementById('predictionResult');
            if (res.ok) {
                resultDiv.textContent = 'Predicted Attack: ' + data.attack_type;
                resultDiv.style.color = 'lightgreen';
            } else {
                resultDiv.textContent = data.error || 'Prediction failed.';
                resultDiv.style.color = 'red';
            }
        });
    }
    // Pre-login prediction form
    const preLoginPredictForm = document.getElementById('preLoginPredictForm');
    if (preLoginPredictForm) {
        preLoginPredictForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const payload = document.getElementById('preLoginPayloadInput').value;
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload })
            });
            const data = await res.json();
            const resultDiv = document.getElementById('preLoginPredictionResult');
            if (res.ok) {
                resultDiv.textContent = 'Predicted Attack: ' + data.attack_type;
                resultDiv.style.color = 'lightgreen';
            } else {
                resultDiv.textContent = data.error || 'Prediction failed.';
                resultDiv.style.color = 'red';
            }
        });
    }
    // Pre-signup prediction form
    const preSignupPredictForm = document.getElementById('preSignupPredictForm');
    if (preSignupPredictForm) {
        preSignupPredictForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const payload = document.getElementById('preSignupPayloadInput').value;
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ payload })
            });
            const data = await res.json();
            const resultDiv = document.getElementById('preSignupPredictionResult');
            if (res.ok) {
                resultDiv.textContent = 'Predicted Attack: ' + data.attack_type;
                resultDiv.style.color = 'lightgreen';
            } else {
                resultDiv.textContent = data.error || 'Prediction failed.';
                resultDiv.style.color = 'red';
            }
        });
    }
}); 