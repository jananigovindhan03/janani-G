from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import random
from werkzeug.utils import secure_filename

# -----------------------------
# App setup
# -----------------------------
app = Flask(__name__)
CORS(app)  # 🔑 Frontend ↔ Backend connection allow

# -----------------------------
# Upload folder setup
# -----------------------------
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER


# -----------------------------
# Helper: check file type
# -----------------------------
def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


# -----------------------------
# Home route (test backend)
# -----------------------------
@app.route('/')
def home():
    return "✅ SafeGram Backend Running Successfully"


# -----------------------------
# Serve uploaded images
# -----------------------------
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)


# -----------------------------
# Predict route (Fake / Real)
# -----------------------------
@app.route('/predict', methods=['POST'])
def predict():

    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({"error": "Empty filename"}), 400

    if not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type"}), 400

    # Save image
    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)

    # 🔮 DEMO logic (later ML model replace pannalaam)
    result = random.choice([
        "❌ Fake Image",
        "✅ Real Image"
    ])

    return jsonify({
        "result": result,
        "path": f"http://127.0.0.1:5000/uploads/{filename}"
    })


# -----------------------------
# Run server
# -----------------------------
if __name__ == '__main__':
    app.run(host="127.0.0.1", port=5000, debug=True)




























































































