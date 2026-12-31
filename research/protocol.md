# Evaluation protocol

The unit of analysis is a photograph. Before fitting, join all 64-bit DCT hash neighbors within Hamming distance five, including horizontal reflections, and take transitive components across both sources. Hash the canonical file path of each component with the fixed sc-v1 salt into 65/10/10/15 percent ranges. This puts 5,482 images into 5,433 components. The largest contains five images. This screen cannot guarantee that different angles of one object or the same recording session never cross folds.

| Domain | Fit | Select | Calibrate | Test |
| --- | ---: | ---: | ---: | ---: |
| TrashNet | 1,535 | 248 | 261 | 346 |
| RealWaste | 2,021 | 302 | 279 | 490 |

1. Train the studio network for 15 epochs and keep the highest validation macro F1.
2. Initialize the field candidate from that checkpoint. Update every layer for 18 epochs. A scratch control uses the same target optimizer, batches, augmentation seed and number of epochs. Studio pretraining costs 15 extra epochs.
3. Select each checkpoint on its own validation split. Measure the domain gap in both directions. For each model and domain, fit a scalar temperature on that domain's separate calibration split. Scaling leaves accuracy unchanged. Measure ten-bin expected calibration error and multiclass Brier score before and after scaling.
4. Ship the adapted candidate chosen in advance and expose comparison results even when it loses. For the queue study store the five test logits for the original image and for one horizontal reflection. Truth is used only to score the queue.

This is one CPU seed with a convenience sample of two datasets. It cannot establish performance in any specific municipality. The field domain is a landfill receiving point, not a live conveyor feed. The model has no bin actuator.
