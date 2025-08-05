# =============================================================
# DEFINITIVE FLASK API SCRIPT (app.py) - WITH GUARANTEED PATHING
# =============================================================
import numpy as np
import os
import pickle
import json
import random
from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.sequence import pad_sequences

# --- Create the Flask App ---
app = Flask(__name__)
CORS(app)

# --- Configuration (DEFINITIVE ROBUST PATHING) ---
# This script assumes the 'chatbot_ensemble_model_final' folder is IN THE SAME DIRECTORY as app.py
# Get the absolute path of the directory where this script (app.py) is located.
base_dir = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(base_dir, 'chatbot_ensemble_model_final')

MAX_LEN_PRED = 150
MAX_LEN_CONV = 50
MAX_LEN_FAQ = 100

# --- Global dictionary to hold all loaded models and artifacts ---
models = {}

# --- Helper Function to Load All Artifacts at Startup ---
def load_all_artifacts():
    print("--- Loading all specialist models and artifacts... ---")
    print(f"--- Searching for models in: {MODEL_DIR} ---")
    global models
    try:
        # Define absolute paths to each artifact
        model_pred_path = os.path.join(MODEL_DIR, 'prediction_model.keras')
        tok_pred_path = os.path.join(MODEL_DIR, 'prediction_tokenizer.pickle')
        le_pred_path = os.path.join(MODEL_DIR, 'prediction_label_encoder.pickle')
        
        model_conv_path = os.path.join(MODEL_DIR, 'conversational_model.keras')
        tok_conv_path = os.path.join(MODEL_DIR, 'conversational_tokenizer.pickle')
        le_conv_path = os.path.join(MODEL_DIR, 'conversational_label_encoder.pickle')

        model_faq_path = os.path.join(MODEL_DIR, 'faq_model.keras')
        tok_faq_path = os.path.join(MODEL_DIR, 'faq_tokenizer.pickle')
        le_faq_path = os.path.join(MODEL_DIR, 'faq_label_encoder.pickle')
        
        responses_path = os.path.join(MODEL_DIR, 'responses.json')
            
        # Load everything
        model_pred = load_model(model_pred_path)
        with open(tok_pred_path, 'rb') as f: tok_pred = pickle.load(f)
        with open(le_pred_path, 'rb') as f: le_pred = pickle.load(f)
        
        model_conv = load_model(model_conv_path)
        with open(tok_conv_path, 'rb') as f: tok_conv = pickle.load(f)
        with open(le_conv_path, 'rb') as f: le_conv = pickle.load(f)

        model_faq = load_model(model_faq_path)
        with open(tok_faq_path, 'rb') as f: tok_faq = pickle.load(f)
        with open(le_faq_path, 'rb') as f: le_faq = pickle.load(f)
        
        with open(responses_path, 'r', encoding='utf-8') as f: responses = json.load(f)
            
        models = {
            "prediction": {"model": model_pred, "tokenizer": tok_pred, "label_encoder": le_pred, "max_len": MAX_LEN_PRED, "weight": 1.0},
            "conversational": {"model": model_conv, "tokenizer": tok_conv, "label_encoder": le_conv, "max_len": MAX_LEN_CONV, "weight": 1.15},
            "faq": {"model": model_faq, "tokenizer": tok_faq, "label_encoder": le_faq, "max_len": MAX_LEN_FAQ, "weight": 1.1},
            "responses": responses
        }
        print("--- All models and artifacts loaded successfully! ---")
        return True

    except Exception as e:
        print(f"--- CRITICAL ERROR loading artifacts: {e} ---")
        return False

# --- Prediction Function (Unchanged) ---
def get_ensemble_prediction(text):
    # ... (This function is the same as the last working version)
    best_pred = {"tag": "uncertain", "confidence": 0, "model": "None"}
    for name, artifacts in models.items():
        if name == "responses": continue
        sequence = artifacts["tokenizer"].texts_to_sequences([text])
        padded = pad_sequences(sequence, maxlen=artifacts["max_len"], padding='post', truncating='post')
        prediction = artifacts["model"].predict(padded, verbose=0)[0]
        confidence = np.max(prediction) * artifacts["weight"]
        if confidence > best_pred['confidence']:
            best_pred = {"confidence": confidence, "tag": artifacts["label_encoder"].inverse_transform([np.argmax(prediction)])[0], "model": name}
    if best_pred['confidence'] > 0.75:
        tag = best_pred['tag']
        response_list = models["responses"].get(tag, ["I'm sorry, I don't have a response for that."])
        response = random.choice(response_list)
        xai = f"The '{best_pred['model']}' specialist model was most confident in predicting the '{tag}' intent."
    else:
        tag, response, xai = "uncertain", "I'm not quite sure I understand. Could you please rephrase that?", f"No specialist model was confident enough."
    return tag, best_pred['confidence'], response, xai

# --- API Endpoint (Unchanged) ---
@app.route('/predict', methods=['POST'])
def predict_endpoint():
    if 'prediction' not in models:
        return jsonify({'error': 'Models are not loaded. Please check the server logs.'}), 503
    data = request.get_json()
    message = data.get('message', '')
    if not message:
        return jsonify({'error': 'No message provided'}), 400
    tag, confidence, response, xai = get_ensemble_prediction(message)
    return jsonify({'predicted_tag': tag, 'confidence': float(confidence), 'response_text': response, 'xai_explanation': xai})

# --- Run the App ---
if __name__ == '__main__':
    if load_all_artifacts():
        app.run(port=5002, debug=False)
    else:
        print("--- SERVER STARTUP FAILED. Please check the file paths and error messages above. ---")