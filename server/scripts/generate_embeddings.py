#!/usr/bin/env python3
"""
Embedding Generation Service
Generates sentence embeddings for text chunks using Sentence Transformers
"""

import sys
import json
import os
from pathlib import Path
from sentence_transformers import SentenceTransformer
import hashlib

# Set cache directory for models
CACHE_DIR = Path(__file__).parent.parent / "models_cache"
CACHE_DIR.mkdir(exist_ok=True)
os.environ['SENTENCE_TRANSFORMERS_HOME'] = str(CACHE_DIR)

# Create a simple cached embedding function
def get_cached_embedding(text, model):
    """
    Get embedding with local caching
    """
    text_hash = hashlib.md5(text.encode()).hexdigest()
    cache_file = CACHE_DIR / f"embedding_{text_hash}.json"
    
    # Return cached embedding if available
    if cache_file.exists():
        try:
            with open(cache_file, 'r') as f:
                data = json.load(f)
                return data['embedding']
        except:
            pass
    
    # Generate new embedding
    embedding = model.encode([text], convert_to_numpy=True)[0].tolist()
    
    # Cache the embedding
    try:
        with open(cache_file, 'w') as f:
            json.dump({'embedding': embedding}, f)
    except:
        pass  # Silently ignore caching errors
    
    return embedding

def generate_embeddings(texts):
    """
    Generate embeddings for a list of texts.
    
    Args:
        texts (list): List of text strings to embed
        
    Returns:
        list: List of embedding vectors
    """
    try:
        # Load pretrained model with timeout and retry logic
        print("⏳ Loading embedding model...", file=sys.stderr)
        try:
            model = SentenceTransformer('all-MiniLM-L6-v2', device='cpu')
        except Exception as e:
            # If download fails, try with local-only mode
            print(f"⚠️  Network error loading model: {e}", file=sys.stderr)
            print("🔄 Retrying with local cache only...", file=sys.stderr)
            os.environ['TRANSFORMERS_OFFLINE'] = '1'
            model = SentenceTransformer('all-MiniLM-L6-v2', device='cpu')
        
        # Generate embeddings (with caching)
        embeddings_list = [get_cached_embedding(text, model) for text in texts]
        
        return embeddings_list
    except Exception as e:
        raise Exception(f"Embedding error: {str(e)}")

def generate_single_embedding(text):
    """
    Generate embedding for a single text.
    
    Args:
        text (str): Text to embed
        
    Returns:
        list: Embedding vector
    """
    embeddings = generate_embeddings([text])
    return embeddings[0]

if __name__ == "__main__":
    # Read input from stdin
    input_data = sys.stdin.read()
    data = json.loads(input_data)
    
    try:
        if data.get("mode") == "batch":
            # Batch embedding
            texts = data.get("texts", [])
            embeddings = generate_embeddings(texts)
            result = {
                "success": True,
                "embeddings": embeddings,
                "count": len(embeddings)
            }
        else:
            # Single embedding
            text = data.get("text", "")
            embedding = generate_single_embedding(text)
            result = {
                "success": True,
                "embedding": embedding,
                "dimension": len(embedding)
            }
        
        print(json.dumps(result))
    except Exception as e:
        result = {
            "success": False,
            "error": str(e)
        }
        print(json.dumps(result))
        sys.exit(1)
