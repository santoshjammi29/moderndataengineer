"""Execute the portable Databricks study-card fixtures with local Spark 3.5."""

import json
from pathlib import Path

from pyspark.sql import SparkSession

CARDS = Path(__file__).resolve().parents[2] / "src/data/json/databricks_100.json"
EXPECTED_SQL = {
    23: [("A001", 2, 150), ("A002", 3, 200)],
    24: [("A001", "GBP", ["review", "priority"])],
    25: [([200, 150], 350)],
    26: [("A001", 120, 200)],
}


def main():
    spark = (SparkSession.builder.master("local[2]").appName("academy-study-cards")
             .config("spark.sql.shuffle.partitions", "2")
             .config("spark.ui.enabled", "false").getOrCreate())
    try:
        cards = {card["num"]: card for card in json.loads(CARDS.read_text())}
        for number in range(21, 28):
            snippet = cards[number]["codeSnippet"]
            if number in EXPECTED_SQL:
                actual = [tuple(row) for row in spark.sql(snippet).collect()]
                assert actual == EXPECTED_SQL[number], (number, actual)
            else:
                exec(compile(snippet, f"study-card-{number}", "exec"), {"spark": spark})
            print(f"Card {number}: passed on Spark {spark.version}")
    finally:
        spark.stop()


if __name__ == "__main__":
    main()
