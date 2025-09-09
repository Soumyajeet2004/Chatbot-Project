import requests
from flask import Flask, request, jsonify
import json

app = Flask(__name__)

# =========================
# 🔹 Ollama Helper Function
# =========================
def generate_with_ollama(prompt):
    """Send a prompt to the locally running Ollama model (Gemma 2B)."""
    response = requests.post(
        "http://localhost:11434/api/generate",
        json={"model": "gemma:2b", "prompt": prompt, "stream": True},
        stream=True,
    )

    final_text = ""
    for line in response.iter_lines():
        if line:
            try:
                data = json.loads(line.decode("utf-8"))
                if "response" in data:
                    final_text += data["response"]
                if data.get("done"):
                    break
            except Exception as e:
                print("Stream parse error:", e)
                continue

    return final_text.strip()


# =========================
# 🔹 Symptom Detection Utils
# =========================
def is_symptom_question(question: str) -> bool:
    keywords = [
        "fever", "cough", "pain", "headache", "chest", "bleeding",
        "vomit", "nausea", "dizzy", "shortness of breath", "rash"
    ]
    return any(word in question.lower() for word in keywords)


def get_symptom_triage(symptom_text: str):
    triage_prompt = f"""
    You are a medical triage assistant.
    Classify the following symptom into one of three categories ONLY:
    - Emergency
    - Moderate
    - Mild

    Symptom: "{symptom_text}"
    Respond with only one word: Emergency, Moderate, or Mild.
    """
    return generate_with_ollama(triage_prompt)


def format_triage_response(category: str):
    disclaimer = " ⚠️ Note: This is not medical advice. Please consult a healthcare professional."
    category = category.lower()

    if "emergency" in category:
        return "🚨 This looks like an emergency. Please call emergency services immediately." + disclaimer
    elif "moderate" in category:
        return "⚠️ This may require medical attention. You should consult a doctor soon." + disclaimer
    else:
        return "🙂 This seems mild and can usually be managed at home with rest and care." + disclaimer


# =========================
# 🔹 Vaccination Utils
# =========================
def is_vaccine_question(question: str) -> bool:
    keywords = [
        "vaccine", "vaccination", "immunization", "dose", "booster",
        "covid shot", "injection", "flu shot", "hepatitis", "measles", "polio"
    ]
    return any(word in question.lower() for word in keywords)


def get_vaccine_info(vaccine_text: str):
    prompt = f"""
    You are a vaccination assistant.
    Provide clear vaccination information for the following query:

    Query: "{vaccine_text}"

    Your response must include (if relevant):
    - Recommended vaccines
    - Dosage schedule
    - Eligibility (age group, health conditions)
    - Common side effects
    - Important disclaimers
    """
    return generate_with_ollama(prompt)


# =========================
# 🔹 API Endpoint
# =========================
@app.route("/answer", methods=["POST"])
def answer():
    data = request.json
    question = data.get("question", "")

    try:
        # 1️⃣ If symptom-related → triage system
        if is_symptom_question(question):
            triage_result = get_symptom_triage(question)
            formatted_response = format_triage_response(triage_result)

            # Dynamic quick replies based on triage level
            if "emergency" in triage_result.lower():
                quick_replies = [
                    "📞 Call emergency services",
                    "🚑 Find nearest ER",
                    "📍 Share my location"
                ]
            elif "moderate" in triage_result.lower():
                quick_replies = [
                    "📅 Book doctor appointment",
                    "💊 Ask about medicines",
                    "🏥 Find nearest clinic"
                ]
            else:  # Mild
                quick_replies = [
                    "💊 Home remedies",
                    "🛌 Self-care tips",
                    "📞 Call a doctor"
                ]

            return jsonify({
                "answer": formatted_response,
                "type": "symptom",
                "quick_replies": quick_replies
            })

        # 2️⃣ If vaccination-related → vaccination info system
        if is_vaccine_question(question):
            vaccine_result = get_vaccine_info(question)
            quick_replies = [
                "📅 Check dosage schedule",
                "🏥 Find vaccination center",
                "ℹ️ Side effects"
            ]

            return jsonify({
                "answer": vaccine_result,
                "type": "vaccination",
                "quick_replies": quick_replies
            })

        # 3️⃣ Otherwise → general Q&A using Gemma
        prompt = f"""You are a helpful AI assistant.
        Answer the following question clearly and concisely:

        Question: {question}
        Answer:"""

        result = generate_with_ollama(prompt)
        
        return jsonify({
            "answer": result,
            "type": "general",
            "quick_replies": ["🔍 Ask another question", "🏠 Main menu"]
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# =========================
# 🔹 Run Flask App
# =========================
if __name__ == "__main__":
    app.run(port=5000, debug=True)
