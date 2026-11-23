# Chatbot knowledge base (stage 1)

Sample documents for the Zeb Hazaragi RAG chatbot. Everything here is demo content
and matches how the demo shop actually behaves (no real payment, no real shipping).

- `<id>.<lang>.md`, languages: `fa` (Dari, all 35 documents), `ps` and `en` (12 core documents)
- Front matter: `id`, `lang`, `title`, `category`, `tags`, `sample`
- Body: one topic per file, short paragraphs, so a file is one retrieval chunk (about 60-120 words)
- Stage 2 will normalise Persian text, embed each file and load it into Supabase (pgvector)

Categories: brand, catalog, sizing, care, culture, orders, features, support.
