"""Architektur des Beispielmodells „Kultur oder Unkraut?“ (Tutorials, Grundlagen der KI).

    from weed_model import WeedCNN
    model = WeedCNN()
    model.load_state_dict(torch.load("weed_cnn.pt"))

Eingang: float32 [N, 3, 96, 96] mit Werten in [0, 1]; Ausgang: Logits [N, 2] (0 = Kultur/crop, 1 = Unkraut/weed).
Lizenz: CC BY 4.0, Prof. Dr. Stefan Stiene, Hochschule Osnabrück
"""
import torch.nn as nn


def _block(c_in, c_out, stride):
    return nn.Sequential(nn.Conv2d(c_in, c_out, 3, stride, 1, bias=False), nn.BatchNorm2d(c_out), nn.ReLU())


class WeedCNN(nn.Sequential):
    """Sieben Faltungsblöcke (Conv + BatchNorm + ReLU), globales Mittel, eine lineare Schicht."""

    def __init__(self):
        super().__init__(
            _block(3, 32, 2), _block(32, 32, 1),
            _block(32, 64, 2), _block(64, 64, 1),
            _block(64, 128, 2), _block(128, 128, 1),
            _block(128, 256, 2),
            nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(256, 2),
        )
