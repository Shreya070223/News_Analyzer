# data/

Place the Kaggle "Fake and Real News Dataset" CSV here.

## Download Steps:
1. Go to: https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
2. Download and extract the ZIP
3. Place `fake_or_real_news.csv` (or rename `Fake.csv`/`True.csv`) in this folder
4. Update FAKE_NEWS_DATASET_PATH in backend/.env

The file is NOT included in this repo due to size (~100MB).
Without it, the system uses a built-in credibility map of known sources.
