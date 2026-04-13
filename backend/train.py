"""Standalone script to train all models (run from backend/ directory)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from models.train_models import train_all
train_all()
