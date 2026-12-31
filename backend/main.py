import json
import string
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# Download NLTK data once
nltk.download("punkt", quiet=True)
nltk.download("punkt_tab", quiet=True)
nltk.download("stopwords", quiet=True)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

stop_words = set(stopwords.words("english"))

def clean_text(text):
    text = text.lower().translate(str.maketrans("", "", string.punctuation))
    tokens = word_tokenize(text)
    return " ".join([w for w in tokens if w not in stop_words])

# Load FAQ dataset
with open("../dataset/faqs.json", "r", encoding="utf-8") as f:
    faqs = json.load(f)

questions = []
faq_lookup = []

for item in faqs:
    all_q = [item["question"]] + item.get("variations", [])
    for q in all_q:
        questions.append(clean_text(q))
        faq_lookup.append(item)

vectorizer = TfidfVectorizer()
tfidf_matrix = vectorizer.fit_transform(questions)

# Helper to suggest 3 follow-up questions from the same category
def get_follow_ups(current_item):
    same_cat = [
        x["question"] for x in faqs
        if x["category"] == current_item["category"] and x["id"] != current_item["id"]
    ]
    if len(same_cat) >= 3:
        return same_cat[:3]
    # Fallback to other popular questions
    others = [x["question"] for x in faqs if x["id"] != current_item["id"]]
    return (same_cat + others)[:3]

class ChatInput(BaseModel):
    message: str

@app.get("/")
def home():
    return {"status": "CampusCare API is running"}

@app.post("/chat")
def chat(data: ChatInput):
    user_q = clean_text(data.message)

    if not user_q.strip():
        return {
            "reply": "Please type a question about admissions, fees, exams, or placements.",
            "confidence": 0.0,
            "category": "General",
            "follow_ups": ["How can I apply for admission?", "How can I pay my college fees?"]
        }

    q_vec = vectorizer.transform([user_q])
    scores = cosine_similarity(q_vec, tfidf_matrix)[0]
    best_idx = scores.argmax()
    best_score = float(scores[best_idx])

    if best_score < 0.20:
        return {
            "reply": "I couldn't find an exact match for that. Try asking about Admissions, Fees, Exams, Placements, or Attendance.",
            "confidence": round(best_score, 2),
            "category": "Helpdesk",
            "follow_ups": [
                "How can I apply for admission?",
                "How can I pay my college fees?",
                "What is the minimum attendance requirement?"
            ]
        }

    matched = faq_lookup[best_idx]
    return {
        "reply": matched["answer"],
        "confidence": round(best_score, 2),
        "category": matched["category"],
        "follow_ups": get_follow_ups(matched)
    }
