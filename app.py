from flask import Flask, render_template, request, jsonify
import requests
import pyttsx3

app = Flask(__name__)

# Initialize text-to-speech engine
engine = pyttsx3.init()
engine.setProperty("rate", 160)
engine.setProperty("volume", 1)
voices = engine.getProperty("voices")
engine.setProperty("voice", voices[1].id)  # female/clear voice if available


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/get_word", methods=["POST"])
def get_word():
    data = request.get_json()
    word = data.get("word", "")

    url = f"https://api.dictionaryapi.dev/api/v2/entries/en/{word}"
    response = requests.get(url)

    if response.status_code == 200:
        word_data = response.json()[0]

        result = {
            "word": word_data.get("word", ""),
            "phonetic": word_data.get("phonetic", ""),
            "audio": "",
            "meanings": []
        }

        # Try fetching audio pronunciation
        phonetics = word_data.get("phonetics", [])
        for p in phonetics:
            if p.get("audio"):
                result["audio"] = p["audio"]
                break

        for meaning in word_data.get("meanings", []):
            part_of_speech = meaning.get("partOfSpeech", "")
            definitions = []
            for definition in meaning.get("definitions", []):
                definitions.append({
                    "definition": definition.get("definition", ""),
                    "example": definition.get("example", ""),
                    "synonyms": definition.get("synonyms", []),
                    "antonyms": definition.get("antonyms", [])
                })

            result["meanings"].append({
                "partOfSpeech": part_of_speech,
                "definitions": definitions
            })

        return jsonify(result)

    else:
        return jsonify({"error": "Word not found"}), 404


@app.route("/speak", methods=["POST"])
def speak():
    data = request.get_json()
    text = data.get("text", "")

    if text:
        engine.say(text)
        engine.runAndWait()
        return jsonify({"status": "success"})
    else:
        return jsonify({"status": "error", "message": "No text provided"}), 400


if __name__ == "__main__":
    app.run(debug=True)
