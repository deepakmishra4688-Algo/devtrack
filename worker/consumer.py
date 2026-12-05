import os
import json
import time
from kafka import KafkaConsumer

KAFKA_SERVER = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092")

print("Starting DevTrack Kafka Worker...")
while True:
    try:
        consumer = KafkaConsumer(
            "task-events",
            bootstrap_servers=KAFKA_SERVER,
            auto_offset_reset="earliest",
            group_id="devtrack-audit-group",
            value_deserializer=lambda m: json.loads(m.decode("utf-8")),
        )
        print("Connected to Kafka! Waiting for events...")
        for message in consumer:
            event = message.value
            print(f"[AUDIT LOG] Event: {event['event']} | Data: {event['data']}")
    except Exception as e:
        print(f"Kafka not ready yet ({e}), retrying in 5s...")
        time.sleep(5)