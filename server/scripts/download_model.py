#!/usr/bin/env python3
"""
Pre-download and cache the Sentence Transformers model locally
Run this once to avoid network issues during embedding generation
"""

import os
import sys
from pathlib import Path

try:
    from sentence_transformers import SentenceTransformer
    
    # Set cache directory
    CACHE_DIR = Path(__file__).parent / "models_cache"
    CACHE_DIR.mkdir(exist_ok=True)
    os.environ['SENTENCE_TRANSFORMERS_HOME'] = str(CACHE_DIR)
    
    print("📥 Pre-downloading Sentence Transformers model...")
    print(f"📁 Cache directory: {CACHE_DIR}")
    
    # Download and cache the model
    model = SentenceTransformer('all-MiniLM-L6-v2', device='cpu')
    
    # Test with a simple embedding
    test_text = "This is a test sentence for embedding generation."
    embedding = model.encode([test_text], convert_to_numpy=True)
    
    print("✅ Model successfully downloaded and cached!")
    print(f"✅ Test embedding dimension: {embedding[0].shape[0]}")
    print("✅ You can now use embeddings offline!")
    
except ImportError:
    print("❌ Error: sentence-transformers not installed")
    print("Run: pip install sentence-transformers")
    sys.exit(1)
except Exception as e:
    print(f"❌ Error: {str(e)}")
    print("⚠️  Model download failed. Check your internet connection.")
    sys.exit(1)
