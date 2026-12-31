from unittest import TestCase
import torch
from vision.model import network, jitter, normalize


class Architecture(TestCase):
    def test_gradients_and_range(self):
        x = jitter(normalize(torch.randint(256, (3,3,128,128))))
        self.assertLessEqual(x.abs().max(), 1)
        model = network()
        out = model(x)
        self.assertEqual(out.shape, (3,5))
        out.square().mean().backward()
        self.assertTrue(all(torch.isfinite(p.grad).all() for p in model.parameters()))
        self.assertLess(sum(p.numel() for p in model.parameters()), 500000)
