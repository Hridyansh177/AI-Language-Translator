from flask import Flask, render_template, request, jsonify, send_file
from googletrans import Translator
from gtts import gTTS
import io

app = Flask(__name__)
translator = Translator()

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/translate', methods=['POST'])
def translate():
    data = request.get_json()

    text = data['text']
    src = data['source']
    dest = data['target']

    try:
        if src == "auto":
            translated = translator.translate(
                text,
                dest=dest
            )
        else:
            translated = translator.translate(
                text,
                src=src,
                dest=dest
            )

        return jsonify({
            'translated_text': translated.text,
            'detected_language': translated.src
        })

    except Exception as e:
        return jsonify({
            'error': str(e)
        }), 500
@app.route('/speak', methods=['POST'])
def speak():

    try:

        data = request.get_json()

        text = data.get("text", "").strip()
        lang = data.get("language", "en")

        if not text:
            return jsonify({
                "error": "No text provided."
            }), 400

        # Handle browser language codes
        language_map = {
            "zh-cn": "zh-CN",
            "zh": "zh-CN"
        }

        lang = language_map.get(lang.lower(), lang.lower())

        audio = io.BytesIO()

        tts = gTTS(
            text=text,
            lang=lang
        )

        tts.write_to_fp(audio)

        audio.seek(0)

        return send_file(
            audio,
            mimetype="audio/mpeg",
            as_attachment=False,
            download_name="translation.mp3"
        )

    except Exception as e:

        return jsonify({
            "error": str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True)