"""Evaluate the value of a studio warm start under matched target exposure."""
import torch
from vision.train import fit, data

if __name__ == "__main__":
    torch.set_num_threads(4)
    dataset = data()
    fit("field", "adapted", dataset, start="studio", epochs=18, lr=0.0012)
    fit("field", "scratch", dataset, epochs=18, lr=0.0012)
