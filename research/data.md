# Material recognition under a change of setting

The controlled images come from Gary Thung and Mindy Yang, [TrashNet](https://github.com/garythung/trashnet), under [MIT](../licenses/TrashNet.txt). The field photographs come from S. Single, S. Iranmanesh and R. Raad (2023), [RealWaste](https://doi.org/10.24432/C5SS4G), UCI Machine Learning Repository, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [dataset study](https://doi.org/10.3390/info14120633) motivates measuring transfer between clean photographs and actual incoming waste.

We restrict both domains to cardboard, glass, metal, paper and plastic. Trash, food, vegetation and textiles are outside the task. A classifier forced to assign one of five materials cannot reject every other object. Labels refer to a dominant material. They do not identify hazardous contents, contamination, an item subtype or acceptance in a specific city's system.

Run python -m vision.corpus to download the verified archives and create an ordered manifest and 128 × 128 RGB array locally. The originals stay outside Git. Exact sizes and original file paths are traceable through the manifest. No user media enters the training data.
