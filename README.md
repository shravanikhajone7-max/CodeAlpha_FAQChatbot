🔗 **Live Demo (Website):** https://campuscare-ai-kzt0.onrender.com/  
⚙️ **Backend API:** https://campuscare-helpdesk.onrender.com/
# CampusCare – AI College Helpdesk Chatbot

**CodeAlpha AI Internship – Task 2 (Chatbot for FAQs)**

CampusCare is an NLP-powered college helpdesk chatbot built to answer student queries about admissions, fees & scholarships, academics, examinations, placements & internships, attendance, campus facilities, and general student queries. It combines a **Light & Dark Bento Grid dashboard** with a **FastAPI + NLTK + scikit-learn** backend.

## Features
- **NLP Text Preprocessing (NLTK):** Cleans user queries using lowercasing, punctuation removal, tokenization, and stopword filtering.
- **Smart FAQ Matching (TF-IDF + Cosine Similarity):** Matches questions against a custom dataset of **100 college FAQs** with **5 variations each** (~600 searchable questions).
- **Live Confidence Score & Category Badge:** Shows the similarity percentage and matched category below each response.
- **Smart Follow-Up Chips:** Suggests 3 clickable related questions from the same category after every answer.
- **Voice Input:** Built-in microphone support using the browser's Web Speech API.
- **Modern Hybrid UI:** Light alabaster Bento Grid workspace paired with a dark espresso chat panel, typing indicator, and timestamps.

## Folder Structure
```text
CodeAlpha_FAQChatbot/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   └── main.py
├── dataset/
│   └── faqs.json
├── requirements.txt
└── README.md
