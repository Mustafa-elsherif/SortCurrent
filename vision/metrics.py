"""Calibration and multiclass diagnostics with no training dependencies."""
import numpy as np
from scipy.special import softmax, log_softmax
from scipy.optimize import minimize_scalar


def calibrate(logits, y):
    def loss(t):
        return -log_softmax(logits/t, axis=1)[np.arange(len(y)), y].mean()
    return float(minimize_scalar(loss, bounds=(0.25,5), method='bounded').x)


def report(logits, y, temperature=1.0):
    probs = softmax(logits.astype(float)/temperature, axis=1)
    labels = probs.argmax(1)
    correct = labels == y
    conf = probs.max(1)
    bins = np.minimum((conf*10).astype(int),9)
    cm = np.bincount(y*5+labels,minlength=25).reshape(5,5)
    f1 = 2*cm.diagonal()/np.maximum(1,cm.sum(0)+cm.sum(1))
    ece = sum(abs(float((correct-conf)[bins==i].sum())) for i in range(10))/len(y)
    score = float(((probs - np.eye(5)[y])**2).sum(1).mean())
    return dict(n=len(labels), accuracy=float(correct.mean()), macro_f1=float(f1.mean()),
                class_f1=f1.tolist(), confusion=cm.tolist(), ece=ece, brier=score)
