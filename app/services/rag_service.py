import chromadb
from groq import Groq
from app.core.config import settings

class RAGService:
    def __init__(self):
        self.chroma_client = chromadb.PersistentClient(path=settings.CHROMA_DB_PATH)
        self.groq_client = Groq(api_key=settings.GROQ_API_KEY)
        
    def query(self, text: str, collections: list):
        # 1. Retrieve context from allowed collections
        context = ""
        sources = []
        
        for coll_name in collections:
            try:
                collection = self.chroma_client.get_collection(name=coll_name)
                results = collection.query(query_texts=[text], n_results=3)
                if results['documents']:
                    context += "\n".join(results['documents'][0])
                    sources.extend(results['metadatas'][0])
            except Exception as e:
                print(f"Error querying collection {coll_name}: {e}")
        
        # 2. Generate answer with Groq
        system_background = f"You are an enterprise AI assistant. You have access to these data domains: {', '.join(collections)}."
        
        prompt = f"""{system_background}
        
        Context:
        {context if context else 'No specific document context found.'}
        
        User Question: {text}
        
        Answer the user's question based on the context above. If the context doesn't cover it, use your general knowledge but mention the context was limited."""

        
        chat_completion = self.groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
        )
        
        return chat_completion.choices[0].message.content, sources

rag_service = RAGService()
