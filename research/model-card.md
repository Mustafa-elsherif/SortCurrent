# Model card · SC-128

## Intended use

Compare visual ranking methods in a five-class review workflow. The model receives one RGB image resized to 128 × 128, scales channels to [−1, 1] and emits five logits in the order cardboard, glass, metal, paper, plastic. Public photos are preselected. Predictions in the browser are computed live. No model infers a city, container subtype, contents or legal acceptance.

The [ONNX network](../web/material.onnx) has 468,109 trained parameters. Its four stages use widths 24, 40, 72 and 112 with residual blocks, batch normalization, global pooling and a five-way classification head. The [artifact record](../web/artifact.json) includes the SHA-256 digest. The maximum absolute logit difference on 32 calibration photos between PyTorch and ONNX Runtime CPU was 0.00000167. The leading class was identical for every pair. Browser resizing, JPEG recompression and differences between inference engines can still affect individual predictions.

## Where the weights came from

The studio seed was trained from random initialization on five TrashNet classes. We then fine-tuned all layers on five RealWaste classes for 18 epochs. A third run started directly from a random initialization with the same target training schedule. No imported pretrained backbone, paid inference or remote language model was used.

Training used AdamW, inverse square-root class frequency weights, label smoothing of 0.04, batch size 48, cosine decay, geometric augmentation and exposure changes. The studio warm start and field runs used learning rates 0.002 and 0.0012 respectively. Validation macro F1 selected each checkpoint. The [protocol](protocol.md) documents split isolation. A separate calibration set fitted one temperature per model-domain pair by minimizing negative log likelihood.

| Training | Studio accuracy | Studio macro F1 | Field accuracy | Field macro F1 |
| --- | ---: | ---: | ---: | ---: |
| Studio only | 80.35% | 0.801 | 31.43% | 0.267 |
| Fine-tuned on field | 38.44% | 0.269 | 78.78% | 0.792 |
| Field from scratch | 32.37% | 0.245 | 80.41% | 0.803 |

The shipped fine-tuned candidate was specified before evaluating the test fold. The scratch control classified eight more field photographs correctly. Fine-tuning also reduced studio performance. A production choice would need a new, independent site holdout. Only one training seed was run.

The adapted field temperature was approximately 0.863. Test-set ten-bin expected calibration error rose from 0.0312 to 0.0413. Temperature fitting targets a different loss, so lower ECE is not assured. Confidence values should be interpreted as scores.

## Human review experiment

For original and horizontally reflected probability vectors p and q, the visual ranking score is

~~~text
(1 − max(p)) + 0.45 × total_variation(p,q) + 0.12 × 1[argmax(p) ≠ argmax(q)]
~~~

The original view supplies the label. The coefficients are fixed design choices. In the operator workflow a conflicting item confirmation takes precedence. The offline comparison isolates the visual score and uses no free text or policy signal.

Of 490 held-out field items, 104 were misclassified. A 98-item review queue contained 47 mistakes, compared with 46 for confidence alone and 20.8 expected at random. If every selected error were corrected, 57 missed errors would remain among 392 unreviewed items. This assumption has not been tested with people. The paired percentile interval for the gain in error recall was −3.77 to +6.86 percentage points over 1,000 resamples of 486 image groups. The observed one-error improvement is inconclusive.

## Failure outside the label set

The [stress test](../vision/unknown.py) screened 1,660 images in the remaining four RealWaste categories against all modeled photographs. Seven perceptual near matches were set aside. Of the remaining 1,653, 449 received at least 80% original-view confidence and 443 also kept their predicted class after reflection. This is a failure of confidence as an unknown detector. In the case of miscellaneous waste, multiple materials may coexist. This probe measures unsupported labels rather than definitive item-level ground truth.

Use manual review for unsupported objects. Do not infer recycling safety from confidence. Avoid medical, electrical, chemical, broken or otherwise dangerous waste. No part of the system controls machinery.

## References

- Single, Iranmanesh and Raad (2023), [RealWaste](https://www.mdpi.com/2078-2489/14/12/633). Domain realism and waste material classification.
- Guo et al. (2017), [On Calibration of Modern Neural Networks](https://proceedings.mlr.press/v70/guo17a.html). Temperature scaling.
- Geifman and El-Yaniv (2017), [Selective Classification for Deep Neural Networks](https://arxiv.org/abs/1705.08500). Selective prediction. Our empirical queue comparison carries no formal risk guarantee.
- [Datasets and rights](../NOTICE.md) · [raw measurements](../web/metrics.json) · [budget analysis](../notebooks/review-budget.ipynb)
