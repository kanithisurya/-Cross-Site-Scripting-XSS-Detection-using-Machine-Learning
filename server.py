import pickle
import re
from flask_cors import CORS
from flask import Flask, request, jsonify, render_template
from sklearn.preprocessing import LabelEncoder
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
import os

# Load model and vectorizer
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

with open(os.path.join(BASE_DIR, "random_forest_model.pkl"), "rb") as model_file:
    loaded_model = pickle.load(model_file)

with open(os.path.join(BASE_DIR, "tfidf_vectorizer.pkl"), "rb") as vectorizer_file:
    loaded_vectorizer = pickle.load(vectorizer_file)

# Load label encoder
label_encoder = LabelEncoder()
label_encoder.classes_ = pickle.load(open(os.path.join(BASE_DIR, "label_encoder.pkl"), "rb"))

# Flask App
app = Flask(__name__)
CORS(app)

# Initialize SQLite DB for users
def init_db():
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )''')
    conn.commit()
    conn.close()

init_db()

def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^\w\s]', '', text)
    return text

def predict_attack(payload):
    cleaned_payload = clean_text(payload)
    payload_tfidf = loaded_vectorizer.transform([cleaned_payload])
    prediction = loaded_model.predict(payload_tfidf)
    return label_encoder.inverse_transform(prediction)[0]

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/about")
def about():
    return render_template("about.html")

@app.route("/login")
def login_page():
    return render_template("login.html")

@app.route("/signup")
def signup_page():
    return render_template("signup.html")

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    payload = data.get("payload", "")
    if not payload:
        return jsonify({"error": "No payload provided"}), 400
    prediction = predict_attack(payload)
    return jsonify({"attack_type": prediction})

@app.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    hashed_password = generate_password_hash(password)
    try:
        conn = sqlite3.connect('users.db')
        c = conn.cursor()
        c.execute('INSERT INTO users (username, password) VALUES (?, ?)', (username, hashed_password))
        conn.commit()
        conn.close()
        return jsonify({'message': 'User created successfully'}), 201
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Username already exists'}), 409

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({'error': 'Username and password required'}), 400
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('SELECT password FROM users WHERE username = ?', (username,))
    row = c.fetchone()
    conn.close()
    if not row:
        return jsonify({'error': 'User not found. Please sign up first.'}), 401
    if not check_password_hash(row[0], password):
        return jsonify({'error': 'Incorrect password.'}), 401
    return jsonify({'message': 'Login successful'}), 200

# Debug endpoint: list all users (for development only)
@app.route('/users', methods=['GET'])
def list_users():
    conn = sqlite3.connect('users.db')
    c = conn.cursor()
    c.execute('SELECT username FROM users')
    users = [row[0] for row in c.fetchall()]
    conn.close()
    return jsonify({'users': users})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
