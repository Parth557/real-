from flask import Flask, request, jsonify, render_template
import joblib
import json
import pandas as pd

app = Flask(__name__)

# Load model and columns
model = joblib.load("real_estate_model.pkl")
with open("columns.json", "r") as f:
    data_columns = json.load(f)["data_columns"]

@app.route('/')
def home():
    # Pass location names (starting from 4th column) exactly as in data_columns
    locations = data_columns[3:]
    return render_template("index.html", locations=locations)

@app.route('/predict', methods=['POST'])
def predict():
    try:
        sqft = float(request.form['sqft'])
        bath = int(request.form['bath'])
        bhk = int(request.form['bhk'])
        location = request.form['location']

        # Create a zero array matching all columns
        x = pd.DataFrame([[0] * len(data_columns)], columns=data_columns)

        # Fill the first 3 columns with the numeric features
        x['total_sqft'] = sqft
        x['bath'] = bath
        x['bhk'] = bhk

        # Set location feature (one-hot encoding)
        # The location value from form should exactly match a column name
        if location in data_columns:
            x[location] = 1

        # Predict price
        prediction = model.predict(x)[0]

        return jsonify({'price': round(prediction, 2)})

    except Exception as e:
        # Log full error to console
        print("\n" + "="*80)
        print("PREDICTION ERROR:")
        print("="*80)
        print(f"Error Type: {type(e).__name__}")
        print(f"Error Message: {str(e)}")
        print("="*80 + "\n")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)})


if __name__ == "__main__":
    app.run(debug=True)
