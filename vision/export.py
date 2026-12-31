"""Export the fine-tuned CPU network and verify it against unseen calibration inputs."""
import json
import hashlib
from pathlib import Path
import numpy as np
import torch
import onnx
import onnxruntime as ort
from vision.model import network, normalize
from vision.train import ROOT, data, ids

if __name__ == '__main__':
    model = network().eval()
    model.load_state_dict(torch.load(ROOT/'adapted.pt', weights_only=True))
    target = Path('web/material.onnx')
    rows, x, _ = data()
    inputs = normalize(x[ids(rows,'field','cal')[:32]]).contiguous()
    torch.onnx.export(model, inputs[:1], target, input_names=['pixels'], output_names=['logits'],
                      opset_version=17, dynamo=False)
    onnx.checker.check_model(onnx.load(target))
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 2
    runtime = ort.InferenceSession(str(target), opts, providers=['CPUExecutionProvider'])
    logits = np.concatenate([runtime.run(None, {'pixels':v.numpy()})[0] for v in inputs.split(1)])
    with torch.no_grad():
        ref = model(inputs).numpy()
    error = float(np.max(np.abs(ref-logits)))
    assert error < 0.0001 and np.all(logits.argmax(1)==ref.argmax(1))
    report = dict(file=target.name, bytes=target.stat().st_size, samples=len(inputs),
                  max_logit_error=error, sha256=hashlib.sha256(target.read_bytes()).hexdigest())
    print(report)
    Path('web/artifact.json').write_text(json.dumps(report,indent=2)+'\n')
