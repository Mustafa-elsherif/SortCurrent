"""Small residual network for portable inference. No third-party parameters."""
import torch
from torch import nn


class Residual(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.path = nn.Sequential(
            nn.Conv2d(channels, channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(channels), nn.ReLU(),
            nn.Conv2d(channels, channels, 3, padding=1, bias=False),
            nn.BatchNorm2d(channels),
        )

    def forward(self, x):
        return torch.relu(x+self.path(x))


def network():
    blocks = []
    d = 3
    for width in (24, 40, 72, 112):
        blocks.append(nn.Sequential(
            nn.Conv2d(d, width, 3, stride=2, padding=1, bias=False),
            nn.BatchNorm2d(width), nn.ReLU(),
            nn.MaxPool2d(2) if d == 3 else nn.Identity(),
            Residual(width),
        ))
        d = width
    return nn.Sequential(*blocks, nn.AdaptiveAvgPool2d(1), nn.Flatten(),
                         nn.Dropout(0.25), nn.Linear(d, 5))


def normalize(pixels):
    return pixels.float().div(127.5).sub(1)


def jitter(x):
    """Independent flips, exposure and contrast. Crop offset shared per batch."""
    n = len(x)
    mask = lambda: torch.rand(n, 1, 1, 1)
    x = torch.where(mask() < 0.5, x.flip(3), x)
    x = torch.where(mask() < 0.25, x.flip(2), x)
    x = x.transpose(2,3) if torch.rand(1).item() < 0.25 else x
    a, b = torch.randint(0, 17, (2,)).tolist()
    x = nn.functional.pad(x, (8,8,8,8), mode='reflect')[:,:,a:a+128,b:b+128]
    return (x*(0.8+mask()*0.4)+(mask()-0.5)*0.24).clamp(-1,1)
