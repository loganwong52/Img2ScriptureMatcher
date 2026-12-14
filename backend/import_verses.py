import os
import django
import numpy as np

# Bootstrap Django outside manage.py so you can use Verse in a standalone script
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.models import Verse


def main():
    # load the .npz file's saved arrays
    data = np.load('data/verse_embeddings.npz', allow_pickle=True)
    vectors = data['vectors']
    books = data['books']
    chapters = data['chapters']
    verse_nums = data['verse_nums']
    texts = data['texts']

    print(f'Loaded {len(vectors)} vectors, shape {vectors.shape}')

    # Clear the table so re-running doesn't create duplicate rows
    Verse.objects.all().delete()

    # Insert every verse and its 768-dimensional vector into the Postgres table named "Verse"
    batch = []
    batch_size = 500
    for i in range(len(vectors)):
        # builds 1 Verse model instance per verse
        # pairs metadata w/ its vector
        batch.append(Verse(
            book=str(books[i]),
            chapter=int(chapters[i]),
            verse=int(verse_nums[i]),
            text=str(texts[i]),
            embedding=vectors[i].tolist(),
            # .tolist() converts the numpy array into a plain Python list
            # B/c pgvector's VectorField needs lists, not numpy arrays
        ))

        # Inserts 500 rows at a time instead of all 31103 individuals
        if len(batch) >= batch_size:
            Verse.objects.bulk_create(batch)
            batch = []
            print(f'Inserted {i + 1}/{len(vectors)}')

    if batch:
        Verse.objects.bulk_create(batch)

    print(f'Done. Total rows: {Verse.objects.count()}')
    # Now, the data lives in pgvector instead of a local file


if __name__ == '__main__':
    main()